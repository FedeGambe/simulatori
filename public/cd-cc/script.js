// GENERATO da scripts/build.js: non modificare a mano.
const costi = {"anno":2026,"fonte":"Imposta sostitutiva 26% su interessi e guadagni, 12,5% sui titoli di Stato; bollo conto corrente 34,20 € fisso oltre 5.000 €; bollo 0,2% annuo su conto deposito, titoli e fondi","impostaRendimento":26,"impostaTitoliStato":12.5,"impostaGiacenza":34.2,"limiteGiacenza":5000,"impostaBollo":0.2};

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
function rendi(tipo, capitale, s, mesi) {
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
function confronta(capitale, strumenti, mesi) {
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
function guadagnoReale(capitale, netto, inflazione, mesi) {
    return (capitale + netto) / (1 + inflazione / 100) ** (mesi / 12) - capitale;
}

