// INTERFACCIA: legge le caselle (pagina.js), usa Tfr (script.js), scrive nella pagina.
(function () {
  "use strict";
  var P = Pagina, $ = P.$, eur = P.eur, pct = P.pct, pct2 = P.pct2;

  P.avvia({
    campi: {
      eta: [35, 16, 70, "Età"], pens: [67, 40, 80, "Età di pensionamento"], ral: [30000, 1000, 1e6, "RAL"], a0: [0, 0, 50, "Anni di iscrizione"],
      rg: [4, -5, 15, "Rendimento lordo"], ct: [1, 0, 5, "Costi"], ts: [30, 0, 100, "Quota in titoli di Stato"],
      inf: [2, 0, 10, "Inflazione"], cr: [2, -2, 10, "Crescita della retribuzione"]
    },
    controlla: function (v) { if (v.pens <= v.eta) return {pens: "L'età di pensionamento deve essere maggiore dell'età di oggi."}; },
    calcola: function (v) {
      var p = {eta: v.eta, pensione: v.pens, ral: v.ral, anniIscritto: v.a0, rendimento: v.rg, costi: v.ct, titoliStato: v.ts, inflazione: v.inf, crescita: v.cr};
      var r = Tfr.simulaTfr(p), f = r.fine, d = f.fondo - f.azienda, pari = Tfr.pareggio(p), vince = d >= 0;
      $("delta").textContent = "TFR maturato dai " + v.eta + " ai " + v.pens + " anni: " + eur.format(f.quote);
      $("kpi").textContent = (vince ? "Fondo +" : "Azienda +") + eur.format(Math.abs(d));
      $("kpi-sub").textContent = "netti a " + v.pens + " anni · pari a " + eur.format(Math.abs(d) / r.deflatore) + " di oggi";
      $("kpi-mesi").textContent = pari === null ? "" : "Il fondo pareggia con l'azienda se rende il " + pct2.format(pari) + "% lordo l'anno; tu hai ipotizzato il " + pct2.format(v.rg) + "%.";
      $("opzioni").innerHTML = P.voci([
        ["TFR nel fondo, netto", eur.format(f.fondo), "Accumulato " + eur.format(f.lordoFondo) + ", tassa finale " + eur.format(f.impostaFondo) + " (" + pct.format(f.aliquotaFondo * 100) + "%)", vince],
        ["TFR in azienda, netto", eur.format(f.azienda), "Accumulato " + eur.format(f.lordoAzienda) + ", tassa finale " + eur.format(f.impostaAzienda) + " (" + pct.format(f.aliquotaAzienda * 100) + "%)", !vince],
        ["Rivalutazione in azienda", pct2.format(r.rivalutazione.lorda * 100) + "%", "l'anno, garantita: 1,5% + 75% dell'inflazione. " + pct2.format(r.rivalutazione.netta * 100) + "% dopo l'imposta del 17%", false]
      ]);
      var q = r.punti;
      P.linee("grafico", {
        titolo: "TFR netto in azienda e nel fondo anno per anno", xs: q.map(function (x) { return x.eta; }), etichettaX: "età", punto: r.anni,
        serie: [
          {nome: "Nel fondo, netto", colore: "var(--cat1)", ys: q.map(function (x) { return x.fondo; })},
          {nome: "In azienda, netto", colore: "var(--cat2)", ys: q.map(function (x) { return x.azienda; })},
          {nome: "TFR maturato", colore: "var(--cat4)", tratto: true, ys: q.map(function (x) { return x.quote; })}
        ],
        fx: String, fy: function (y) { return Math.abs(y) >= 1000 ? P.num.format(y / 1000) + " mila" : Math.round(y); },
        info: function (k) { return "<b>A " + q[k].eta + " anni</b> · fondo " + eur.format(q[k].fondo) + " · azienda " + eur.format(q[k].azienda) + " · TFR maturato " + eur.format(q[k].quote); }
      });
      $("scenari").innerHTML = P.tabella(["Il fondo rende (lordo)", "Netto nel fondo", "Netto in azienda", "Differenza"], [-2, -1, 0, 1, 2].map(function (s) {
        var x = s ? Tfr.simulaTfr(Object.assign({}, p, {rendimento: v.rg + s})).fine : f, diff = x.fondo - x.azienda;
        return {classe: s ? "" : "tot", celle: [pct.format(v.rg + s) + "%" + (s ? "" : " (la tua ipotesi)"), eur.format(x.fondo), eur.format(x.azienda), '<span class="' + (diff < 0 ? "neg" : "pos") + '">' + P.segno(diff) + "</span>"]};
      }));
      return "RAL " + eur.format(v.ral) + " · dai " + v.eta + " ai " + v.pens + " anni · fondo " + pct.format(v.rg) + "% · inflazione " + pct.format(v.inf) + "%";
    }
  });
})();
