// HOME: sei risposte di esempio, calcolate con gli stessi motori e gli stessi valori predefiniti
// delle pagine dei simulatori (campi in <simulatore>/dashboard.js): se cambi un predefinito là, cambialo anche qui e nei testi di index.html.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const formato = (o) => new Intl.NumberFormat("it-IT", { useGrouping: "always", ...o });
  const eur = formato({ style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const segno = (x) => (Math.round(x) < 0 ? "−" : "+") + eur.format(Math.abs(x));
  const ESEMPIO = { ral: 30000, eta: 35, risparmi: 10000 };
  const PENSIONE = 67, COMUNE = "F257", NOMI = { cc: "Conto corrente", cd: "Conto deposito", ts: "BOT e BTP", fm: "Fondo monetario" };

  function scrivi(id, numero, spiega, figura) {
    const b = $(id);
    b.querySelector(".numero").textContent = numero;
    b.querySelector(".spiega").textContent = spiega;
    b.querySelector(".figura").innerHTML = figura;
  }

  // linee a tutta larghezza. serie: elenchi di valori (la prima piena, la seconda tratteggiata); punto: indice da segnare sulla prima
  function linee(serie, { area = false, punto = null, assi, titolo }) {
    const tutti = serie.flat(), max = Math.max(...tutti), min = area ? 0 : Math.min(...tutti), n = serie[0].length - 1;
    const X = (k) => (n ? k / n * 100 : 0), Y = (v) => 100 - (v - min) / (max - min || 1) * 100;
    const via = (ys) => "M" + ys.map((v, k) => X(k).toFixed(2) + " " + Y(v).toFixed(2)).join("L");
    return `<div class="piano"><svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="${titolo}">` +
      (area ? `<path class="area" d="${via(serie[0])}L100 100L0 100Z"/>` : "") +
      serie.map((ys, k) => `<path class="${k ? "seconda" : ""}" d="${via(ys)}"/>`).join("") + "</svg>" +
      (punto === null ? "" : `<i style="left:${X(punto)}%;top:${Y(serie[0][punto])}%"></i>`) +
      `</div><div class="assi">${assi.map((t) => `<span>${t}</span>`).join("")}</div>`;
  }

  function veloci({ ral, eta, risparmi }) {
    const opzioni = { comune: COMUNE, mensilita: 14, anno: Busta.anno };
    const b = Busta.calcolaNetto(ral, opzioni), a = Aumento.simulaAumento(ral, 2000, opzioni);
    const inps = b.contributi, tasse = ral - inps - b.nettoAnnuo;
    scrivi("busta", eur.format(b.nettoMensile), `netti in media per 14 mensilità, ${eur.format(b.nettoAnnuo)} all'anno.`,
      `<div class="fette" role="img" aria-label="Come si divide la RAL">${[b.nettoAnnuo, Math.max(0, tasse), inps].map((x) => `<span style="flex:${x.toFixed(0)} 0 0"></span>`).join("")}</div>
       <div class="voci"><span>A te <b>${eur.format(b.nettoAnnuo)}</b></span><span>${tasse < 0 ? "Bonus oltre le tasse" : "Tasse, tolti i bonus"} <b>${eur.format(Math.abs(tasse))}</b></span><span>Contributi INPS <b>${eur.format(inps)}</b></span></div>`);

    const curva = Aumento.curvaAumento(opzioni), tuo = Math.round((ral - curva[0].ral) / 1000);
    scrivi("aumento", segno(a.netto), "netti all'anno, su un aumento di 2.000 € lordi.",
      linee([curva.map((x) => x.quota)], { punto: tuo >= 0 && tuo < curva.length ? tuo : null, assi: ["RAL 10 mila", "quanto resta di ogni euro in più", "80 mila"], titolo: "Quanto resta di ogni euro lordo in più a ogni livello di RAL" }));

    const comuni = { eta, pensione: PENSIONE, ral, anniIscritto: 0, rendimento: 4, costi: 1, titoliStato: 30, inflazione: 2, crescita: 2 };
    const f = Fondo.simulaFondo({ ...comuni, comune: COMUNE, lavoratore: { valore: 2, unita: "p" }, datore: { valore: 2, unita: "p" }, tfr: true, montante0: 0 });
    scrivi("fondo", eur.format(f.nettoFinale), `netti a ${PENSIONE} anni, pari a ${eur.format(f.nettoFinaleReale)} di oggi. Alla pensione, di norma, al massimo metà si incassa subito e il resto diventa rendita.`,
      linee([f.punti.map((x) => x.montante), f.punti.map((x) => x.versati)], { area: true, assi: [eta + " anni", "tratteggio: solo i versamenti", PENSIONE + " anni"], titolo: "Crescita del fondo pensione anno per anno" }));

    const t = Tfr.simulaTfr(comuni), d = t.fine.fondo - t.fine.azienda, pari = Tfr.pareggio(comuni);
    scrivi("tfr", "+" + eur.format(Math.abs(d)),
      `netti in più ${d >= 0 ? "nel fondo" : "in azienda"}, a ${PENSIONE} anni.` + (pari === null ? "" : ` Le due strade pareggiano se il fondo rende il ${formato({ maximumFractionDigits: 1 }).format(pari)}% lordo l'anno; qui è al 4%.`),
      linee([t.punti.map((x) => x.fondo), t.punti.map((x) => x.azienda)], { assi: [eta + " anni", "piena: fondo, tratteggio: azienda", PENSIONE + " anni"], titolo: "TFR netto nel fondo e in azienda anno per anno" }));

    const l = confronta(risparmi, { cc: { tasso: 0.25 }, cd: { tasso: 3.5, promoMesi: 12, tassoDopo: 1 }, ts: { tasso: 3.2 }, fm: { tasso: 2.5, costi: 0.2 } }, 12);
    const ordine = [...l.voci].sort((x, y) => y.netto - x.netto), cima = Math.max(1, ordine[0].netto), m = l.migliore;
    scrivi("liquidita", segno(m.netto), "netti in 12 mesi" + (m.tipo === "misto" ? `: 5.000 € sul conto corrente e il resto in ${NOMI[m.con]}.` : ` con ${NOMI[m.tipo]}, la scelta che rende di più.`),
      `<div class="barre">${ordine.map((x, k) => `<div class="${k ? "" : "prima"}">${NOMI[x.tipo]}</div><span style="width:${Math.max(0, x.netto / cima * 100).toFixed(1)}%"></span><b>${segno(x.netto)}</b>`).join("")}</div>`);
  }

  // 100 suddivisioni come nella pagina: circa 0,3 s, quindi parte dopo che la pagina è comparsa
  function lento({ ral, eta }) {
    const curva = Confronto.curvaBilanciamento({
      eta, pensione: PENSIONE, ral, comune: COMUNE, versaFondo: 3000, versaLibero: 0, datore: 2, minimoDatore: 0.5,
      rendFondo: 5, costiFondo: 1, statoFondo: 50, rendLibero: 5, costiLibero: 0.25, statoLibero: 50, inflazione: 2, crescita: 2,
    }, 100);
    const m = curva.reduce((a, c) => (c.netto > a.netto ? c : a)), k = curva.indexOf(m);
    scrivi("confronto", k + "% fondo", `${k === 100 ? "" : k === 0 ? "Conviene investire tutto fuori. " : `e ${100 - k}% fuori. `}Con 250 € al mese arrivi a ${eur.format(m.netto)} netti a ${PENSIONE} anni.`,
      linee([curva.map((x) => x.netto)], { punto: k, assi: ["tutto fuori", "netto finale", "tutto nel fondo"], titolo: "Netto finale per ogni suddivisione tra fondo e investimento" }));
  }

  veloci(ESEMPIO);
  setTimeout(lento, 50, ESEMPIO);
})();
