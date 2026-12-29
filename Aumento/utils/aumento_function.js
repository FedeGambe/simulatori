import { calcolaNetto } from "../../Busta Paga/utils/netto_function.js";

const arrotonda = (x) => Math.round(x * 100) / 100;

// Quanto resta di un aumento: la busta paga calcolata due volte, prima e dopo, e la differenza voce per voce.
// ral: RAL di oggi; aumento: euro lordi in più all'anno; opzioni: quelle di calcolaNetto (comune, mensilita, anno, ...)
// Ogni voce ha il segno dell'effetto sul netto: la loro somma più il lordo dà il netto.
export function simulaAumento(ral, aumento, opzioni = {}) {
    const prima = calcolaNetto(ral, opzioni), dopo = calcolaNetto(ral + aumento, opzioni);
    const diff = (f) => arrotonda(f(dopo) - f(prima));
    const voci = {
        contributi: -diff((r) => r.contributi),
        irpefLorda: -diff((r) => r.irpef.lorda),
        // detrazioni usate davvero: quelle che superano l'imposta non contano
        detrazioni: diff((r) => r.irpef.lorda - r.irpef.netta),
        addizionali: -diff((r) => r.addizionali.regionale + r.addizionali.comunale),
        bonus: diff((r) => r.irpef.sommaEsente + r.irpef.trattamentoIntegrativo),
    };
    const netto = diff((r) => r.nettoAnnuo);
    return { prima, dopo, aumento, voci, netto, quota: aumento > 0 ? netto / aumento * 100 : 0 };
}

// di 100 euro lordi in più quanti ne restano, a ogni livello di RAL: aumento di prova di `passo` euro
export function curvaAumento(opzioni = {}, { da = 10000, a = 80000, passo = 1000 } = {}) {
    const punti = [];
    let prima = calcolaNetto(da, opzioni).nettoAnnuo;
    for (let ral = da; ral < a; ral += passo) {
        const dopo = calcolaNetto(ral + passo, opzioni).nettoAnnuo;
        punti.push({ ral, quota: (dopo - prima) / passo * 100 });
        prima = dopo;
    }
    return punti;
}

// RAL a cui il netto cala invece di salire (si perde un bonus o scatta un'imposta).
// recupero: RAL da cui il netto torna sopra quello di prima.
// ponytail: scansione a passi di 100 euro, i punti sono precisi a 100 euro
export function trovaGradini(opzioni = {}, { da = 6000, a = 100000, passo = 100 } = {}) {
    const n = Math.round((a - da) / passo), netti = Array.from({ length: n + 1 }, (_, i) => calcolaNetto(da + i * passo, opzioni).nettoAnnuo);
    const gradini = [];
    for (let i = 1; i <= n; i++) {
        const persi = netti[i - 1] - netti[i];
        if (persi <= 1) continue;
        let k = i;
        while (k < n && netti[k] < netti[i - 1]) k++;
        gradini.push({ ral: da + i * passo, persi: arrotonda(persi), recupero: da + k * passo });
    }
    return gradini;
}

// prove: si eseguono solo lanciando direttamente `node utils/aumento_function.js`
if (import.meta.main) {
    const opz = { comune: "F257" };
    for (const [ral, aumento] of [[12000, 1000], [16500, 500], [28000, 2000], [38000, 2000], [60000, 5000]]) {
        const r = simulaAumento(ral, aumento, opz), v = r.voci;
        const somma = aumento + v.contributi + v.irpefLorda + v.detrazioni + v.addizionali + v.bonus;
        console.assert(Math.abs(somma - r.netto) < 0.05, "le voci sommano al netto", ral, somma, r.netto);
        console.log(ral, aumento, r.netto, r.quota.toFixed(1) + "%");
    }
    // 38.000: 33% + detrazioni che calano, resta meno che a 28.000
    console.assert(simulaAumento(38000, 2000, opz).quota < simulaAumento(28000, 2000, opz).quota, "fascia 32-40 mila");
    console.assert(simulaAumento(30000, 0, opz).netto === 0, "nessun aumento");
    // oltre i 15.000 di imponibile si perde il trattamento integrativo
    const g = trovaGradini(opz);
    console.log(g);
    console.assert(g.some((x) => x.ral === 16600 && x.persi > 100 && x.recupero > x.ral), "gradino del trattamento integrativo");
    console.assert(simulaAumento(16500, 100, opz).netto < 0, "aumento che fa perdere netto");
    // 2027 provvisorio: sopra i 50.000 di imponibile resta di più
    console.assert(simulaAumento(55500, 2000, { ...opz, anno: 2027 }).netto > simulaAumento(55500, 2000, opz).netto, "33% fino a 55.000");
    console.assert(curvaAumento(opz).length === 70, "un punto ogni 1.000 euro");
}
