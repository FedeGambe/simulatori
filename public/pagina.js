// PARTI COMUNI delle dashboard aumento, tfr e cd-cc: campi, errori, link condivisibile, passaggio dati/risultati, grafico a linee.
// Ogni dashboard.js chiama Pagina.avvia({campi, radio, comune, controlla, calcola, vecchi}).
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var formato = function (o) { return new Intl.NumberFormat("it-IT", Object.assign({useGrouping: "always"}, o)); };
  var eur = formato({style: "currency", currency: "EUR", maximumFractionDigits: 0});
  var eur2 = formato({style: "currency", currency: "EUR"});
  var pct = formato({minimumFractionDigits: 1, maximumFractionDigits: 1});
  var pct2 = formato({minimumFractionDigits: 2, maximumFractionDigits: 2});
  var num = formato({});
  var segno = function (x, f) { return (x < 0 ? "−" : "+") + (f || eur).format(Math.abs(x)); };

  // riquadri dei risultati: [titolo, valore, nota, evidenziato]
  function voci(lista) {
    return lista.map(function (x) {
      return '<li class="' + (x[3] ? "best" : "") + '"><span>' + x[0] + "</span><b>" + x[1] + "</b><small>" + x[2] + "</small></li>";
    }).join("");
  }
  function tabella(testata, righe) {   // righe: {classe, celle}
    return '<div class="scorri"><table class="tabella"><thead><tr>' + testata.map(function (t) { return '<th scope="col">' + t + "</th>"; }).join("") + "</tr></thead><tbody>" +
      righe.map(function (r) { return '<tr class="' + (r.classe || "") + '"><td>' + r.celle.join("</td><td>") + "</td></tr>"; }).join("") + "</tbody></table></div>";
  }

  // grafico a linee. o: {xs, serie: [{nome, colore, ys, tratto}], fx, fy, etichettaX, info(k), punto, titolo}
  // al passaggio del mouse (o con le frecce) info(k) descrive il punto k; altrimenti quello di `punto`
  function linee(id, o) {
    var el = $(id), W = Math.max(300, el.clientWidth || 800), H = Math.round(Math.max(230, W * 0.38)), L = 64, R = 16, T = 14, B = 40;
    var tutti = [].concat.apply([0], o.serie.map(function (s) { return s.ys; }));
    var hi = Math.max.apply(null, tutti), lo = Math.min.apply(null, tutti);
    var grezzo = (hi - lo || 1) / 4, p = Math.pow(10, Math.floor(Math.log10(grezzo))), f = grezzo / p, s = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
    var cima = Math.ceil(hi / s) * s, fondo = Math.floor(lo / s) * s;
    if (cima === fondo) cima = fondo + s;
    var n = o.xs.length - 1, x0 = o.xs[0], x1 = o.xs[n];
    var X = function (x) { return L + (x - x0) / (x1 - x0 || 1) * (W - L - R); }, Y = function (y) { return T + (cima - y) / (cima - fondo) * (H - T - B); };
    var html = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" tabindex="0" aria-label="' + o.titolo + '">';
    for (var i = 0, tacche = Math.round((cima - fondo) / s); i <= tacche; i++) {
      var y = fondo + i * s, zero = Math.abs(y) < s / 1e6;
      html += '<line class="asse" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(y) + '" y2="' + Y(y) + '"' + (zero ? ' style="stroke:var(--ink-3)"' : "") + '/><text x="' + (L - 8) + '" y="' + (Y(y) + 4) + '" text-anchor="end">' + o.fy(zero ? 0 : y) + "</text>";
    }
    var passi = Math.min(n, 8, Math.max(2, Math.floor((W - L - R) / 85)));
    for (var t = 0; t <= passi; t++) {
      var k = Math.round(t / passi * n);
      html += '<text x="' + X(o.xs[k]) + '" y="' + (H - 22) + '" text-anchor="' + (t === passi ? "end" : "middle") + '">' + o.fx(o.xs[k]) + "</text>";
    }
    html += '<text x="' + (W - R) + '" y="' + (H - 5) + '" text-anchor="end">' + o.etichettaX + "</text>";
    o.serie.forEach(function (q) {
      html += '<polyline points="' + q.ys.map(function (v, j) { return X(o.xs[j]).toFixed(1) + "," + Y(v).toFixed(1); }).join(" ") + '" fill="none" stroke="' + q.colore + '" stroke-width="2.5" stroke-linejoin="round"' + (q.tratto ? ' stroke-dasharray="5 4"' : "") + "/>";
    });
    html += '<line class="cursore" y1="' + T + '" y2="' + (H - B) + '" stroke="var(--ink-3)"/>' + o.serie.map(function (q) { return '<circle r="4.5" fill="' + q.colore + '" stroke="var(--surface)" stroke-width="2"/>'; }).join("") + "</svg>";
    el.innerHTML = html;
    $(id + "-legenda").innerHTML = o.serie.map(function (q) { return '<span><i style="background:' + q.colore + ';height:4px;vertical-align:3px"></i>' + q.nome + "</span>"; }).join("");
    var svg = el.firstChild, linea = svg.querySelector(".cursore"), cerchi = svg.querySelectorAll("circle"), ora = o.punto;
    function punta(k) {
      ora = k;
      linea.setAttribute("x1", X(o.xs[k])); linea.setAttribute("x2", X(o.xs[k]));
      o.serie.forEach(function (q, j) { cerchi[j].setAttribute("cx", X(o.xs[k])); cerchi[j].setAttribute("cy", Y(q.ys[k])); });
      $(id + "-info").innerHTML = o.info(k);
    }
    svg.addEventListener("pointermove", function (e) {
      var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W;
      punta(Math.max(0, Math.min(n, Math.round((x - L) / (W - L - R) * n))));
    });
    svg.addEventListener("pointerleave", function () { punta(o.punto); });
    svg.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { e.preventDefault(); punta(Math.max(0, Math.min(n, ora + d))); }
    });
    punta(o.punto);
  }

  // comune: campo con i suggerimenti di Busta.cercaComuni
  var etichette = {}, COMUNE = "F257";
  function etichetta(c) { var t = c.nome + " (" + c.pr + ")"; etichette[t.toUpperCase()] = c.codice; return t; }
  function suggerisci() {
    $("elenco-comuni").innerHTML = Busta.cercaComuni($("comune").value.split("(")[0], 15).map(function (c) { return '<option value="' + etichetta(c) + '">'; }).join("");
  }

  // o.campi: {id: [predefinito, minimo, massimo, nome]}; o.radio: {nome: predefinito}, anche una casella di spunta ("" = spenta); o.comune: true se la pagina ha il comune
  // o.mostra(v): apre e chiude i campi secondo le scelte; un campo in un blocco nascosto vale il predefinito
  // o.controlla(v): {id: messaggio} se due campi non vanno d'accordo; o.calcola(v): scrive i risultati e restituisce il testo del riepilogo
  // o.vecchi: {chiave: function (valore) { return [id, valore]; }} per i link condivisi prima di un cambio di campi
  function avvia(o) {
    var radio = o.radio || {};
    var radioDi = function (nome) { return [].slice.call(document.querySelectorAll('input[name="' + nome + '"]')); };
    var impostaRadio = function (nome, val) { if (val === "" || radioDi(nome).some(function (r) { return r.value === String(val); })) radioDi(nome).forEach(function (r) { r.checked = r.value === String(val); }); };
    function errore(id, testo) {
      $(id).setAttribute("aria-invalid", !!testo);
      $(id + "-e").hidden = !testo; $(id + "-e").textContent = testo || "";
    }
    function leggi() {
      var v = {}, ok = true;
      Object.keys(radio).forEach(function (n) { v[n] = (radioDi(n).filter(function (r) { return r.checked; })[0] || {value: ""}).value; });
      if (o.mostra) o.mostra(v);
      Object.keys(o.campi).forEach(function (id) {
        var c = o.campi[id];
        if ($(id).closest("[hidden]")) { v[id] = c[0]; errore(id, ""); return; }
        var n = parseFloat(String($(id).value).replace(",", ".")), bad = isNaN(n) || n < c[1] || n > c[2];
        errore(id, bad ? c[3] + ": inserisci un valore tra " + num.format(c[1]) + " e " + num.format(c[2]) + "." : "");
        if (bad) ok = false; else v[id] = n;
      });
      if (o.comune) {
        v.comune = etichette[$("comune").value.trim().toUpperCase()];
        errore("comune", v.comune ? "" : "Scegli un comune dall'elenco.");
        ok = ok && !!v.comune;
      }
      var altri = ok && o.controlla ? o.controlla(v) || {} : {};
      Object.keys(altri).forEach(function (id) { errore(id, altri[id]); ok = false; });
      return ok ? v : null;
    }
    function link(v) {
      var p = new URLSearchParams();
      Object.keys(o.campi).forEach(function (k) { if (v[k] !== o.campi[k][0]) p.set(k, v[k]); });
      Object.keys(radio).forEach(function (k) { if (v[k] !== String(radio[k])) p.set(k, v[k]); });
      if (o.comune && v.comune !== COMUNE) p.set("comune", v.comune);
      try { history.replaceState(null, "", location.pathname + location.search + (p.toString() ? "#" + p : "")); } catch (e) {}
    }
    // con i risultati in vista ricalcola a ogni modifica; un valore sbagliato lascia l'ultimo risultato valido
    function aggiorna() {
      var v = leggi(), box = $("blocco-risultato");
      if ($("esito").hidden) return;
      box.classList.toggle("inattivo", !v);
      $("avviso").innerHTML = v ? "" : '<p class="avviso">Correggi i campi evidenziati: sotto resta l\'ultimo risultato valido.</p>';
      if (!v) return;
      $("riepilogo").textContent = o.calcola(v);
      link(v);
    }
    function invia(fermo) {
      if (!leggi()) {
        var bad = document.querySelector("#profilo [aria-invalid=true]");
        if (bad) bad.focus();
        return;
      }
      $("esito").hidden = false;
      $("dati").open = false;
      aggiorna();
      if (!fermo) $("dati").scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
    }
    function predefiniti() {
      Object.keys(o.campi).forEach(function (k) { $(k).value = o.campi[k][0]; });
      Object.keys(radio).forEach(function (k) { impostaRadio(k, radio[k]); });
      if (o.comune) { $("comune").value = etichetta(Busta.trovaComune(COMUNE)); suggerisci(); }
    }

    predefiniti();
    var condiviso = location.hash.length > 1;
    try {
      new URLSearchParams(location.hash.slice(1)).forEach(function (val, k) {
        if (o.vecchi && o.vecchi[k]) { var x = o.vecchi[k](val); if (x) $(x[0]).value = x[1]; }
        else if (o.campi[k]) $(k).value = val;
        else if (k in radio) impostaRadio(k, val);
        else if (k === "comune" && o.comune) $("comune").value = etichetta(Busta.trovaComune(val));
      });
    } catch (e) {}
    $("profilo").addEventListener("input", function (e) { if (e.target.id === "comune") suggerisci(); aggiorna(); });
    $("profilo").addEventListener("submit", function (e) { e.preventDefault(); invia(); });
    [].forEach.call(document.querySelectorAll(".ripristina"), function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        predefiniti(); leggi();
        $("esito").hidden = true; $("dati").open = true;
        try { history.replaceState(null, "", location.pathname + location.search); } catch (x) {}
      });
    });
    var larga = innerWidth;
    addEventListener("resize", function () { if (Math.abs(innerWidth - larga) > 20) { larga = innerWidth; aggiorna(); } });
    if (condiviso) invia(true); else leggi();
  }

  window.Pagina = {$: $, eur: eur, eur2: eur2, pct: pct, pct2: pct2, num: num, segno: segno, voci: voci, tabella: tabella, linee: linee, avvia: avvia};
})();
