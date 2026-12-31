import { readFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert";

const costi = JSON.parse(readFileSync(join(import.meta.dirname, "../config/costi.json"), "utf-8"));

const LIMITE_GIACENZA = costi.limiteGiacenza;         // € sopra cui il CC paga il bollo

// bollo di `mesi` mesi: fisso oltre la soglia per il conto corrente, in percentuale per tutto il resto
function bollo(tipo, valore, mesi) {
    if (tipo === "cc") return valore > LIMITE_GIACENZA ? costi.impostaGiacenza * mesi / 12 : 0;
    return valore * costi.impostaBollo / 100 * mesi / 12;
}

// Quanto rende `capitale` in `mesi` mesi.
// tipo: "cc" conto corrente, "cd" conto deposito, "ts" titoli di Stato (BOT/BTP), "fm" fondo monetario
// s: { tasso (% lordo annuo), costi (% annuo, solo fm), promoMesi e tassoDopo (solo cd: dopo promoMesi il tasso diventa tassoDopo),
//      vincolo (mesi) e tassoSvincolo (solo cd: chi ritira prima della fine del vincolo prende tassoSvincolo su tutto il periodo) }
// Interessi accreditati e reinvestiti ogni 12 mesi, al netto di imposta e bollo; nel frattempo interesse semplice.
// Il fondo monetario non distribuisce: cresce ogni anno al lordo e paga l'imposta sul guadagno solo alla fine.
export function rendi(tipo, capitale, s, mesi) {
    if (tipo === "cd" && s.vincolo && mesi < s.vincolo) s = { tasso: s.tassoSvincolo ?? 0 };
    // finito il vincolo, se non c'è una promozione con la sua durata, vale tassoDopo
    else if (tipo === "cd" && s.vincolo && !s.promoMesi) s = { ...s, promoMesi: s.vincolo };
    const aliquota = (tipo === "ts" ? costi.impostaTitoliStato : costi.impostaRendimento) / 100;
    const tassoMese = (m) => (tipo === "cd" && s.promoMesi && m >= s.promoMesi ? s.tassoDopo ?? 0 : s.tasso - (tipo === "fm" ? s.costi ?? 0 : 0)) / 1200;
    let valore = capitale, lordo = 0, imposta = 0, bolli = 0;
    for (let da = 0; da < mesi; da += 12) {
        const a = Math.min(mesi, da + 12);
        let interessi = 0;
        for (let m = da; m < a; m++) interessi += valore * tassoMese(m);
        const b = bollo(tipo, valore, a - da);
        const i = tipo === "fm" ? 0 : interessi * aliquota;
        lordo += interessi; bolli += b; imposta += i;
        valore += interessi - i - b;
    }
    if (tipo === "fm") {
        imposta = Math.max(0, lordo) * aliquota;
        valore -= imposta;
    }
    return { lordo, imposta, bollo: bolli, netto: valore - capitale, valore };
}

// tutte le strade, più quella mista: fino a 5.000 € nel conto corrente (niente bollo) e il resto nello strumento migliore.
// strumenti: { cc, cd, ts, fm } con i parametri di rendi(); se uno manca non entra nel confronto
export function confronta(capitale, strumenti, mesi) {
    const voci = Object.entries(strumenti).filter(([, s]) => s).map(([tipo, s]) => ({ tipo, ...rendi(tipo, capitale, s, mesi) }));
    let misto = null;
    if (strumenti.cc && capitale > LIMITE_GIACENZA) {
        const cc = rendi("cc", LIMITE_GIACENZA, strumenti.cc, mesi), resto = capitale - LIMITE_GIACENZA;
        for (const { tipo } of voci) {
            if (tipo === "cc") continue;
            const x = rendi(tipo, resto, strumenti[tipo], mesi);
            if (!misto || cc.netto + x.netto > misto.netto) {
                misto = { tipo: "misto", con: tipo, quotaCC: LIMITE_GIACENZA, lordo: cc.lordo + x.lordo, imposta: cc.imposta + x.imposta, bollo: cc.bollo + x.bollo, netto: cc.netto + x.netto, valore: capitale + cc.netto + x.netto };
            }
        }
    }
    const migliore = [...voci, misto].filter(Boolean).reduce((a, x) => (x.netto > a.netto + 0.005 ? x : a));
    return { voci, misto, migliore };
}

// quanto vale, in euro di oggi, il guadagno: il valore finale tolta l'inflazione, meno il capitale
export function guadagnoReale(capitale, netto, inflazione, mesi) {
    return (capitale + netto) / (1 + inflazione / 100) ** (mesi / 12) - capitale;
}

// prove: si eseguono solo lanciando direttamente `node utils/cdcc_function.js`
if (import.meta.main) {
    const euro = (x) => Math.round(x * 100) / 100;
    const netto = (...a) => euro(rendi(...a).netto);
    assert.strictEqual(netto("cc", 20000, { tasso: 2.5 }, 12), 335.8);
    assert.strictEqual(netto("cd", 20000, { tasso: 3 }, 12), 404);
    assert.strictEqual(netto("cc", 5000, { tasso: 0 }, 12), 0);        // fino a 5.000 niente bollo
    assert.strictEqual(netto("cc", 5001, { tasso: 0 }, 12), -34.2);
    assert.strictEqual(netto("ts", 10000, { tasso: 3 }, 12), 242.5);   // 300 − 12,5% − 20
    assert.strictEqual(netto("cd", 10000, { tasso: 3 }, 6), 101);      // mezzo anno, metà di 202
    // promozione: 6 mesi al 4%, poi 1% = 2,5% medio
    assert.strictEqual(netto("cd", 10000, { tasso: 4, promoMesi: 6, tassoDopo: 1 }, 12), netto("cd", 10000, { tasso: 2.5 }, 12));
    // vincolo di 12 mesi: tasso pieno alla scadenza, tasso di svincolo se ritiri prima, tasso successivo dopo
    const vincolato = { tasso: 4, vincolo: 12, tassoSvincolo: 0.5, tassoDopo: 1 };
    assert.strictEqual(netto("cd", 10000, vincolato, 12), netto("cd", 10000, { tasso: 4 }, 12));
    assert.strictEqual(netto("cd", 10000, vincolato, 11), netto("cd", 10000, { tasso: 0.5 }, 11));
    assert.strictEqual(netto("cd", 10000, vincolato, 24), netto("cd", 10000, { tasso: 4, promoMesi: 12, tassoDopo: 1 }, 24));
    // vincolo e promozione insieme: conta la durata della promozione
    assert.strictEqual(netto("cd", 10000, { ...vincolato, promoMesi: 6 }, 12), netto("cd", 10000, { tasso: 2.5 }, 12));
    // due anni: il secondo rende anche sul guadagno del primo
    assert.strictEqual(netto("cd", 20000, { tasso: 3 }, 24), euro(404 + 20404 * 0.0202));
    // fondo monetario: imposta solo alla fine
    assert.strictEqual(netto("fm", 10000, { tasso: 3, costi: 0.5 }, 12), 10000 * 0.025 * 0.74 - 20);
    assert(rendi("fm", 10000, { tasso: 3 }, 120).netto > rendi("cd", 10000, { tasso: 3 }, 120).netto);
    // conto corrente e deposito allo stesso tasso: conviene lasciare 5.000 senza bollo sul conto
    const c = confronta(10000, { cc: { tasso: 3 }, cd: { tasso: 3 } }, 12);
    assert.strictEqual(c.migliore.tipo, "misto");
    assert.strictEqual(euro(c.misto.netto), 212);                      // 111 + 111 − 10
    assert.strictEqual(confronta(3000, { cc: { tasso: 3 }, cd: { tasso: 3 } }, 12).migliore.tipo, "cc");
    assert.strictEqual(confronta(10000, { cc: { tasso: 0 }, cd: { tasso: 3 }, ts: { tasso: 3 } }, 12).migliore.tipo, "ts");
    assert.strictEqual(euro(guadagnoReale(10000, 200, 2, 12)), 0);
    console.log("test ok");
}
