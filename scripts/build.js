// Prove e build di tutti i simulatori: node scripts/build.js (oppure npm run build).
// Dalle funzioni in simulatori/*/utils e dalle config genera public/*/script.js e public/busta-paga/comuni.js per il browser.
// Se una prova fallisce esce con errore: Vercel non pubblica e l'hook pre-commit ferma il commit.
import { execFile } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const radice = join(import.meta.dirname, "..");
const leggi = (p) => readFileSync(join(radice, "simulatori", p), "utf-8").replace(/\r\n/g, "\n");
const json = (p) => JSON.stringify(JSON.parse(leggi(p)));
const scrivi = (p, testo) => writeFileSync(join(radice, "public", p), testo);
const TESTATA = "// GENERATO da scripts/build.js: non modificare a mano.\n";

// --- prove: console.assert non fa fallire node, quindi si cerca "Assertion failed" nell'output
const prove = readdirSync(join(radice, "simulatori"))
    .flatMap((s) => readdirSync(join(radice, "simulatori", s, "utils")).map((f) => join("simulatori", s, "utils", f)))
    .filter((f) => f.endsWith("_function.js"));

const prova = (file) => new Promise((ok) => {
    execFile(process.execPath, [file], { cwd: radice }, (errore, out, err) => {
        const uscita = out + err;
        ok(errore || uscita.includes("Assertion failed") ? `Prova fallita in ${file}:\n${uscita || errore.message}` : null);
    });
});

const coda = [...prove], falliti = [];
// tre alla volta: più veloce che in fila, senza riempire la memoria
await Promise.all([1, 2, 3].map(async () => {
    while (coda.length) {
        const esito = await prova(coda.shift());
        if (esito) falliti.push(esito);
    }
}));
if (falliti.length) {
    console.error(falliti.join("\n"));
    process.exit(1);
}
console.log(`ok ${prove.length} file di prove`);

// --- build
// via import/export, le prove in coda (import.meta.main) e la lettura delle config da disco
function adatta(file, config = {}) {
    let testo = leggi(file)
        .replace(/^import .*\n/gm, "")
        .replace(/\n\/\/ prove:.*\nif \(import\.meta\.main\) \{[\s\S]*$/, "\n")
        .replace(/\nif \(import\.meta\.main\) \{[\s\S]*$/, "\n")
        .replace(/^export /gm, "");
    for (const [nome, p] of Object.entries(config)) {
        testo = testo.replace(new RegExp(`^const ${nome} = .*\\n`, "m"), () => `const ${nome} = ${json(p)};\n`);
    }
    return testo.replace(/^\n+/, "");
}

const modulo = (corpo) => `${TESTATA}(function () {\n"use strict";\n${corpo}\n})();\n`;

// busta paga: è il motore degli altri (window.Busta)
const irpef = adatta("busta-paga/utils/irpef_function.js")
    .replace(/function leggiConfig[\s\S]*?\n\}\n/, "function leggiConfig(nome) {\n    return CONFIG[nome];\n}\n");
const busta = ["numero", "contributi", "addizionali", "netto"].map((f) => adatta(`busta-paga/utils/${f}_function.js`)).join("\n");
scrivi("busta-paga/script.js", modulo(`var CONFIG = {
"irpef.json": ${json("busta-paga/config/irpef.json")},
"contributi.json": ${json("busta-paga/config/contributi.json")},
"addizionali-regionali.json": ${json("busta-paga/config/addizionali-regionali.json")},
"addizionali-comunali.json": window.COMUNI
};
${irpef}
${busta}
window.Busta = { leggiNumero: leggiNumero, calcolaNetto: calcolaNetto, calcolaIrpefLorda: calcolaIrpefLorda, provvisorio: CONFIG["irpef.json"].provvisorio, calcolaDeduzioni: calcolaDeduzioni, cercaComuni: cercaComuni, trovaComune: trovaComune, elencoRegioni: elencoRegioni, anno: CONFIG["irpef.json"].anno, aggiornato: CONFIG["irpef.json"].aggiornato, maggiorazione: CONFIG["irpef.json"].detrazioni.maggiorazione };`));
scrivi("busta-paga/comuni.js", `${TESTATA}// Addizionali comunali (fonte MEF).\nwindow.COMUNI = ${json("busta-paga/config/addizionali-comunali.json")};\n`);

// liquidità: funzioni e costanti globali, usate da dashboard.js
scrivi("cd-cc/script.js", TESTATA + adatta("cd-cc/utils/cdcc_function.js", { costi: "cd-cc/config/costi.json" }));

scrivi("fondo-pensione/script.js", modulo(`var Busta = window.Busta, calcolaNetto = Busta.calcolaNetto, calcolaDeduzioni = Busta.calcolaDeduzioni;
${adatta("fondo-pensione/utils/fondo_function.js", { config: "fondo-pensione/config/fondo.json" })}
window.Fondo = { simulaFondo: simulaFondo };`));

scrivi("fondo-vs-investimento/script.js", modulo(`var simulaFondo = window.Fondo.simulaFondo;
${adatta("fondo-vs-investimento/utils/confronto_function.js", { config: "fondo-vs-investimento/config/confronto.json", fondoCfg: "fondo-pensione/config/fondo.json" })}
window.Confronto = { simulaConfronto: simulaConfronto, curvaBilanciamento: curvaBilanciamento, scenari: scenari, costoFondo: costoFondo, datoreDi: datoreDi, config: config };`));

scrivi("aumento/script.js", modulo(`var calcolaNetto = window.Busta.calcolaNetto;
${adatta("aumento/utils/aumento_function.js")}
window.Aumento = { simulaAumento: simulaAumento, curvaAumento: curvaAumento, trovaGradini: trovaGradini };`));

scrivi("tfr/script.js", modulo(`var calcolaNetto = window.Busta.calcolaNetto, calcolaIrpefLorda = window.Busta.calcolaIrpefLorda, simulaFondo = window.Fondo.simulaFondo;
${adatta("tfr/utils/tfr_function.js", { config: "tfr/config/tfr.json", fondoCfg: "fondo-pensione/config/fondo.json" })}
window.Tfr = { simulaTfr: simulaTfr, pareggio: pareggio };`));

console.log("ok build in public/");
