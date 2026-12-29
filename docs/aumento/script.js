// GENERATO da Aumento/scripts/build-dashboard.js: non modificare a mano.
(function () {
"use strict";
var calcolaNetto = window.Busta.calcolaNetto;
const arrotonda = (x) => Math.round(x * 100) / 100;

// Quanto resta di un aumento: la busta paga calcolata due volte, prima e dopo, e la differenza voce per voce.
// ral: RAL di oggi; aumento: euro lordi in più all'anno; opzioni: quelle di calcolaNetto (comune, mensilita, anno, ...)
// Ogni voce ha il segno dell'effetto sul netto: la loro somma più il lordo dà il netto.
function simulaAumento(ral, aumento, opzioni = {}) {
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
function curvaAumento(opzioni = {}, { da = 10000, a = 80000, passo = 1000 } = {}) {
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
function trovaGradini(opzioni = {}, { da = 6000, a = 100000, passo = 100 } = {}) {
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


window.Aumento = { simulaAumento: simulaAumento, curvaAumento: curvaAumento, trovaGradini: trovaGradini };
})();
