// INTERFACCIA: legge le caselle (pagina.js), usa le funzioni di script.js, scrive nella pagina.
(function () {
  "use strict";
  var P = Pagina, $ = P.$, eur = P.eur, eur2 = P.eur2, pct2 = P.pct2;
  var NOMI = {cc: "Conto corrente", cd: "Conto deposito", ts: "BOT e BTP", fm: "Fondo monetario"};
  var COLORI = {cc: "var(--cat4)", cd: "var(--cat1)", ts: "var(--verde)", fm: "var(--cat2)"};

  function durata(m) { return m % 12 ? m + (m === 1 ? " mese" : " mesi") : m / 12 + (m === 12 ? " anno" : " anni"); }

  function accendiPromo() { document.querySelector('input[name="promozione"]').checked = true; }

  P.avvia({
    campi: {
      giacenza: [10000, 100, 1e8, "Importo"], mesi: [12, 1, 120, "Durata"], inf: [2, 0, 20, "Inflazione"],
      tassoCC: [0.25, 0, 20, "Tasso del conto corrente"],
      tassoCD: [3.5, 0, 20, "Tasso del conto deposito"], promo: [12, 1, 120, "Mesi di tasso promozionale"], tassoDopo: [1, 0, 20, "Tasso dopo la promozione"],
      vincolo: [12, 1, 120, "Durata del vincolo"], tassoSv: [0.5, 0, 20, "Tasso se svincoli prima"],
      tassoTS: [3.2, 0, 20, "Rendimento dei titoli di Stato"], tassoFM: [2.5, 0, 20, "Rendimento del fondo monetario"], costiFM: [0.2, 0, 5, "Costi del fondo monetario"]
    },
    radio: {tipoCD: "libero", promozione: ""},
    mostra: function (v) {
      var vincolato = v.tipoCD === "vincolato", promo = !!v.promozione;
      $("campo-promo").hidden = !promo;
      $("campo-vincolo").hidden = $("campo-tassoSv").hidden = $("aiuto-vincolo").hidden = !vincolato;
      $("campo-tassoDopo").hidden = !promo && !vincolato;
      $("tassoDopo-l").textContent = promo ? "Tasso dopo la promozione" : "Tasso dopo il vincolo";
    },
    // link condivisi prima dell'arrivo di titoli di Stato e fondi: la durata era in anni, la suddivisione ora si calcola da sola
    vecchi: {anni: function (a) { return ["mesi", Math.round(Number(a) * 12)]; }, quotaCC: function () { return null; },
      // prima la promozione c'era sempre e lo svincolo era un mese a parte; ora i mesi di promozione sono nel link solo se è attiva
      svincolo: function () { return null; },
      promo: function (m) { accendiPromo(); return ["promo", m]; },
      tassoDopo: function (t) { if (!/tipoCD=/.test(location.hash)) accendiPromo(); return ["tassoDopo", t]; }},
    controlla: function (v) {
      var e = {};
      ["mesi", "promo", "vincolo"].forEach(function (k) { if (v[k] % 1) e[k] = "Inserisci un numero intero di mesi."; });
      return e;
    },
    calcola: function (v) {
      var vincolato = v.tipoCD === "vincolato";
      var g = v.giacenza, strumenti = {
        cc: {tasso: v.tassoCC}, cd: {tasso: v.tassoCD, promoMesi: v.promozione ? v.promo : 0, tassoDopo: v.tassoDopo, vincolo: vincolato ? v.vincolo : 0, tassoSvincolo: v.tassoSv},
        ts: {tasso: v.tassoTS}, fm: {tasso: v.tassoFM, costi: v.costiFM}
      };
      var r = confronta(g, strumenti, v.mesi), m = r.migliore, quando = "in " + durata(v.mesi);
      var annuo = function (x) { return pct2.format((Math.pow(x.valore / g, 12 / v.mesi) - 1) * 100).replace("-", "−") + "%"; };
      var nome = function (x) { return x.tipo === "misto" ? eur.format(x.quotaCC) + " sul conto corrente, il resto in " + NOMI[x.con].replace(/^[CF]/, function (c) { return c.toLowerCase(); }) : NOMI[x.tipo]; };
      var reale = guadagnoReale(g, m.netto, v.inf, v.mesi);
      $("delta").textContent = "Rende di più: " + nome(m);
      $("kpi").textContent = P.segno(m.netto, eur2);
      $("kpi-sub").textContent = "netti " + quando + " · " + annuo(m) + " l'anno";
      $("kpi-mesi").textContent = "Con l'inflazione al " + pct2.format(v.inf) + "% " + (reale >= 0 ? "guadagni " : "perdi ") + eur2.format(Math.abs(reale)) + " di potere d'acquisto. Lasciando tutto sul conto corrente: " + P.segno(r.voci[0].netto, eur2) + ".";
      var tutte = r.voci.concat(r.misto || []).sort(function (a, b) { return b.netto - a.netto; });
      $("opzioni").innerHTML = P.voci(tutte.map(function (x) { return [x.tipo === "misto" ? "Misto" : NOMI[x.tipo], P.segno(x.netto, eur2), annuo(x) + " netto l'anno" + (x.tipo === "misto" ? " · " + nome(x) : ""), x === m]; }));
      var nota = $("vincolo-nota");
      nota.hidden = !(vincolato && v.mesi < v.vincolo);
      nota.innerHTML = "<b>Il vincolo dura " + durata(v.vincolo) + ", ma i soldi ti servono dopo " + durata(v.mesi) + ":</b> il conto deposito è calcolato con lo svincolo anticipato, al " + pct2.format(v.tassoSv) + "%.";
      $("tabella").innerHTML = P.tabella(["", "Interessi lordi", "Imposta", "Bollo", "Netto", "In euro di oggi"], tutte.map(function (x) {
        return {classe: x === m ? "tot" : "", celle: [x.tipo === "misto" ? "Misto" : NOMI[x.tipo], eur2.format(x.lordo), "−" + eur2.format(x.imposta), x.bollo > 0 ? "−" + eur2.format(x.bollo) : "–", P.segno(x.netto, eur2), P.segno(guadagnoReale(g, x.netto, v.inf, v.mesi), eur2)]};
      }));
      var fine = Math.min(120, Math.max(24, v.mesi, v.vincolo)), xs = [];
      for (var k = 0; k <= fine; k++) xs.push(k);
      var serie = Object.keys(NOMI).map(function (t) { return {nome: NOMI[t], colore: COLORI[t], ys: xs.map(function (k) { return k ? rendi(t, g, strumenti[t], k).netto : 0; })}; });
      P.linee("grafico", {
        titolo: "Guadagno netto dei quattro strumenti al passare dei mesi", xs: xs, serie: serie, fx: String, etichettaX: "mesi", punto: v.mesi,
        fy: function (y) { return P.num.format(Math.round(y * 100) / 100) + " €"; },
        info: function (k) { return "<b>Dopo " + (k ? durata(k) : "0 mesi") + "</b> · " + serie.map(function (s) { return s.nome + " " + eur.format(s.ys[k]); }).join(" · "); }
      });
      return eur.format(g) + " per " + durata(v.mesi) + " · CC " + pct2.format(v.tassoCC) + "% · CD " + pct2.format(v.tassoCD) + "%" + (vincolato ? " vincolato " + durata(v.vincolo) : "") + " · BOT/BTP " + pct2.format(v.tassoTS) + "% · fondo " + pct2.format(v.tassoFM) + "%";
    }
  });
})();
