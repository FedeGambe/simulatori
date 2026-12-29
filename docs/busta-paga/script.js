// GENERATO da scripts/build-dashboard.js: non modificare a mano.
(function () {
"use strict";
var CONFIG = {
"irpef.json": {"anno":2026,"aggiornato":"2026-12-28","scaglioni":{"fonte":"Art. 11 TUIR, modificato dalla Legge di Bilancio 2026 (L. 199/2025)","fasce":[{"da":0,"a":28000,"aliquota":0.23},{"da":28000,"a":50000,"aliquota":0.33},{"da":50000,"aliquota":0.43}]},"provvisorio":{"anno":2027,"fonte":"Disegno di legge di bilancio 2027 approvato dalla Camera il 22/12/2026, da verificare sul testo in Gazzetta Ufficiale: per il solo 2027 il 33% arriva a 55.000 euro. Tutto il resto (INPS, detrazioni, cuneo, addizionali) resta quello del 2026","fasce":[{"da":0,"a":28000,"aliquota":0.23},{"da":28000,"a":55000,"aliquota":0.33},{"da":55000,"aliquota":0.43}]},"detrazioni":{"fonte":"Art. 13 c. 1 TUIR - detrazioni per lavoro dipendente","fasce":[{"da":0,"a":15000,"base":1955,"variabile":0},{"da":15000,"a":28000,"base":1910,"variabile":1190},{"da":28000,"a":50000,"base":0,"variabile":1910}],"maggiorazione":{"da":25000,"a":35000,"importo":65},"minimo":{"indeterminato":690,"determinato":1380}},"cuneoFiscale":{"fonte":"L. 207/2024 (Legge di Bilancio 2025), art. 1 c. 4-9","sommaEsente":{"fasce":[{"da":0,"a":8500,"percentuale":0.071},{"da":8500,"a":15000,"percentuale":0.053},{"da":15000,"a":20000,"percentuale":0.048}]},"ulterioreDetrazione":{"fasce":[{"da":20000,"a":32000,"base":1000,"variabile":0},{"da":32000,"a":40000,"base":0,"variabile":1000}]}},"trattamentoIntegrativo":{"fonte":"D.L. 3/2020 art. 1 (ex bonus Renzi): fino a 15.000 se l'IRPEF lorda supera la detrazione lavoro meno 75; fino a 28.000 se le detrazioni superano l'IRPEF lorda","importo":1200,"riduzioneDetrazione":75,"redditoPieno":15000,"redditoMax":28000},"detrazioniFamiliari":{"fonte":"Art. 12 TUIR. Figli 21-29 anni (oltre se disabili), altri familiari solo ascendenti conviventi. Figli under 21: assegno unico (fuori busta), nessuna detrazione","coniuge":{"fasce":[{"da":0,"a":15000,"base":800,"variabile":-110,"divisore":15000},{"da":15000,"a":29000,"fisso":690},{"da":29000,"a":29200,"fisso":700},{"da":29200,"a":34700,"fisso":710},{"da":34700,"a":35000,"fisso":720},{"da":35000,"a":35100,"fisso":710},{"da":35100,"a":35200,"fisso":700},{"da":35200,"a":40000,"fisso":690}],"oltre":{"da":40000,"a":80000,"importo":690}},"figlio21":{"importo":950,"redditoMax":95000,"incrementoPerFiglio":15000},"altriFamiliari":{"importo":750,"redditoMax":80000}}},
"contributi.json": {"anno":2026,"contributi":{"fonte":"Circolare INPS n. 6 del 30/01/2026 - quote a carico del lavoratore","ivs":{"ordinario":0.0919,"apprendista":0.0584},"fondiIntegrazione":{"cigs":{"aliquota":0.003,"ambito":"industria oltre 15 dipendenti"},"fisOltre5":{"aliquota":0.002667,"ambito":"FIS oltre 5 dipendenti (1/3 di 0,80%)"},"fisFino5":{"aliquota":0.001667,"ambito":"FIS fino a 5 dipendenti (1/3 di 0,50%)"},"fsba":{"aliquota":0.0015,"ambito":"artigianato fino a 15 dipendenti (1/4 di 0,60%)"},"fsbaOltre15":{"aliquota":0.0025,"ambito":"artigianato oltre 15 dipendenti (1/4 di 1,00%)"},"nessuno":{"aliquota":0,"ambito":"nessun fondo"}},"contributoAggiuntivo":{"aliquota":0.01,"soglia":56224},"massimale":122295},"deduzioni":{"fonte":"Art. 8 c. 4 D.Lgs. 252/2005 (5.300 € dal 2026, L. 199/2025) e art. 51 c. 2 lett. a TUIR","previdenzaComplementare":{"limite":5300},"assistenzaSanitaria":{"limite":3615.2}}},
"addizionali-regionali.json": {"anno":2026,"fonte":"MEF - Dipartimento delle Finanze, aliquote addizionale regionale IRPEF 2026","note":"Le fasce si applicano a scaglioni, come l'IRPEF. Non sono gestite le agevolazioni legate a figli o disabilità: vanno inserite manualmente.","regioni":{"ABRUZZO":{"fasce":[{"da":0,"a":28000,"aliquota":0.0167},{"da":28000,"a":50000,"aliquota":0.0287},{"da":50000,"aliquota":0.0333}]},"BASILICATA":{"fasce":[{"da":0,"aliquota":0.0123}]},"BOLZANO":{"fasce":[{"da":0,"a":50000,"aliquota":0.0123},{"da":50000,"aliquota":0.0173}],"detrazioni":[{"da":0,"a":90000,"importo":430.5},{"da":50000,"importo":125,"rampa":25000}]},"CALABRIA":{"fasce":[{"da":0,"aliquota":0.0173}]},"CAMPANIA":{"fasce":[{"da":0,"a":15000,"aliquota":0.0173},{"da":15000,"a":28000,"aliquota":0.0296},{"da":28000,"a":50000,"aliquota":0.032},{"da":50000,"aliquota":0.0333}]},"EMILIA-ROMAGNA":{"fasce":[{"da":0,"a":15000,"aliquota":0.0133},{"da":15000,"a":28000,"aliquota":0.0193},{"da":28000,"a":50000,"aliquota":0.0278},{"da":50000,"aliquota":0.0333}]},"FRIULI VENEZIA GIULIA":{"fasce":[{"da":0,"aliquota":0.0123}],"aliquotaRidotta":{"fino":15000,"aliquota":0.007}},"LAZIO":{"fasce":[{"da":0,"a":15000,"aliquota":0.0173},{"da":15000,"aliquota":0.0333}],"aliquotaRidotta":{"fino":28000,"aliquota":0.0173},"detrazioni":[{"da":28000,"a":30000,"importo":60}]},"LIGURIA":{"fasce":[{"da":0,"a":28000,"aliquota":0.0123},{"da":28000,"a":50000,"aliquota":0.0318},{"da":50000,"aliquota":0.0323}]},"LOMBARDIA":{"fasce":[{"da":0,"a":15000,"aliquota":0.0123},{"da":15000,"a":28000,"aliquota":0.0158},{"da":28000,"a":50000,"aliquota":0.0172},{"da":50000,"aliquota":0.0173}]},"MARCHE":{"fasce":[{"da":0,"a":15000,"aliquota":0.0123},{"da":15000,"a":28000,"aliquota":0.0153},{"da":28000,"a":50000,"aliquota":0.017},{"da":50000,"aliquota":0.0173}]},"MOLISE":{"fasce":[{"da":0,"a":15000,"aliquota":0.0203},{"da":15000,"a":28000,"aliquota":0.0223},{"da":28000,"aliquota":0.0363}]},"PIEMONTE":{"fasce":[{"da":0,"a":15000,"aliquota":0.0162},{"da":15000,"a":28000,"aliquota":0.0268},{"da":28000,"a":50000,"aliquota":0.0331},{"da":50000,"aliquota":0.0333}]},"PUGLIA":{"fasce":[{"da":0,"a":15000,"aliquota":0.0133},{"da":15000,"a":28000,"aliquota":0.0213},{"da":28000,"a":50000,"aliquota":0.0323},{"da":50000,"aliquota":0.0333}]},"SARDEGNA":{"fasce":[{"da":0,"aliquota":0.0123}]},"SICILIA":{"fasce":[{"da":0,"aliquota":0.0123}]},"TOSCANA":{"fasce":[{"da":0,"a":15000,"aliquota":0.0142},{"da":15000,"a":28000,"aliquota":0.0143},{"da":28000,"a":50000,"aliquota":0.0332},{"da":50000,"aliquota":0.0333}]},"TRENTO":{"fasce":[{"da":0,"a":50000,"aliquota":0.0123},{"da":50000,"aliquota":0.0173}],"esenzione":30000},"UMBRIA":{"fasce":[{"da":0,"a":15000,"aliquota":0.0173},{"da":15000,"a":28000,"aliquota":0.0302},{"da":28000,"a":50000,"aliquota":0.0312},{"da":50000,"aliquota":0.0333}],"aliquotaRidotta":{"fino":28000,"aliquota":0.0123},"detrazioni":[{"da":28000,"a":50000,"importo":150}]},"VALLE D'AOSTA":{"fasce":[{"da":0,"aliquota":0.0123}],"esenzione":15000},"VENETO":{"fasce":[{"da":0,"aliquota":0.0123}]}},"province":{"AG":"SICILIA","AL":"PIEMONTE","AN":"MARCHE","AO":"VALLE D'AOSTA","AP":"MARCHE","AQ":"ABRUZZO","AR":"TOSCANA","AT":"PIEMONTE","AV":"CAMPANIA","BA":"PUGLIA","BG":"LOMBARDIA","BI":"PIEMONTE","BL":"VENETO","BN":"CAMPANIA","BO":"EMILIA-ROMAGNA","BR":"PUGLIA","BS":"LOMBARDIA","BT":"PUGLIA","BZ":"BOLZANO","CA":"SARDEGNA","CB":"MOLISE","CE":"CAMPANIA","CH":"ABRUZZO","CL":"SICILIA","CN":"PIEMONTE","CO":"LOMBARDIA","CR":"LOMBARDIA","CS":"CALABRIA","CT":"SICILIA","CZ":"CALABRIA","EN":"SICILIA","FC":"EMILIA-ROMAGNA","FE":"EMILIA-ROMAGNA","FG":"PUGLIA","FI":"TOSCANA","FM":"MARCHE","FR":"LAZIO","GE":"LIGURIA","GO":"FRIULI VENEZIA GIULIA","GR":"TOSCANA","IM":"LIGURIA","IS":"MOLISE","KR":"CALABRIA","LC":"LOMBARDIA","LE":"PUGLIA","LI":"TOSCANA","LO":"LOMBARDIA","LT":"LAZIO","LU":"TOSCANA","MB":"LOMBARDIA","MC":"MARCHE","ME":"SICILIA","MI":"LOMBARDIA","MN":"LOMBARDIA","MO":"EMILIA-ROMAGNA","MS":"TOSCANA","MT":"BASILICATA","NA":"CAMPANIA","NO":"PIEMONTE","NU":"SARDEGNA","OR":"SARDEGNA","PA":"SICILIA","PC":"EMILIA-ROMAGNA","PD":"VENETO","PE":"ABRUZZO","PG":"UMBRIA","PI":"TOSCANA","PN":"FRIULI VENEZIA GIULIA","PO":"TOSCANA","PR":"EMILIA-ROMAGNA","PT":"TOSCANA","PU":"MARCHE","PV":"LOMBARDIA","PZ":"BASILICATA","RA":"EMILIA-ROMAGNA","RC":"CALABRIA","RE":"EMILIA-ROMAGNA","RG":"SICILIA","RI":"LAZIO","RM":"LAZIO","RN":"EMILIA-ROMAGNA","RO":"VENETO","SA":"CAMPANIA","SI":"TOSCANA","SO":"LOMBARDIA","SP":"LIGURIA","SR":"SICILIA","SS":"SARDEGNA","SU":"SARDEGNA","SV":"LIGURIA","TA":"PUGLIA","TE":"ABRUZZO","TN":"TRENTO","TO":"PIEMONTE","TP":"SICILIA","TR":"UMBRIA","TS":"FRIULI VENEZIA GIULIA","TV":"VENETO","UD":"FRIULI VENEZIA GIULIA","VA":"LOMBARDIA","VB":"PIEMONTE","VC":"PIEMONTE","VE":"VENETO","VI":"VENETO","VR":"VENETO","VT":"LAZIO","VV":"CALABRIA"},"rate":{"regionale":11,"comunaleSaldo":11,"comunaleAcconto":{"percentuale":0.3,"rate":9}}},
"addizionali-comunali.json": window.COMUNI
};

function leggiConfig(nome) {
    return CONFIG[nome];
}

const irpef = leggiConfig("irpef.json");

function arrotonda(valore) {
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

function calcolaIrpefLorda(reddito, scaglioni = irpef.scaglioni.fasce) {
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
function calcolaDetrazioni(reddito, { giorni = 365, tempoDeterminato = false } = {}, detrazioni = irpef.detrazioni) {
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
function calcolaSommaEsente(reddito, giorni = 365, cuneo = irpef.cuneoFiscale) {
    const { fasce } = cuneo.sommaEsente;
    if (!trovaFascia(reddito, fasce)) {
        return 0;
    }
    const fascia = trovaFascia(reddito * 365 / giorni, fasce) ?? fasce.at(-1);
    return reddito * fascia.percentuale;
}

// cuneo fiscale, redditi tra 20.000 e 40.000: detrazione aggiuntiva fino a 1.000
function calcolaUlterioreDetrazione(reddito, cuneo = irpef.cuneoFiscale) {
    const fascia = trovaFascia(reddito, cuneo.ulterioreDetrazione.fasce);
    return fascia ? importoFascia(reddito, fascia) : 0;
}

// ex bonus Renzi: somma non tassata, si aggiunge al netto
// - fino a 15.000: intero se l'IRPEF lorda supera la detrazione lavoro diminuita di 75
// - fino a 28.000: quanto le detrazioni (lavoro e familiari, non quella della L. 207/24) superano l'IRPEF lorda
function calcolaTrattamentoIntegrativo(reddito, { lorda, detrazioni, detrazioniFamiliari = 0, giorni = 365 }, config = irpef.trattamentoIntegrativo) {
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
function calcolaDetrazioniFamiliari(reddito, { coniuge = false, figli21 = 0, altri = 0, quota = 1 } = {}, config = irpef.detrazioniFamiliari) {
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
function calcolaIrpef(reddito, opzioni = {}) {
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
function calcolaIrpefMensile(imponibileMensile, mensilita = 14, opzioni = {}) {
    const annua = calcolaIrpef(imponibileMensile * mensilita, opzioni);
    return {
        ...annua,
        nettaMensile: arrotonda(annua.netta / mensilita),
        sommaEsenteMensile: arrotonda(annua.sommaEsente / mensilita),
    };
}


// testo scritto dall'utente -> numero; NaN se non è un numero positivo
// italiano: "1000,45", "1.000,45", "1.000" (= mille); con il punto decimale: "1000.45", "1,000.45"
function leggiNumero(testo) {
    const t = String(testo).replace(/[\s€]/g, "");
    if (/^(\d*|[1-9]\d{0,2}(\.\d{3})+)(,\d*)?$/.test(t)) return parseFloat(t.replace(/\./g, "").replace(",", "."));
    if (/^(\d*|[1-9]\d{0,2}(,\d{3})+)\.\d*$/.test(t)) return parseFloat(t.replace(/,/g, ""));
    return NaN;
}



const config = leggiConfig("contributi.json");

// l'imponibile previdenziale si arrotonda all'euro;
// il massimale vale solo per chi non ha contributi prima del 1996
// mensilita: soglie e massimale sono annui, ogni pagamento ne vale 1/mensilita (12, 13 o 14)
function calcolaImponibilePrevidenziale(lordoMensile, { massimale = false, mensilita = 12 } = {}, contributi = config.contributi) {
    const imponibile = Math.round(lordoMensile);
    return massimale ? Math.min(imponibile, Math.round(contributi.massimale / mensilita)) : imponibile;
}

// 1% sulla parte del pagamento che supera la prima fascia pensionabile (annua / mensilità)
function calcolaContributoAggiuntivo(imponibile, contributi = config.contributi, mensilita = 12) {
    const aggiuntivo = contributi.contributoAggiuntivo;
    return Math.max(0, imponibile - aggiuntivo.soglia / mensilita) * aggiuntivo.aliquota;
}

// altreVoci: voci inserite dall'utente (es. Ebitermo), con importo fisso o aliquota
// sull'imponibile previdenziale; deducibile = true se abbassano l'imponibile IRPEF
function calcolaAltreVoci(imponibile, altreVoci = []) {
    return altreVoci.map((voce) => ({
        descrizione: voce.descrizione,
        importo: voce.importo ?? imponibile * voce.aliquota,
        deducibile: voce.deducibile ?? false,
    }));
}

// fondo: chiave di fondiIntegrazione (cigs, fisOltre5, fisFino5, fsba, fsbaOltre15, nessuno)
function calcolaContributi(lordoMensile, { fondo = "nessuno", apprendista = false, massimale = false, mensilita = 12 } = {}, contributi = config.contributi) {
    const fondoIntegrazione = contributi.fondiIntegrazione[fondo];
    if (!fondoIntegrazione) {
        throw new Error(`Fondo di integrazione sconosciuto: ${fondo}`);
    }

    const imponibile = calcolaImponibilePrevidenziale(lordoMensile, { massimale, mensilita }, contributi);
    const ivs = imponibile * (apprendista ? contributi.ivs.apprendista : contributi.ivs.ordinario);
    const fondoImporto = imponibile * fondoIntegrazione.aliquota;
    const aggiuntivo = calcolaContributoAggiuntivo(imponibile, contributi, mensilita);

    return {
        imponibile,
        ivs: arrotonda(ivs),
        fondo: arrotonda(fondoImporto),
        aliquotaFondo: fondoIntegrazione.aliquota,
        aggiuntivo: arrotonda(aggiuntivo),
        totale: arrotonda(ivs + fondoImporto + aggiuntivo),
    };
}

// i limiti delle deduzioni sono annui: in ogni pagamento si applica 1/mensilita
// il limite della previdenza complementare è unico per quota lavoratore e quota ditta:
// la quota ditta non entra nel lordo, ma consuma parte del limite
function calcolaDeduzioni({ previdenzaComplementare = 0, previdenzaComplementareDitta = 0, assistenzaSanitaria = 0, mensilita = 12 } = {}, deduzioni = config.deduzioni) {
    const limitePrevidenza = deduzioni.previdenzaComplementare.limite / mensilita;
    return Math.min(previdenzaComplementare, Math.max(0, limitePrevidenza - previdenzaComplementareDitta))
        + Math.min(assistenzaSanitaria, deduzioni.assistenzaSanitaria.limite / mensilita);
}

// dal lordo all'imponibile IRPEF del mese:
// lordo − contributi INPS − altre voci deducibili − deduzioni
function calcolaImponibileFiscale(lordoMensile, opzioni = {}) {
    const { altreVoci = [], deduzioni = {} } = opzioni;
    const contributi = calcolaContributi(lordoMensile, opzioni);
    const voci = calcolaAltreVoci(contributi.imponibile, altreVoci);

    const vociDeducibili = voci.filter((voce) => voce.deducibile).reduce((somma, voce) => somma + voce.importo, 0);
    const vociNonDeducibili = voci.filter((voce) => !voce.deducibile).reduce((somma, voce) => somma + voce.importo, 0);
    const importoDeduzioni = calcolaDeduzioni({ ...deduzioni, mensilita: opzioni.mensilita });

    return {
        lordo: lordoMensile,
        contributi,
        altreVoci: voci.map((voce) => ({ ...voce, importo: arrotonda(voce.importo) })),
        deduzioni: arrotonda(importoDeduzioni),
        imponibileFiscale: arrotonda(Math.max(0, lordoMensile - contributi.totale - vociDeducibili - importoDeduzioni)),
        // trattenute che si tolgono dal netto, dopo l'IRPEF
        trattenuteNette: arrotonda(vociNonDeducibili),
    };
}



const regionali = leggiConfig("addizionali-regionali.json");
const comunali = leggiConfig("addizionali-comunali.json");

// un numero diventa un'aliquota unica: 0.008 -> { fasce: [{ da: 0, aliquota: 0.008 }] }
function normalizza(regole) {
    return typeof regole === "number" ? { fasce: [{ da: 0, aliquota: regole }] } : regole;
}

// regole comuni a regionale e comunale:
// - esenzione: fino a quel reddito non si paga, oltre si paga su tutto
// - aliquotaRidotta: fino a quel reddito un'aliquota unica su tutto, oltre le fasce a scaglioni
// - detrazioni: importo fisso tra da e a; con rampa cresce da 0 a importo tra da e da + rampa
function calcolaAddizionale(reddito, regole) {
    const { fasce, esenzione, aliquotaRidotta, detrazioni = [] } = normalizza(regole);
    if (esenzione && reddito <= esenzione) {
        return 0;
    }

    const imposta = aliquotaRidotta && reddito <= aliquotaRidotta.fino
        ? reddito * aliquotaRidotta.aliquota
        : calcolaIrpefLorda(reddito, fasce);

    const detrazione = detrazioni
        .filter((d) => reddito > d.da && reddito <= (d.a ?? Infinity))
        .reduce((somma, d) => somma + (d.rampa ? d.importo * Math.min(1, (reddito - d.da) / d.rampa) : d.importo), 0);

    return Math.max(0, imposta - detrazione);
}

// per la ricerca nella dashboard: "mode" -> Modena, Modigliana, ...
function cercaComuni(testo, limite = 20) {
    const cerca = testo.trim().toUpperCase();
    if (!cerca) {
        return [];
    }
    return Object.entries(comunali.comuni)
        .filter(([, comune]) => comune.nome.startsWith(cerca))
        .slice(0, limite)
        .map(([codice, comune]) => ({ codice, nome: comune.nome, pr: comune.pr }));
}

function trovaComune(codice) {
    const comune = comunali.comuni[codice];
    if (!comune) {
        throw new Error(`Comune sconosciuto: ${codice}`);
    }
    return { codice, ...comune, regione: regionali.province[comune.pr] };
}

function elencoRegioni() {
    return Object.keys(regionali.regioni);
}

// reddito: imponibile IRPEF annuo
// comune: codice catastale (es. "F257" Modena), da cui si ricava anche la regione
// regione / comunale: per sovrascrivere i default, con il nome della regione,
//   un'aliquota unica (0.0123) o regole complete ({ fasce, esenzione, ... })
// irpefNetta: se è 0 le addizionali non sono dovute
function calcolaAddizionali(reddito, { comune, regione, comunale, irpefNetta } = {}) {
    const datiComune = comune ? trovaComune(comune) : null;

    const regioneManuale = regione !== undefined && typeof regione !== "string";
    const nomeRegione = typeof regione === "string" ? regione : datiComune?.regione;
    const regoleRegione = regioneManuale ? regione : regionali.regioni[nomeRegione];
    const regoleComune = comunale ?? (datiComune?.fasce.length ? datiComune : 0);

    if (!regoleRegione) {
        throw new Error("Serve un comune, una regione o un'aliquota regionale");
    }

    const dovute = irpefNetta === undefined || irpefNetta > 0;
    const importoRegionale = dovute ? calcolaAddizionale(reddito, regoleRegione) : 0;
    const importoComunale = dovute ? calcolaAddizionale(reddito, regoleComune) : 0;

    // in busta: regionale e saldo comunale in 11 rate, acconto comunale (30%) in 9 rate
    const { rate } = regionali;
    const acconto = importoComunale * rate.comunaleAcconto.percentuale;

    return {
        regione: regioneManuale ? "manuale" : nomeRegione,
        comune: comunale !== undefined ? "manuale" : datiComune?.nome ?? null,
        daVerificare: comunale === undefined ? datiComune?.daVerificare ?? [] : [],
        regionale: arrotonda(importoRegionale),
        comunale: arrotonda(importoComunale),
        rataRegionale: arrotonda(importoRegionale / rate.regionale),
        rataComunaleSaldo: arrotonda((importoComunale - acconto) / rate.comunaleSaldo),
        rataComunaleAcconto: arrotonda(acconto / rate.comunaleAcconto.rate),
    };
}



const MESI = ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"];
const rateAddizionali = leggiConfig("addizionali-regionali.json").rate;

// divide un totale in n quote da centesimi: l'ultima assorbe l'arrotondamento
function ripartisci(totale, n) {
    const quota = arrotonda(totale / n);
    return Array.from({ length: n }, (_, i) => (i < n - 1 ? quota : arrotonda(totale - quota * (n - 1))));
}

// rate su 12 mesi: `rate` quote a partire dal mese `dal` (0 = gennaio), 0 negli altri
function rateDal(totale, rate, dal) {
    const quote = ripartisci(totale, rate);
    return Array.from({ length: 12 }, (_, i) => (i >= dal && i < dal + rate ? quote[i - dal] : 0));
}

// assunzione ("AAAA-MM-GG") nell'anno: giorni di lavoro e quota di ogni pagamento (0 = non spetta, 1 = intero)
// - un mese conta se si lavorano almeno 15 giorni
// - la 13ª matura da gennaio a dicembre; la 14ª pagata nell'anno matura fino a giugno (da luglio dell'anno prima)
function calcolaPeriodo(assunzione, mensilita) {
    const [anno, mese, giorno] = assunzione.split("-").map(Number);
    const fineMese = (m) => new Date(Date.UTC(anno, m + 1, 0)).getUTCDate();
    const primo = mese - 1;
    const inizio = Math.min(11, fineMese(primo) - giorno + 1 >= 15 ? primo : primo + 1);
    const giorniMesi = Array.from({ length: 12 }, (_, i) => (i < inizio ? 0 : i === primo ? fineMese(i) - giorno + 1 : fineMese(i)));
    const quote = [...giorniMesi.map((_, i) => (i >= inizio ? 1 : 0)), (12 - inizio) / 12, Math.max(0, 6 - inizio) / 12].slice(0, mensilita);
    return { quote, giorniMesi, giorni: giorniMesi.reduce((somma, x) => somma + x, 0) };
}

// una riga per ogni pagamento: 12 mesi ordinari + 13ª e 14ª.
// - detrazioni (lavoro, L. 207/24, familiari) solo sui 12 mesi ordinari: le aggiuntive pagano l'IRPEF piena
// - addizionali solo sui mesi ordinari: regionale e saldo comunale in 11 rate da gennaio,
//   acconto comunale in 9 rate da marzo
// - il resto (lordo, contributi, cuneo) è diviso in parti uguali
// il totale delle righe coincide con il netto annuo: le differenze finiscono a dicembre
// con `periodo` (assunzione in corso d'anno): solo i pagamenti che spettano, detrazioni in base ai giorni
// del mese, niente addizionali (si trattengono dall'anno dopo, quindi il totale righe le supera)
function calcolaMesi({ ral, mensilita, irpef, addizionali, nettoAnnuo }, trattenute, periodo) {
    const quote = periodo?.quote ?? Array(mensilita).fill(1);
    const pagamenti = quote.reduce((somma, x) => somma + x, 0);
    // totale diviso in proporzione alle quote: l'ultimo pagamento assorbe l'arrotondamento
    const dividi = (totale) => {
        if (!periodo) return ripartisci(totale, mensilita);
        const parti = quote.map((q) => arrotonda(totale * q / pagamenti));
        const ultimo = quote.findLastIndex((q) => q > 0);
        parti[ultimo] = arrotonda(parti[ultimo] + totale - parti.reduce((somma, x) => somma + x, 0));
        return parti;
    };
    const lordo = dividi(ral);
    const tratt = dividi(trattenute);
    const irpefLorda = dividi(irpef.lorda);
    const sommaEsente = dividi(irpef.sommaEsente);

    const detrazioniAnnue = irpef.lorda - irpef.netta;
    const parteAnno = (i) => (periodo ? periodo.giorniMesi[i] / periodo.giorni : 1 / 12);
    // trattamento integrativo: come le detrazioni, solo sui mesi ordinari; l'ultimo mese assorbe l'arrotondamento
    const integrativo = quote.map((q, i) => (i < 12 && q ? arrotonda(irpef.trattamentoIntegrativo * parteAnno(i)) : 0));
    integrativo[11] = arrotonda(integrativo[11] + irpef.trattamentoIntegrativo - integrativo.reduce((somma, x) => somma + x, 0));
    const irpefNetta = irpefLorda.map((lorda, i) => arrotonda(i < 12 ? Math.max(0, lorda - (quote[i] ? detrazioniAnnue * parteAnno(i) : 0)) : lorda));
    // diverso da zero (oltre i centesimi) solo se le detrazioni superano l'imposta di un mese
    const conguaglio = arrotonda(irpef.netta - irpefNetta.reduce((somma, x) => somma + x, 0));
    irpefNetta[11] = arrotonda(irpefNetta[11] + conguaglio);

    const acconto = arrotonda(addizionali.comunale * rateAddizionali.comunaleAcconto.percentuale);
    const regionale = rateDal(addizionali.regionale, rateAddizionali.regionale, 0);
    const saldo = rateDal(addizionali.comunale - acconto, rateAddizionali.comunaleSaldo, 0);
    const accontoMesi = rateDal(acconto, rateAddizionali.comunaleAcconto.rate, 2);

    const righe = lordo.map((_, i) => {
        const ordinaria = i < 12;
        return {
            nome: ordinaria ? MESI[i] : `${i + 1}ª mensilità`,
            aggiuntiva: !ordinaria,
            lordo: lordo[i],
            trattenute: tratt[i],
            irpefLorda: irpefLorda[i],
            detrazioni: arrotonda(irpefLorda[i] - irpefNetta[i]),
            regionale: ordinaria && !periodo ? regionale[i] : 0,
            comunale: ordinaria && !periodo ? arrotonda(saldo[i] + accontoMesi[i]) : 0,
            sommaEsente: sommaEsente[i],
            integrativo: integrativo[i],
        };
    });
    righe.forEach((riga, i) => {
        riga.netto = arrotonda(riga.lordo - riga.trattenute - irpefNetta[i] - riga.regionale - riga.comunale + riga.sommaEsente + riga.integrativo);
    });
    const atteso = periodo ? nettoAnnuo + addizionali.regionale + addizionali.comunale : nettoAnnuo;
    righe[11].netto = arrotonda(righe[11].netto + atteso - righe.reduce((somma, riga) => somma + riga.netto, 0));

    return { righe: righe.filter((_, i) => quote[i] > 0), conguaglio };
}

// dalla RAL al netto annuo e mensile.
// opzioni: mensilita (12/13/14), fondo, apprendista, massimale, altreVoci, deduzioni (importi mensili),
//   assunzione ("AAAA-MM-GG", se assunto nell'anno: ral resta quella piena, i risultati sono quelli dell'anno),
//   anno (2027 = scaglioni provvisori), giorni, tempoDeterminato, familiari ({ coniuge, figli21, ... }), comune / regione (addizionali)
// semplificazioni: TFR e assegno unico esclusi; `mesi` ripartisce il netto sui singoli pagamenti (stima, il totale annuo è quello esatto)
function calcolaNetto(ral, { mensilita = 14, ...opzioni } = {}) {
    const fiscale = calcolaImponibileFiscale(ral / mensilita, { ...opzioni, mensilita });
    const periodo = opzioni.assunzione ? calcolaPeriodo(opzioni.assunzione, mensilita) : null;
    // quante mensilità intere si incassano nell'anno
    const pagamenti = periodo ? periodo.quote.reduce((somma, x) => somma + x, 0) : mensilita;
    const lordoAnno = periodo ? ral / mensilita * pagamenti : ral;
    const imponibileAnnuo = fiscale.imponibileFiscale * pagamenti;

    const irpef = calcolaIrpef(imponibileAnnuo, periodo ? { ...opzioni, giorni: periodo.giorni } : opzioni);
    const addizionali = calcolaAddizionali(imponibileAnnuo, { ...opzioni, irpefNetta: irpef.netta });

    // somma esente (L. 207/2024) e trattamento integrativo si sommano al netto, non sono tassati
    const contributi = fiscale.contributi.totale * pagamenti;
    // previdenza complementare e assistenza sanitaria del lavoratore escono dalla busta (la quota ditta no)
    const previdenza = (opzioni.deduzioni?.previdenzaComplementare ?? 0) * pagamenti;
    const sanita = (opzioni.deduzioni?.assistenzaSanitaria ?? 0) * pagamenti;
    // ogni voce inserita esce dalla busta, anche quella che abbassa l'imponibile IRPEF
    const trattenute = fiscale.altreVoci.reduce((somma, voce) => somma + voce.importo, 0) * pagamenti;
    const nettoAnnuo = lordoAnno - contributi - previdenza - sanita - trattenute - irpef.netta - addizionali.regionale - addizionali.comunale + irpef.sommaEsente + irpef.trattamentoIntegrativo;

    const risultato = {
        ral: arrotonda(lordoAnno),
        mensilita,
        pagamenti,
        contributi: arrotonda(contributi),
        fondo: { importo: arrotonda(fiscale.contributi.fondo * pagamenti), aliquota: fiscale.contributi.aliquotaFondo },
        altreVoci: fiscale.altreVoci.map((voce) => ({ ...voce, importo: arrotonda(voce.importo * pagamenti) })),
        imponibileFiscale: arrotonda(imponibileAnnuo),
        irpef,
        addizionali,
        versamenti: { previdenza: arrotonda(previdenza), sanita: arrotonda(sanita) },
        trattenute: arrotonda(trattenute),
        nettoAnnuo: arrotonda(nettoAnnuo),
        nettoMensile: arrotonda(nettoAnnuo / pagamenti),
    };
    risultato.mesi = calcolaMesi(risultato, risultato.contributi + risultato.versamenti.previdenza + risultato.versamenti.sanita + risultato.trattenute, periodo);
    return risultato;
}


window.Busta = { leggiNumero: leggiNumero, calcolaNetto: calcolaNetto, calcolaIrpefLorda: calcolaIrpefLorda, provvisorio: CONFIG["irpef.json"].provvisorio, calcolaDeduzioni: calcolaDeduzioni, cercaComuni: cercaComuni, trovaComune: trovaComune, elencoRegioni: elencoRegioni, anno: CONFIG["irpef.json"].anno, aggiornato: CONFIG["irpef.json"].aggiornato, maggiorazione: CONFIG["irpef.json"].detrazioni.maggiorazione };
})();
