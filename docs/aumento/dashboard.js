// INTERFACCIA: legge le caselle (pagina.js), usa Aumento (script.js), scrive nella pagina.
(function () {
  "use strict";
  var P = Pagina, $ = P.$, eur = P.eur, eur2 = P.eur2, pct = P.pct;
  var memoria = {};   // curva e gradini dipendono solo da comune, mensilità e anno: si ricalcolano quando cambiano

  function scala(opz) {
    var k = JSON.stringify(opz);
    if (!memoria[k]) memoria[k] = {curva: Aumento.curvaAumento(opz), gradini: Aumento.trovaGradini(opz)};
    return memoria[k];
  }
  // euro lordi all'anno, da qualunque unità
  function annuo(v) { return v.unita === "p" ? v.ral * v.aumento / 100 : v.unita === "m" ? v.aumento * Number(v.mensilita) : v.aumento; }

  function cascata(r) {
    var voci = [
      ["Contributi INPS", r.voci.contributi], ["IRPEF sull'aumento", r.voci.irpefLorda], ["Detrazioni", r.voci.detrazioni],
      ["Addizionali", r.voci.addizionali], ["Bonus esenti", r.voci.bonus]
    ].filter(function (x) { return Math.abs(x[1]) >= 0.5; });
    var pos = r.aumento, minimo = Math.min(0, r.netto), massimo = r.aumento;
    voci.forEach(function (x) { x[2] = pos; pos += x[1]; x[3] = pos; minimo = Math.min(minimo, pos); massimo = Math.max(massimo, pos); });
    var S = function (x) { return (x - minimo) / (massimo - minimo || 1) * 100; };
    var riga = function (nome, da, a, classe, testo, fine) {
      return '<div class="riga' + (fine ? " estremo" : "") + '"><div class="nome"><b>' + nome + '</b></div><div class="pista"><span class="seg ' + classe + '" style="left:' + S(Math.min(da, a)).toFixed(2) + "%;width:" + Math.abs(S(a) - S(da)).toFixed(2) + '%"></span></div><div class="val ' + classe + '">' + testo + "</div></div>";
    };
    return riga("Aumento lordo", 0, r.aumento, "tot", eur.format(r.aumento)) +
      voci.map(function (x) { return riga(x[0], x[2], x[3], x[1] < 0 ? "giu" : "su", P.segno(x[1])); }).join("") +
      riga("Netto in più", 0, r.netto, r.netto < 0 ? "giu" : "su", P.segno(r.netto), true);
  }

  P.avvia({
    campi: {ral: [30000, 6000, 300000, "RAL di oggi"], aumento: [2000, 0.1, 200000, "Aumento"]},
    radio: {unita: "a", mensilita: 14, anno: 2026},
    comune: true,
    controlla: function (v) {
      if (annuo(v) > 300000) return {aumento: "Aumento troppo grande: massimo 300.000 € lordi all'anno."};
    },
    calcola: function (v) {
      var lordo = annuo(v), mens = Number(v.mensilita), opz = {comune: v.comune, mensilita: mens, anno: Number(v.anno)};
      var r = Aumento.simulaAumento(v.ral, lordo, opz), s = scala(opz);
      var provv = opz.anno === Busta.provvisorio.anno;
      $("risultato").classList.toggle("su", r.netto >= 0); $("risultato").classList.toggle("giu", r.netto < 0);
      $("delta").textContent = "RAL da " + eur.format(v.ral) + " a " + eur.format(v.ral + lordo) + (provv ? " · regole 2027 provvisorie" : "");
      $("kpi").textContent = P.segno(r.netto / mens, eur2);
      $("kpi-sub").textContent = "netti in media per ognuna delle " + mens + " mensilità · " + P.segno(r.netto) + " all'anno";
      $("opzioni").innerHTML = P.voci([
        ["Ogni 100 € lordi di aumento", eur.format(r.quota), "restano a te; il resto va in contributi, tasse e bonus che calano", true],
        ["Aumento lordo", eur.format(lordo), eur2.format(lordo / mens) + " per mensilità · " + P.segno(lordo / v.ral * 100, pct) + "% di RAL", false],
        ["Aumento netto", P.segno(r.netto / r.prima.nettoAnnuo * 100, pct) + "%", "da " + eur.format(r.prima.nettoAnnuo) + " a " + eur.format(r.dopo.nettoAnnuo) + " netti all'anno", false]
      ]);
      var presi = s.gradini.filter(function (g) { return g.ral > v.ral && g.ral <= v.ral + lordo + 100; });
      $("gradino").hidden = !presi.length;
      $("gradino").innerHTML = presi.map(function (g) {
        return "<b>Attenzione, gradino intorno a " + eur.format(g.ral) + " di RAL:</b> lì il netto cala di circa " + eur.format(g.persi) + " all'anno e torna come prima solo da " + eur.format(g.recupero) + ".";
      }).join("<br>");
      $("cascata").innerHTML = cascata(r);

      var c = s.curva, tuo = Math.max(0, Math.min(c.length - 1, Math.round((v.ral - c[0].ral) / 1000)));
      P.linee("grafico", {
        titolo: "Quanto resta di 100 euro lordi in più a ogni livello di RAL", xs: c.map(function (x) { return x.ral; }),
        serie: [{nome: "Netto ogni 100 € lordi in più", colore: "var(--blu)", ys: c.map(function (x) { return x.quota; })}],
        fx: function (x) { return P.num.format(Math.round(x / 1000)) + " mila"; }, fy: function (y) { return Math.round(y) + " €"; }, etichettaX: "RAL di partenza", punto: tuo,
        info: function (k) { return "<b>RAL " + eur.format(c[k].ral) + "</b> · di 1.000 € lordi in più restano " + eur.format(c[k].quota * 10) + (k === tuo ? " · <b>sei qui</b>" : ""); }
      });
      $("gradini").innerHTML = s.gradini.length ? P.tabella(["RAL a cui il netto cala", "Quanto perdi all'anno", "Torni come prima da"], s.gradini.map(function (g) {
        return {celle: [eur.format(g.ral), "−" + eur.format(g.persi), eur.format(g.recupero)]};
      })) : '<p class="nota">Con questi dati il netto sale sempre.</p>';
      var prove = [500, 1000, 2000, 3000, 5000, 10000];
      if (prove.indexOf(lordo) < 0) prove.push(lordo);
      $("prove").innerHTML = P.tabella(["Aumento lordo", "Netto all'anno", "Netto per mensilità", "Ne resta"], prove.sort(function (a, b) { return a - b; }).map(function (a) {
        var x = a === lordo ? r : Aumento.simulaAumento(v.ral, a, opz);
        return {classe: a === lordo ? "tot" : "", celle: [eur.format(a), P.segno(x.netto), P.segno(x.netto / mens, eur2), pct.format(x.quota) + "%"]};
      }));
      return "RAL " + eur.format(v.ral) + " · aumento " + eur.format(lordo) + " all'anno · " + mens + " mensilità · " + $("comune").value + (provv ? " · 2027 provvisorio" : "");
    }
  });
})();
