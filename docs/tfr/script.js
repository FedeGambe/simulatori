// GENERATO da TFR/scripts/build-dashboard.js: non modificare a mano.
(function () {
"use strict";
var calcolaNetto = window.Busta.calcolaNetto, calcolaIrpefLorda = window.Busta.calcolaIrpefLorda, simulaFondo = window.Fondo.simulaFondo;
const config = {"anno":2026,"rivalutazione":{"fissa":0.015,"quotaInflazione":0.75,"imposta":0.17,"fonte":"Art. 2120 c.c.: 1,5% fisso più il 75% dell'inflazione ISTAT sul TFR maturato l'anno prima; imposta sostitutiva del 17% sulla rivalutazione"},"uscita":{"anniMedia":5,"fonte":"Tassazione separata (artt. 17 e 19 TUIR): sul TFR, senza le rivalutazioni già tassate, l'aliquota media IRPEF degli ultimi 5 anni. Le quote e l'aliquota della prestazione del fondo sono in Fondo Pensione/config/fondo.json"}};
const fondoCfg = {"anno":2026,"tfr":{"quotaAnnua":0.0691,"fonte":"Art. 2120 c.c.: retribuzione / 13,5, meno lo 0,50% di contributo INPS"},"imposta":{"rendimenti":0.2,"rendimentiTitoliStato":0.125,"rendimentiLiberi":0.26,"fonte":"D.Lgs. 252/2005 art. 17: 20% sul risultato netto annuo del fondo, 12,5% sulla parte in titoli di Stato. Investimento libero: 26% sul guadagno, 12,5% sui titoli di Stato"},"prestazione":{"aliquota":0.15,"minima":0.09,"dopoAnni":15,"riduzionePerAnno":0.003,"capitaleMassimo":0.5,"fonte":"D.Lgs. 252/2005 art. 11 c. 6: 15% ridotto di 0,30 punti per ogni anno oltre il 15°, fino al 9%. In capitale al massimo il 50% (art. 11 c. 3): l'aumento al 60% della L. 199/2025 è stato soppresso dalla L. 112/2026, art. 16-ter"}};

// aliquota media IRPEF (lorda, senza detrazioni) su una RAL in euro di oggi
function aliquotaMedia(ralReale) {
    const imponibile = calcolaNetto(ralReale, { comune: "F257" }).imponibileFiscale;   // il comune non conta: serve solo l'imponibile
    return imponibile > 0 ? calcolaIrpefLorda(imponibile) / imponibile : 0;
}

// Lo stesso TFR, maturato da oggi in poi, lasciato in azienda o versato nel fondo pensione.
// p: { eta, pensione, ral, anniIscritto, rendimento, costi, titoliStato, inflazione, crescita } (percentuali in %)
// punti: anno per anno il netto se il rapporto finisse o uscissi quell'anno.
// semplificazioni: un solo datore fino alla fine; scaglioni IRPEF indicizzati all'inflazione, come nel fondo pensione;
//   nessuna rivalutazione sulla quota dell'anno; niente anticipi; addizionali escluse (la tassazione separata non le ha)
function simulaTfr(p, cfg = config, fiscale = fondoCfg) {
    const anni = p.pensione - p.eta, pr = fiscale.prestazione, inflazione = p.inflazione / 100;
    const fondo = simulaFondo({ ...p, comune: "F257", lavoratore: { valore: 0, unita: "e" }, datore: { valore: 0, unita: "e" }, tfr: true });
    const lorda = cfg.rivalutazione.fissa + cfg.rivalutazione.quotaInflazione * inflazione;
    const netta = lorda * (1 - cfg.rivalutazione.imposta);

    let accantonato = 0, quote = 0;
    const aliquote = [], punti = [{ eta: p.eta, quote: 0, azienda: 0, fondo: 0 }];
    fondo.righe.forEach((riga, t) => {
        accantonato = accantonato * (1 + netta) + riga.tfr;
        quote += riga.tfr;
        aliquote.push(aliquotaMedia(riga.ral / (1 + inflazione) ** t));
        const ultime = aliquote.slice(-cfg.uscita.anniMedia);
        const aliquotaAzienda = ultime.reduce((s, x) => s + x, 0) / ultime.length;
        const aliquotaFondo = Math.max(pr.minima, pr.aliquota - pr.riduzionePerAnno * Math.max(0, (p.anniIscritto ?? 0) + t + 1 - pr.dopoAnni));
        punti.push({
            eta: p.eta + t + 1, quote, aliquotaAzienda, aliquotaFondo,
            lordoAzienda: accantonato, impostaAzienda: quote * aliquotaAzienda, azienda: accantonato - quote * aliquotaAzienda,
            lordoFondo: riga.montante, impostaFondo: quote * aliquotaFondo, fondo: riga.montante - quote * aliquotaFondo,
        });
    });
    return { anni, punti, fine: punti[anni], rivalutazione: { lorda, netta }, deflatore: (1 + inflazione) ** anni };
}

// rendimento lordo del fondo che dà lo stesso netto del TFR in azienda (null se è fuori da -10%..20%)
function pareggio(p) {
    const vantaggio = (rendimento) => { const f = simulaTfr({ ...p, rendimento }).fine; return f.fondo - f.azienda; };
    let a = -10, b = 20;
    if (vantaggio(a) > 0 || vantaggio(b) < 0) return null;
    for (let k = 0; k < 25; k++) { const m = (a + b) / 2; if (vantaggio(m) < 0) a = m; else b = m; }
    return (a + b) / 2;
}


window.Tfr = { simulaTfr: simulaTfr, pareggio: pareggio };
})();
