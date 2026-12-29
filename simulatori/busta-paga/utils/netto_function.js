import { arrotonda, calcolaIrpef, leggiConfig } from "./irpef_function.js";
import { calcolaImponibileFiscale } from "./contributi_function.js";
import { calcolaAddizionali } from "./addizionali_function.js";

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
export function calcolaPeriodo(assunzione, mensilita) {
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
export function calcolaNetto(ral, { mensilita = 14, ...opzioni } = {}) {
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

if (import.meta.main) {
    const base = { comune: "F257", fondo: "fsba" };
    const r = calcolaNetto(30000, base);
    console.log(r.nettoAnnuo, r.nettoMensile, r.irpef.sommaEsente, r.irpef.ulterioreDetrazione);
    // 12 mensilità: stesso netto annuo (±1€ per arrotondamento INPS), mensile più alto
    console.assert(Math.abs(calcolaNetto(30000, { ...base, mensilita: 12 }).nettoAnnuo - r.nettoAnnuo) < 1, "annuo indipendente da mensilità");
    // coniuge a carico: netto sale
    console.assert(calcolaNetto(30000, { ...base, familiari: { coniuge: true } }).nettoAnnuo > r.nettoAnnuo, "coniuge");
    // cuneo: 18.000 lordi, somma esente 4,8% dell'imponibile
    console.log(calcolaNetto(18000, base).irpef.sommaEsente);
    // redditi bassi: 1.200 di trattamento integrativo, 100 al mese sui 12 mesi ordinari
    const b = calcolaNetto(12000, base);
    console.assert(b.irpef.trattamentoIntegrativo === 1200 && b.mesi.righe[0].integrativo === 100 && b.mesi.righe[13].integrativo === 0, "trattamento integrativo");
    console.assert(Math.abs(b.mesi.righe.reduce((t, x) => t + x.netto, 0) - b.nettoAnnuo) < 0.01, "somma mesi con trattamento integrativo");
    // mese per mese: la somma dei netti è il netto annuo, 13ª e 14ª senza detrazioni né addizionali
    const somma = (nome) => r.mesi.righe.reduce((t, riga) => t + riga[nome], 0);
    console.assert(Math.abs(somma("netto") - r.nettoAnnuo) < 0.01, "somma mesi = netto annuo");
    console.assert(Math.abs(somma("comunale") - r.addizionali.comunale) < 0.01, "addizionale comunale in rate");
    console.assert(r.mesi.righe[13].comunale === 0 && r.mesi.righe[13].detrazioni === 0, "14ª senza detrazioni né addizionali");
    console.assert(r.mesi.righe[2].netto > r.mesi.righe[13].netto, "mese ordinario > 14ª");
    // assunto il 2 marzo, busta reale di settembre: netto 1.620,53 (scarto di pochi euro sulla stima del reddito)
    const a = calcolaNetto(1879.52 * 14, { ...base, apprendista: true, assunzione: "2026-03-02",
        deduzioni: { previdenzaComplementare: 56.39, previdenzaComplementareDitta: 43.23 }, altreVoci: [{ descrizione: "Ebitermo", importo: 1.78 }] });
    const settembre = a.mesi.righe.find((riga) => riga.nome === "Settembre");
    console.assert(Math.abs(settembre.netto - 1620.53) < 3, "settembre come in busta", settembre.netto);
    console.assert(a.mesi.righe.length === 12 && a.mesi.righe[0].nome === "Marzo", "marzo-dicembre + 13ª e 14ª");
    console.assert(Math.abs(a.mesi.righe.reduce((t, x) => t + x.netto, 0) - a.nettoAnnuo - a.addizionali.regionale - a.addizionali.comunale) < 0.01, "somma mesi");
    // focus imponibile: 1.000 in più al fondo costano meno di 1.000 di netto
    const costo = r.nettoAnnuo - calcolaNetto(30000, { ...base, deduzioni: { previdenzaComplementare: 1000 / 14 } }).nettoAnnuo;
    console.assert(costo > 500 && costo < 800, "versamento extra al fondo", costo);
    // figli21: 1 figlio a 30.000 → 950 × 65/95 ≈ 650
    console.log(calcolaNetto(30000, { ...base, familiari: { figli21: 1 } }).irpef.detrazioniFamiliari);
}
