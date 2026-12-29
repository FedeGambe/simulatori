import { readFileSync } from "node:fs";
import { join } from "node:path";

export function leggiConfig(nomeFile) {
    return JSON.parse(readFileSync(join(import.meta.dirname, "../config", nomeFile), "utf-8"));
}

const irpef = leggiConfig("irpef.json");

export function arrotonda(valore) {
    return Math.round(valore * 100) / 100;
}

function trovaFascia(reddito, fasce) {
    return fasce.find((fascia) => reddito > fascia.da && reddito <= fascia.a);
}

// art. 13 TUIR: base + variabile × (a − reddito) / (a − da)
// es. 1910 + 1190 × (28000 − reddito) / 13000
function importoFascia(reddito, fascia) {
    return fascia.base + fascia.variabile * (fascia.a - reddito) / (fascia.a - fascia.da);
}

export function calcolaIrpefLorda(reddito, scaglioni = irpef.scaglioni.fasce) {
    let imposta = 0;
    for (const scaglione of scaglioni) {
        if (reddito <= scaglione.da) {
            break;
        }
        const limite = scaglione.a ?? Infinity;
        const parte = Math.min(reddito, limite) - scaglione.da;
        imposta += parte * scaglione.aliquota;
    }
    return imposta;
}

// giorni: giorni lavorati nell'anno, la detrazione si riduce in proporzione
// tempoDeterminato: cambia il minimo garantito per redditi fino a 15.000
export function calcolaDetrazioni(reddito, { giorni = 365, tempoDeterminato = false } = {}, detrazioni = irpef.detrazioni) {
    const fascia = trovaFascia(reddito, detrazioni.fasce);
    if (!fascia) {
        return 0;
    }

    let importo = importoFascia(reddito, fascia);

    importo = importo * giorni / 365;

    // la maggiorazione spetta intera, senza rapportarla ai giorni (circ. 4/E 2022)
    const maggiorazione = detrazioni.maggiorazione;
    if (reddito > maggiorazione.da && reddito <= maggiorazione.a) {
        importo += maggiorazione.importo;
    }

    if (fascia === detrazioni.fasce[0]) {
        const minimo = tempoDeterminato ? detrazioni.minimo.determinato : detrazioni.minimo.indeterminato;
        importo = Math.max(importo, minimo);
    }

    return importo;
}

// cuneo fiscale, redditi fino a 20.000: somma non tassata pagata in busta paga
// il diritto dipende dal reddito effettivo, la percentuale dal reddito rapportato all'anno intero
export function calcolaSommaEsente(reddito, giorni = 365, cuneo = irpef.cuneoFiscale) {
    const { fasce } = cuneo.sommaEsente;
    if (!trovaFascia(reddito, fasce)) {
        return 0;
    }
    const fascia = trovaFascia(reddito * 365 / giorni, fasce) ?? fasce.at(-1);
    return reddito * fascia.percentuale;
}

// cuneo fiscale, redditi tra 20.000 e 40.000: detrazione aggiuntiva fino a 1.000
export function calcolaUlterioreDetrazione(reddito, cuneo = irpef.cuneoFiscale) {
    const fascia = trovaFascia(reddito, cuneo.ulterioreDetrazione.fasce);
    return fascia ? importoFascia(reddito, fascia) : 0;
}

// ex bonus Renzi: somma non tassata, si aggiunge al netto
// - fino a 15.000: intero se l'IRPEF lorda supera la detrazione lavoro diminuita di 75
// - fino a 28.000: quanto le detrazioni (lavoro e familiari, non quella della L. 207/24) superano l'IRPEF lorda
export function calcolaTrattamentoIntegrativo(reddito, { lorda, detrazioni, detrazioniFamiliari = 0, giorni = 365 }, config = irpef.trattamentoIntegrativo) {
    const quotaAnno = giorni / 365;
    const intero = config.importo * quotaAnno;
    if (reddito <= config.redditoPieno) {
        return lorda > detrazioni - config.riduzioneDetrazione * quotaAnno ? intero : 0;
    }
    return reddito <= config.redditoMax ? Math.min(intero, Math.max(0, detrazioni + detrazioniFamiliari - lorda)) : 0;
}

// art. 12 TUIR. familiari: { coniuge, figli21, altri, quota }
// figli21: 21-29 anni, oltre se disabili; altri: solo ascendenti conviventi
// quota: parte spettante a chi calcola (1 = tutta, 0.5 = ripartita al 50% tra i genitori)
export function calcolaDetrazioniFamiliari(reddito, { coniuge = false, figli21 = 0, altri = 0, quota = 1 } = {}, config = irpef.detrazioniFamiliari) {
    let totale = 0;

    if (coniuge) {
        const fascia = trovaFascia(reddito, config.coniuge.fasce);
        const { oltre } = config.coniuge;
        if (fascia?.fisso !== undefined) {
            totale += fascia.fisso;
        } else if (fascia) {
            totale += fascia.base + fascia.variabile * reddito / fascia.divisore;
        } else if (reddito > oltre.da && reddito <= oltre.a) {
            totale += oltre.importo * (oltre.a - reddito) / (oltre.a - oltre.da);
        }
    }

    if (figli21 > 0) {
        const f = config.figlio21;
        const massimo = f.redditoMax + f.incrementoPerFiglio * (figli21 - 1);
        const fattore = Math.max(0, (massimo - reddito) / massimo);
        totale += figli21 * f.importo * fattore;
    }

    const a = config.altriFamiliari;
    totale += altri * a.importo * Math.max(0, (a.redditoMax - reddito) / a.redditoMax);

    return totale * quota;
}

