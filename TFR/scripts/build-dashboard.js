// Prepara per il browser le funzioni di utils/ e le config: node scripts/build-dashboard.js
// Genera docs/tfr/script.js (usa window.Busta e window.Fondo, cioè gli script di busta paga e fondo pensione).
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const radice = join(import.meta.dirname, "..");
const leggi = (p) => readFileSync(join(radice, p), "utf-8").replace(/\r\n/g, "\n");
const json = (p) => JSON.stringify(JSON.parse(leggi(p)));

// via import/export, le prove in coda (import.meta.main) e la lettura da disco
const corpo = leggi("utils/tfr_function.js")
    .replace(/^import .*\n/gm, "")
    .replace(/\n\/\/ prove:.*\nif \(import\.meta\.main\) \{[\s\S]*$/, "\n")
    .replace(/^const config = .*\n/m, `const config = ${json("config/tfr.json")};\n`)
    .replace(/^const fondoCfg = .*\n/m, `const fondoCfg = ${json("../Fondo Pensione/config/fondo.json")};\n`)
    .replace(/^export /gm, "");

const script = `// GENERATO da TFR/scripts/build-dashboard.js: non modificare a mano.
(function () {
"use strict";
var calcolaNetto = window.Busta.calcolaNetto, calcolaIrpefLorda = window.Busta.calcolaIrpefLorda, simulaFondo = window.Fondo.simulaFondo;
${corpo.replace(/^\n+/, "")}
window.Tfr = { simulaTfr: simulaTfr, pareggio: pareggio };
})();
`;

writeFileSync(join(radice, "../docs/tfr/script.js"), script);
console.log("ok", script.length, "byte");
