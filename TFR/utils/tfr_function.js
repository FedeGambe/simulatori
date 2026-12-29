import { readFileSync } from "node:fs";
import { join } from "node:path";
import { calcolaNetto } from "../../Busta Paga/utils/netto_function.js";
import { calcolaIrpefLorda } from "../../Busta Paga/utils/irpef_function.js";
import { simulaFondo } from "../../Fondo Pensione/utils/fondo_function.js";

const config = JSON.parse(readFileSync(join(import.meta.dirname, "../config/tfr.json"), "utf-8"));
const fondoCfg = JSON.parse(readFileSync(join(import.meta.dirname, "../../Fondo Pensione/config/fondo.json"), "utf-8"));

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
export function simulaTfr(p, cfg = config, fiscale = fondoCfg) {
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
export function pareggio(p) {
    const vantaggio = (rendimento) => { const f = simulaTfr({ ...p, rendimento }).fine; return f.fondo - f.azienda; };
    let a = -10, b = 20;
    if (vantaggio(a) > 0 || vantaggio(b) < 0) return null;
    for (let k = 0; k < 25; k++) { const m = (a + b) / 2; if (vantaggio(m) < 0) a = m; else b = m; }
    return (a + b) / 2;
}

// prove: si eseguono solo lanciando direttamente `node utils/tfr_function.js`
if (import.meta.main) {
    const base = { eta: 35, pensione: 67, ral: 30000, rendimento: 4, costi: 1, titoliStato: 30, inflazione: 2, crescita: 2 };
    const r = simulaTfr(base), f = r.fine, pari = pareggio(base);
    console.log(Math.round(f.quote), Math.round(f.azienda), Math.round(f.fondo), f.aliquotaAzienda.toFixed(3), f.aliquotaFondo.toFixed(3), "pareggio", pari.toFixed(2));
    console.assert(r.punti.length === 33 && Math.abs(r.punti[1].quote - 30000 * 0.0691) < 0.01, "una quota l'anno, 6,91% della RAL");
    console.assert(Math.abs(r.rivalutazione.lorda - 0.03) < 1e-9 && Math.abs(r.rivalutazione.netta - 0.0249) < 1e-9, "inflazione 2%: 3% lordo, 2,49% netto");
    // due anni a mano: 2.073 rivalutati del 2,49% + 2.114,46
    console.assert(Math.abs(r.punti[2].lordoAzienda - (2073 * 1.0249 + 2073 * 1.02)) < 0.01, "secondo anno");
    // il fondo è lo stesso del simulatore fondo pensione
    const solo = simulaFondo({ ...base, comune: "F257", lavoratore: { valore: 0, unita: "e" }, datore: { valore: 0, unita: "e" } });
    console.assert(Math.abs(solo.nettoFinale - f.fondo) < 0.01, "stesso netto del simulatore fondo pensione");
    console.assert(Math.abs(f.aliquotaAzienda - 0.23) < 1e-9, "imponibile sotto 28.000: 23%");
    console.assert(simulaTfr({ ...base, ral: 60000 }).fine.aliquotaAzienda > 0.27, "RAL alta: aliquota media più alta");
    const p = simulaTfr({ ...base, rendimento: pari }).fine;
    console.assert(Math.abs(p.fondo - p.azienda) < 1, "pareggio");
    console.assert(simulaTfr({ ...base, rendimento: 0 }).fine.fondo < simulaTfr({ ...base, rendimento: 0 }).fine.azienda, "fondo che non rende: vince l'azienda");
}