// anno: quello di `provvisorio` in irpef.json usa gli scaglioni non ancora definitivi, ogni altro valore quelli in vigore
export function calcolaIrpef(reddito, opzioni = {}) {
    const lorda = calcolaIrpefLorda(reddito, opzioni.anno === irpef.provvisorio.anno ? irpef.provvisorio.fasce : irpef.scaglioni.fasce);
    const detrazioni = calcolaDetrazioni(reddito, opzioni);
    const { giorni = 365 } = opzioni;
    // l'ulteriore detrazione è rapportata ai giorni di lavoro
    const ulterioreDetrazione = calcolaUlterioreDetrazione(reddito) * giorni / 365;
    const detrazioniFamiliari = calcolaDetrazioniFamiliari(reddito, opzioni.familiari);
    // le detrazioni non possono portare l'imposta sotto zero
    const netta = Math.max(0, lorda - detrazioni - ulterioreDetrazione - detrazioniFamiliari);

    return {
        reddito,
        lorda: arrotonda(lorda),
        detrazioni: arrotonda(detrazioni),
        ulterioreDetrazione: arrotonda(ulterioreDetrazione),
        detrazioniFamiliari: arrotonda(detrazioniFamiliari),
        netta: arrotonda(netta),
        sommaEsente: arrotonda(calcolaSommaEsente(reddito, giorni)),
        trattamentoIntegrativo: arrotonda(calcolaTrattamentoIntegrativo(reddito, { lorda, detrazioni, detrazioniFamiliari, giorni })),
        aliquotaMedia: reddito > 0 ? arrotonda((netta / reddito) * 100) : 0,
    };
}

// come in Excel: dall'imponibile del mese si ricava il reddito annuo,
// si calcola l'IRPEF annua e la si divide sulle mensilità
export function calcolaIrpefMensile(imponibileMensile, mensilita = 14, opzioni = {}) {
    const annua = calcolaIrpef(imponibileMensile * mensilita, opzioni);
    return {
        ...annua,
        nettaMensile: arrotonda(annua.netta / mensilita),
        sommaEsenteMensile: arrotonda(annua.sommaEsente / mensilita),
    };
}

// prove: si eseguono solo lanciando direttamente `node utils/irpef_function.js`
if (import.meta.main) {
    console.log(calcolaIrpefLorda(23947.31)); // 5507.88

    console.log(arrotonda(calcolaDetrazioni(23947.31))); // 2280.98
    console.log(arrotonda(calcolaDetrazioni(20000))); // 2642.31
    console.log(arrotonda(calcolaDetrazioni(30000))); // 1801.36
    console.log(arrotonda(calcolaDetrazioni(60000))); // 0
    console.log(arrotonda(calcolaDetrazioni(5000, { giorni: 100 }))); // 690

    // maggiorazione intera anche con metà anno
    console.assert(Math.abs(calcolaDetrazioni(30000, { giorni: 182.5 }) - (calcolaDetrazioni(30000) - 65) / 2 - 65) < 0.01, "65 euro interi");

    // 2027 provvisorio: fino a 50.000 non cambia nulla, da 55.000 in su 500 euro in meno
    console.assert(calcolaIrpef(50000, { anno: 2027 }).lorda === calcolaIrpef(50000).lorda, "2027 fino a 50.000");
    console.assert([55000, 90000].every((x) => arrotonda(calcolaIrpef(x).lorda - calcolaIrpef(x, { anno: 2027 }).lorda) === 500), "2027 da 55.000");

    const trattamento = (reddito, opzioni) => calcolaIrpef(reddito, opzioni).trattamentoIntegrativo;
    console.assert(trattamento(8000) === 0, "TI: IRPEF lorda 1.840 sotto 1.880");
    console.assert(trattamento(8200) === 1200, "TI: IRPEF lorda 1.886 sopra 1.880");
    console.assert(trattamento(15000) === 1200 && trattamento(15001) === 0, "TI: soglia 15.000");
    console.assert(trattamento(10000, { giorni: 73 }) === 240, "TI: in base ai giorni");
    // 15.100: detrazioni 1.910 + 1.190 × 12.900/13.000 + coniuge 690 − lorda 3.473
    console.assert(trattamento(15100, { familiari: { coniuge: true } }) === 307.85, "TI: capienza con coniuge");
    console.assert(trattamento(30000, { familiari: { figli21: 9 } }) === 0, "TI: oltre 28.000");

    const familiari = (reddito, f) => arrotonda(calcolaDetrazioniFamiliari(reddito, f));
    console.assert(familiari(15100, { coniuge: true }) === 690 && familiari(35150, { coniuge: true }) === 700, "coniuge");

    console.table([23947.31].map((reddito) => calcolaIrpef(reddito)));
    console.log(calcolaIrpefMensile(1710.52));
}
