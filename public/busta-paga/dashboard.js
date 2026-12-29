// INTERFACCIA: legge le caselle, usa Busta.calcolaNetto (script.js), scrive nella pagina.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var eur = new Intl.NumberFormat("it-IT", {style: "currency", currency: "EUR", useGrouping: "always"});
  var pct = new Intl.NumberFormat("it-IT", {minimumFractionDigits: 1, maximumFractionDigits: 1});
  var num = new Intl.NumberFormat("it-IT");
  var pct3 = new Intl.NumberFormat("it-IT", {maximumFractionDigits: 3});
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };

  // id: [predefinito, minimo, massimo, nome per l'errore]
  var CAMPI = {
    ral: [30000, 1000, 1e7, "RAL"],
    pl: [0, 0, 5000, "Previdenza complementare"],
    pd: [0, 0, 5000, "Previdenza complementare ditta"],
    ps: [0, 0, 5000, "Assistenza sanitaria"],
    f21: [0, 0, 10, "Figli a carico"],
    alt: [0, 0, 10, "Genitori o nonni conviventi"]
  };
  var FAMIGLIA = ["coniuge", "f21", "alt", "quota"];   // se nel link, apro la sezione
  var UNITA = ["pl", "pd"];   // previdenza complementare: % della retribuzione o € al mese
  var MENS_PREDEFINITO = "2000";
  var INTERRUTTORI = ["td", "app", "ass", "mass", "coniuge"];   // id dei pulsanti on/off
  var stato = {td: false, app: false, ass: false, mass: false, coniuge: false};
  var DATA_PREDEFINITA = "2026-01-01";
  var COMUNE_PREDEFINITO = "F257";
  var etichette = {};    // "MODENA (MO)" -> codice catastale

  function etichetta(c) { return c.nome + " (" + c.pr + ")"; }

  function valoreRadio(nome) { return document.querySelector('input[name="' + nome + '"]:checked').value; }
  function impostaRadio(nome, valore) {
    [].forEach.call(document.querySelectorAll('input[name="' + nome + '"]'), function (r) { r.checked = r.value === String(valore); });
  }

  function mostraInterruttori() {
    INTERRUTTORI.forEach(function (id) { $(id).setAttribute("aria-pressed", stato[id]); });
    $("blocco-ass").hidden = !stato.ass;
    mostraAnno();
  }

  // l'anno scelto cambia etichette e date ammesse per l'assunzione
  function mostraAnno() {
    var a = valoreRadio("anno"), d = $("dataass");
    [].forEach.call(document.querySelectorAll("[data-anno]"), function (x) { x.textContent = a; });
    d.min = a + "-01-01"; d.max = a + "-12-31";
    if (/^\d{4}-\d\d-\d\d$/.test(d.value)) d.value = a + d.value.slice(4);
    $("anno-aiuto").hidden = a !== String(Busta.provvisorio.anno);
  }

  // "1500;200,50" -> 1700,5 (formati: Busta.leggiNumero); NaN se qualcosa non è un numero
  function sommaMensile(testo) {
    var parti = testo.split(";").map(function (p) { return p.trim(); }).filter(Boolean), tot = 0;
    for (var i = 0; i < parti.length; i++) {
      var n = Busta.leggiNumero(parti[i]);
      if (isNaN(n)) return NaN;
      tot += n;
    }
    return parti.length ? tot : NaN;
  }

  function mostraModo() {
    var m = valoreRadio("modo") === "mensile";
    $("blocco-ral").hidden = m;
    $("blocco-mens").hidden = !m;
  }

  // altre voci: descrizione, valore, unità ("e" = €/mese, "p" = % dell'imponibile)
  function aggiungiVoce(d, t, v) {
    var riga = document.createElement("div");
    riga.className = "voce";
    riga.innerHTML = '<input type="text" class="v-d" placeholder="Es. Ebitermo" aria-label="Descrizione voce">' +
      '<input type="text" class="v-v" inputmode="decimal" autocomplete="off" aria-label="Valore voce">' +
      '<select class="v-t" aria-label="Unità"><option value="e">€/mese</option><option value="p">%</option></select>' +
      '<button type="button" class="v-x" aria-label="Rimuovi voce">×</button>';
    riga.querySelector(".v-d").value = d || "";
    riga.querySelector(".v-v").value = String(v || 0).replace(".", ",");   // nei link i decimali hanno il punto
    riga.querySelector(".v-t").value = t === "p" ? "p" : "e";
    $("voci").appendChild(riga);
  }

  function vociDaPagina() {
    return [].map.call(document.querySelectorAll(".voce"), function (r) {
      return [r.querySelector(".v-d").value, r.querySelector(".v-t").value, Busta.leggiNumero(r.querySelector(".v-v").value)];
    });
  }

  // elenco di suggerimenti per il comune: nome che inizia con il testo scritto
  function suggerisci() {
    var testo = $("comune").value.split("(")[0];
    var trovati = Busta.cercaComuni(testo, 15);
    trovati.forEach(function (c) { etichette[etichetta(c).toUpperCase()] = c.codice; });
    $("elenco-comuni").innerHTML = trovati.map(function (c) { return '<option value="' + etichetta(c) + '">'; }).join("");
  }

  function impostaComune(codice) {
    var c = Busta.trovaComune(codice);
    etichette[etichetta(c).toUpperCase()] = c.codice;
    $("comune").value = etichetta(c);
  }

  // 1. leggo e controllo i valori; se uno è sbagliato mostro l'errore e restituisco null
  function leggi() {
    var v = {}, ok = true;
    var mensile = valoreRadio("modo") === "mensile";
    Object.keys(CAMPI).forEach(function (id) {
      if (id === "ral" && mensile) return;
      var c = CAMPI[id], el = $(id), err = $(id + "-e");
      var n = Busta.leggiNumero(el.value);
      var max = UNITA.indexOf(id) >= 0 && $(id + "-u").value === "p" ? 100 : c[2];
      var bad = isNaN(n) || n < c[1] || n > max;
      el.setAttribute("aria-invalid", bad);
      err.hidden = !bad;
      err.textContent = bad ? c[3] + ": inserisci un valore tra " + num.format(c[1]) + " e " + num.format(max) + "." : "";
      if (bad) ok = false; else v[id] = n;
    });
    v.mensilita = Number(valoreRadio("mensilita"));
    var m = sommaMensile($("mens").value), aiutoM = "Più cifre separate da «;» (es. 1500;200) si sommano.";
    if (mensile) {
      var cr = CAMPI.ral, badM = isNaN(m) || m * v.mensilita < cr[1] || m * v.mensilita > cr[2];
      $("mens").setAttribute("aria-invalid", badM);
      $("mens-e").hidden = !badM;
      $("mens-e").textContent = badM ? "Inserisci importi positivi separati da «;», per una RAL tra " + num.format(cr[1]) + " e " + num.format(cr[2]) + " €." : "";
      if (badM) ok = false; else v.ral = m * v.mensilita;
    }
    v.eur = {};
    UNITA.forEach(function (id) { v.eur[id] = v[id] === undefined ? 0 : $(id + "-u").value === "p" ? v[id] / 100 * v.ral / v.mensilita : v[id] * 12 / v.mensilita; });
    v.eur.ps = v.ps === undefined ? 0 : v.ps * 12 / v.mensilita;
    $("mens-aiuto").textContent = isNaN(m) ? aiutoM : "Totale " + eur.format(m) + " × " + v.mensilita + " = RAL " + eur.format(m * v.mensilita) + ". " + aiutoM;
    v.voci = []; v.vociUi = [];
    var badV = false;
    [].forEach.call(document.querySelectorAll(".voce"), function (r) {
      var iv = r.querySelector(".v-v"), t = r.querySelector(".v-t").value, n = Busta.leggiNumero(iv.value);
      var bad = isNaN(n) || n < 0 || n > (t === "p" ? 100 : 10000);
      iv.setAttribute("aria-invalid", bad);
      if (bad) { badV = true; return; }
      if (n === 0) return;
      v.voci.push(Object.assign({descrizione: r.querySelector(".v-d").value.trim() || "Altra voce", deducibile: false}, t === "p" ? {aliquota: n / 100} : {importo: n * 12 / v.mensilita}));
      v.vociUi.push({t: t, n: n});
    });
    $("voci-e").hidden = !badV;
    $("voci-e").textContent = badV ? "Altre voci: valore tra 0 e 10.000 € (o 100 %)." : "";
    if (badV) ok = false;
    if (!ok && $("famiglia").querySelector("[aria-invalid=true]")) $("famiglia").open = true;
    var codice = etichette[$("comune").value.trim().toUpperCase()];
    $("comune").setAttribute("aria-invalid", !codice);
    $("comune-e").hidden = !!codice;
    $("comune-e").textContent = codice ? "" : "Scegli un comune dall'elenco.";
    if (!codice) ok = false; else v.comune = codice;
    var data = $("dataass").value, badD = stato.ass && (data.slice(0, 4) !== valoreRadio("anno") || !/^\d{4}-\d\d-\d\d$/.test(data));
    $("dataass").setAttribute("aria-invalid", badD);
    $("dataass-e").hidden = !badD;
    $("dataass-e").textContent = badD ? "Inserisci una data del " + valoreRadio("anno") + "." : "";
    if (badD) ok = false; else if (stato.ass) v.assunzione = data;
    v.quota = Number(valoreRadio("quota"));
    v.fondo = $("fondo").value;
    return ok ? v : null;
  }

  // 2. riga di una barra: parte da "da" e arriva ad "a", su una scala comune
  function riga(nome, da, a, scala, classe, testo, finale, sub) {
    var sinistra = Math.max(0, da) / scala * 100;
    var larghezza = Math.max(0, a - Math.max(0, da)) / scala * 100;
    return '<div class="riga' + (finale ? " estremo" : "") + '"><div class="nome"><b>' + nome +
      '</b>' + (sub ? "<span>" + sub + "</span>" : "") + '</div><div class="pista"><span class="seg ' + classe + '" style="left:' + sinistra +
      "%;width:" + larghezza + '%"></span></div><div class="val ' + classe + '">' + testo + "</div></div>";
  }

  var vociUi = [];   // unità e valore inseriti, nello stesso ordine di r.altreVoci
  function nomeFondo() { return "Fondo " + esc($("fondo").selectedOptions[0].text.split(",")[0]); }
  var versUi = {t: "p", n: 0};   // unità e valore della previdenza complementare
  function sub(importo, u, r, base) {
    var p = u && u.t === "p";
    return pct3.format(p ? u.n : importo / r.ral * 100) + (p ? "% " + base : "% della RAL");
  }
  function subVoce(x, i, r) { return sub(x.importo, vociUi[i], r, "dell'imponibile"); }
  function subPrev(r) { return sub(r.versamenti.previdenza, versUi, r, "della retribuzione"); }

  function parziale(r) { return r.pagamenti < r.mensilita; }   // assunto nel corso dell'anno
  function nomeLordo(r) { return parziale(r) ? "Lordo " + valoreRadio("anno") : "RAL"; }

  // cascata: parte dalla RAL, toglie o aggiunge ogni voce, arriva al netto
  function cascata(r) {
    var scala = r.ral, corrente = r.ral, html = riga(nomeLordo(r), 0, r.ral, scala, "su", eur.format(r.ral));
    function meno(nome, x, sub) {
      if (x < 0.005) return;
      html += riga(nome, corrente - x, corrente, scala, "giu", "−" + eur.format(x), false, sub);
      corrente -= x;
    }
    meno("Contributi INPS", r.contributi - r.fondo.importo);
    meno(nomeFondo(), r.fondo.importo, pct3.format(r.fondo.aliquota * 100) + "%");
    meno("Previdenza complementare", r.versamenti.previdenza, subPrev(r));
    meno("Assistenza sanitaria", r.versamenti.sanita);
    r.altreVoci.forEach(function (x, i) { meno(esc(x.descrizione), x.importo, subVoce(x, i, r)); });
    meno("IRPEF", r.irpef.netta);
    meno("Addizionale regionale", r.addizionali.regionale);
    meno("Addizionale comunale", r.addizionali.comunale);
    if (r.irpef.sommaEsente >= 0.005) {
      html += riga("Cuneo L. 207/24", corrente, corrente + r.irpef.sommaEsente, scala, "su", "+" + eur.format(r.irpef.sommaEsente));
      corrente += r.irpef.sommaEsente;
    }
    if (r.irpef.trattamentoIntegrativo >= 0.005) {
      html += riga("Trattamento integrativo", corrente, corrente + r.irpef.trattamentoIntegrativo, scala, "su", "+" + eur.format(r.irpef.trattamentoIntegrativo));
    }
    return html + riga("Netto", 0, r.nettoAnnuo, scala, "tot", eur.format(r.nettoAnnuo), true);
  }

  // annuo, mese ordinario (media dei 12 mesi) e mensilità extra (13ª, 14ª: ciascuna)
  function tabella(r) {
    var m = r.pagamenti, vers = r.versamenti, righe = r.mesi.righe;
    var ord = righe.filter(function (x) { return !x.aggiuntiva; }), ext = righe.filter(function (x) { return x.aggiuntiva; }), conExtra = ext.length > 0;
    function media(lista, f) { return lista.length ? lista.reduce(function (t, x) { return t + f(x); }, 0) / lista.length : 0; }
    function cella(x, segno) { return "<td>" + (x >= 0.005 ? (segno || "") + eur.format(x) : "–") + "</td>"; }
    // pm: {o, e} per le voci che non sono uguali su tutti i pagamenti; altrimenti annuo / mensilità
    function rg(nome, x, segno, forte, pm) {
      if (segno && x < 0.005) return "";   // niente righe a zero
      // le mensilità extra maturate solo in parte pesano in proporzione
      pm = pm || {o: x / m, e: x / m * media(ext, function (y) { return y.lordo; }) / (r.ral / m)};
      return "<tr" + (forte ? ' class="tot"' : "") + "><td>" + nome + "</td>" + cella(x, segno) + cella(pm.o, segno) + (conExtra ? cella(pm.e, segno) : "") + "</tr>";
    }
    function solo12(x) { return {o: x / ord.length, e: 0}; }   // detrazioni e addizionali: solo sui 12 mesi ordinari
    function sez(titolo) { return '<tr class="sez"><th colspan="' + (conExtra ? 4 : 3) + '">' + titolo + "</th></tr>"; }
    var totale = r.altreVoci.reduce(function (t, x) { return t + x.importo; }, r.contributi + vers.previdenza + vers.sanita);
    var nettaOrd = media(ord, function (x) { return x.irpefLorda - x.detrazioni; });
    var etichettaExtra = ext.length > 1 ? ext.map(function (x) { return x.nome.replace(" mensilità", ""); }).join(" e ") + ", ciascuna" : conExtra ? ext[0].nome : "";

    return '<div class="scorri"><table class="tabella"><thead><tr><th>Voce</th><th>Annuo</th><th>Mese ordinario<br><small>media sui ' + ord.length + ' mesi</small></th>' +
      (conExtra ? "<th>Mensilità extra<br><small>" + etichettaExtra + "</small></th>" : "") + "</tr></thead><tbody>" +
      sez("Retribuzione") +
      rg(nomeLordo(r), r.ral, "", true) +
      sez("Contributi e trattenute") +
      rg("Contributi INPS", r.contributi - r.fondo.importo, "−") +
      (r.fondo.importo >= 0.005 ? rg(nomeFondo() + " (" + pct3.format(r.fondo.aliquota * 100) + "%)", r.fondo.importo, "−") : "") +
      (vers.previdenza >= 0.005 ? rg("Previdenza complementare (" + subPrev(r) + ")", vers.previdenza, "−") : "") +
      (vers.sanita >= 0.005 ? rg("Assistenza sanitaria", vers.sanita, "−") : "") +
      r.altreVoci.map(function (x, i) { return rg(esc(x.descrizione) + " (" + subVoce(x, i, r) + ")", x.importo, "−"); }).join("") +
      rg("Totale contributi e trattenute", totale, "−", true) +
      sez("IRPEF") +
      rg("Imponibile fiscale", r.imponibileFiscale) +
      rg("IRPEF lorda", r.irpef.lorda) +
      rg("Detrazioni lavoro dipendente", r.irpef.detrazioni, "−", false, solo12(r.irpef.detrazioni)) +
      rg("Ulteriore detrazione L. 207/24", r.irpef.ulterioreDetrazione, "−", false, solo12(r.irpef.ulterioreDetrazione)) +
      rg("Detrazioni familiari", r.irpef.detrazioniFamiliari, "−", false, solo12(r.irpef.detrazioniFamiliari)) +
      rg("IRPEF netta", r.irpef.netta, "", true, {o: nettaOrd, e: media(ext, function (x) { return x.irpefLorda - x.detrazioni; })}) +
      rg("Addizionale regionale", r.addizionali.regionale, "−", false, solo12(r.addizionali.regionale)) +
      rg("Addizionale comunale", r.addizionali.comunale, "−", false, solo12(r.addizionali.comunale)) +
      rg("Somma esente L. 207/24", r.irpef.sommaEsente, "+") +
      rg("Trattamento integrativo", r.irpef.trattamentoIntegrativo, "+", false, solo12(r.irpef.trattamentoIntegrativo)) +
      sez("Netto") +
      rg("Netto", r.nettoAnnuo, "", true, {o: media(ord, function (x) { return x.netto; }), e: media(ext, function (x) { return x.netto; })}) +
      "</tbody></table></div>";
  }

  // una riga per pagamento: 12 mesi + 13ª e 14ª
  function mesi(r) {
    var righe = r.mesi.righe, tot = {};
    ["lordo", "trattenute", "irpefLorda", "detrazioni", "regionale", "comunale", "sommaEsente", "integrativo", "netto"].forEach(function (k) {
      tot[k] = righe.reduce(function (t, x) { return t + x[k]; }, 0);
    });
    // colonne: chiave, intestazione, nome completo, segno (− toglie dal netto, + aggiunge); cuneo e trattamento integrativo compaiono solo se ci sono
    var colonne = [
      ["lordo", "Lordo", "Retribuzione lorda", ""],
      ["trattenute", "Trattenute", "Contributi INPS, fondo, previdenza, sanità e altre voci", "−"],
      ["irpefLorda", "IRPEF", "IRPEF lorda", "−"],
      ["detrazioni", "Detrazioni", "Detrazioni lavoro dipendente, L. 207/24 e familiari", "+"],
      ["regionale", "Add. reg.", "Addizionale regionale", "−"],
      ["comunale", "Add. com.", "Addizionale comunale", "−"],
      ["sommaEsente", "Cuneo", "Somma esente L. 207/24", "+"],
      ["integrativo", "Tratt. int.", "Trattamento integrativo (ex bonus Renzi)", "+"]
    ].filter(function (c) { return (c[0] !== "sommaEsente" && c[0] !== "integrativo") || tot[c[0]] >= 0.005; });
    function riga(nome, x, classe) {
      return "<tr" + (classe ? ' class="' + classe + '"' : "") + "><td>" + nome + "</td>" +
        colonne.map(function (c) { return "<td>" + (x[c[0]] >= 0.005 ? c[3] + eur.format(x[c[0]]) : "–") + "</td>"; }).join("") +
        "<td><b>" + eur.format(x.netto) + "</b></td></tr>";
    }
    var extra = righe.filter(function (x) { return x.aggiuntiva; });
    var nota = "Detrazioni (lavoro, L. 207/24, familiari) e addizionali si applicano ai mesi ordinari: " +
      (extra.length ? "la " + extra.map(function (x) { return x.nome.replace(" mensilità", ""); }).join(" e la ") + " pagano l'IRPEF piena. " : "") +
      (parziale(r) ? "Assunto nel " + valoreRadio("anno") + ": le addizionali (" + eur.format(r.addizionali.regionale + r.addizionali.comunale) + ") non sono in queste buste, si trattengono dall'anno prossimo; il netto annuo le toglie già." :
        "Addizionali in 11 rate da gennaio (acconto comunale in 9 rate da marzo), quindi a dicembre non ci sono.");
    if (Math.abs(r.mesi.conguaglio) >= 1) nota += " A dicembre c'è un conguaglio IRPEF di " + eur.format(r.mesi.conguaglio) + ": le detrazioni superano l'imposta di un mese.";
    return '<div class="scorri"><table class="tabella larga"><thead><tr><th>Mensilità</th>' + colonne.map(function (c) { return '<th title="' + c[2] + '">' + c[1] + "</th>"; }).join("") + '<th>Netto</th></tr></thead><tbody>' +
      righe.map(function (x) { return riga(x.nome, x, x.aggiuntiva ? "agg" : ""); }).join("") +
      '<tr class="vuoto"><td colspan="' + (colonne.length + 2) + '"></td></tr>' +
      riga("Totale", tot, "tot") + '</tbody></table></div><p class="nota">' + nota + "</p>";
  }

  function opzioni(r) {
    var imposte = r.irpef.netta + r.addizionali.regionale + r.addizionali.comunale;
    var cuneo = r.irpef.sommaEsente + r.irpef.ulterioreDetrazione;
    var voci = [
      ["Contributi INPS", eur.format(r.contributi), pct.format(r.contributi / r.ral * 100) + "% della RAL" + (r.fondo.importo >= 0.005 ? " · di cui fondo " + eur.format(r.fondo.importo) : ""), false],
      ["IRPEF e addizionali", eur.format(imposte), "IRPEF " + eur.format(r.irpef.netta) + " · addizionali " + eur.format(r.addizionali.regionale + r.addizionali.comunale), false]
    ];
    if (cuneo >= 0.005) voci.push( ["Cuneo fiscale L. 207/24", eur.format(cuneo), r.irpef.sommaEsente > 0 ? "Somma esente in busta, non tassata" : "Ulteriore detrazione sull'IRPEF", false]);
    if (r.irpef.trattamentoIntegrativo >= 0.005) voci.push(["Trattamento integrativo", eur.format(r.irpef.trattamentoIntegrativo), "Ex bonus Renzi, non tassato", false]);
    return voci.map(function (x) {
      return '<li class="' + (x[3] ? "best" : "") + '"><span>' + x[0] + "</span><b>" + x[1] + "</b><small>" + x[2] + "</small></li>";
    }).join("");
  }

  // focus imponibile: stesso calcolo, con un versamento annuo in più al fondo pensione
  var ultimo;   // {ral, opz, r} dell'ultimo risultato valido
  function focus() {
    if (!ultimo) return;
    var r = ultimo.r, opz = ultimo.opz, x = Math.max(0, Busta.leggiNumero($("extra").value) || 0), d = opz.deduzioni;
    function con(y) { return Busta.calcolaNetto(ultimo.ral, Object.assign({}, opz, {deduzioni: Object.assign({}, d, {previdenzaComplementare: d.previdenzaComplementare + y / r.pagamenti})})); }
    var n = con(x);
    $("imp").textContent = eur.format(r.imponibileFiscale);
    var i = r.imponibileFiscale;
    $("imp-sub").textContent = "imponibile IRPEF annuo · aliquota sull'ultimo euro: " + (i > 50000 ? "43%" : i > 28000 ? "33%" : "23%");
    function add(y) { return y.addizionali.regionale + y.addizionali.comunale; }
    // recupero su tutta la tua quota, anche quella già versata oggi: confronto con il netto senza versamenti
    var senza = con(-d.previdenzaComplementare * r.pagamenti).nettoAnnuo;
    function recuperato(y) { return y.versamenti.previdenza - (senza - y.nettoAnnuo); }
    var righe = [
      ["Imponibile IRPEF", r.imponibileFiscale, n.imponibileFiscale],
      ["IRPEF netta", r.irpef.netta, n.irpef.netta],
      ["Addizionali", add(r), add(n)],
      ["Somma esente L. 207/24", r.irpef.sommaEsente, n.irpef.sommaEsente],
      ["Trattamento integrativo", r.irpef.trattamentoIntegrativo, n.irpef.trattamentoIntegrativo],
      ["Versato al fondo (tua quota)", r.versamenti.previdenza, n.versamenti.previdenza],
      ["Netto annuo in busta", r.nettoAnnuo, n.nettoAnnuo],
      ["Recuperi dal fisco", recuperato(r), recuperato(n)]
    ];
    function diff(y) { return Math.abs(y) < 0.005 ? "–" : (y > 0 ? "+" : "−") + eur.format(Math.abs(y)); }
    var costo = r.nettoAnnuo - n.nettoAnnuo;
    // quanto resta deducibile nell'anno, tolti quota ditta e versamenti già inseriti
    var spazio = Math.max(0, Busta.calcolaDeduzioni({previdenzaComplementare: 1e9, previdenzaComplementareDitta: d.previdenzaComplementareDitta, mensilita: opz.mensilita}) - d.previdenzaComplementare) * r.pagamenti;
    graficoRecupero(function (y) { return con(y).nettoAnnuo; }, x, spazio, r.nettoAnnuo);
    $("confronto-imp").innerHTML = (x > spazio + 0.5 ? '<p class="avviso">Deducibili ancora ' + eur.format(spazio) + ": la parte oltre non abbassa l'imponibile.</p>" : "") +
      '<div class="scorri"><table class="tabella"><thead><tr><th>Annuo</th><th>Oggi</th><th>Con extra</th><th>Differenza</th></tr></thead><tbody>' +
      righe.map(function (y, i) { return "<tr" + (i === righe.length - 1 ? ' class="tot"' : "") + "><td>" + y[0] + "</td><td>" + eur.format(y[1]) + "</td><td>" + eur.format(y[2]) + "</td><td>" + diff(y[2] - y[1]) + "</td></tr>"; }).join("") +
      "</tbody></table></div>" +
      (x > 0 ? '<p class="formula">Metti ' + eur.format(x) + " nel fondo, il netto scende di " + eur.format(costo) + ": " + (x < costo ? "perdi bonus fiscali per " + eur.format(costo - x) + "." : eur.format(x - costo) + " li recuperi dal fisco (" + pct.format((x - costo) / x * 100) + "%).") + "</p>" : "");
  }

  // per ogni versamento extra v, due viste: tasse recuperate (v meno quanto cala il netto; negativo se si perdono bonus)
  // oppure costo reale (quanto cala il netto). Tratteggiato: il versamento
  var zoom = null;       // [da, a] in euro versati; null = tutto
  var campo = [0, 0];    // tratto disegnato e fine massima, per i pulsanti dello zoom
  function graficoRecupero(netto, x, spazio, n0) {
    var el = $("grafico-netto"), W = el.clientWidth;
    if (!W) return;   // scheda chiusa: si disegna quando si apre
    var costo = valoreRadio("vista") === "costo", colore = costo ? "var(--rosso)" : "var(--teal)";
    var H = Math.round(Math.max(270, W * 0.5 + 20)), L = 58, R = costo ? 16 : 58, T = 42, B = 46;
    function passo(y) { var p = Math.pow(10, Math.floor(Math.log10(y / 4))), q = y / 4 / p; return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 5 ? 5 : 10) * p; }
    function valore(v) { return costo ? n0 - netto(v) : v - n0 + netto(v); }
    function campiona(da, a) { var l = []; for (var i = 0; i <= 120; i++) { var v = da + (a - da) * i / 120; l.push([v, valore(v)]); } return l; }
    // fino a poco oltre il limite deducibile, senza azzerare il netto
    var fine = Math.max(x, Math.min(Math.max(1000, spazio * 1.15), n0 * 0.9), 100);
    if (zoom && zoom[0] >= fine - 50) zoom = null;
    var da = zoom ? zoom[0] : 0, a = zoom ? Math.min(zoom[1], fine) : fine;
    campo = [da, a, fine];
    $("zoom-meno").disabled = $("zoom-tutto").disabled = !zoom;
    $("zoom-piu").disabled = a - da <= 100;

    // scala a destra = k volte la sinistra: il rapporto più grande che lascia il versamento sopra il recupero
    // (k si sceglie sul grafico intero: con lo zoom le due scale restano le stesse)
    var k = 1;
    if (!costo) {
      var limite = campiona(0, fine).reduce(function (m, p) { return p[1] > 0.01 ? Math.min(m, p[0] / p[1]) : m; }, 20) * 0.92;
      [1.5, 2, 2.5, 3, 4, 5, 10].forEach(function (n) { if (n <= limite) k = n; });
    }
    var punti = campiona(da, a), valori = punti.map(function (p) { return p[1]; }).concat(da / k, a / k);
    var min = Math.min.apply(null, valori), max = Math.max.apply(null, valori), s = passo(max - min);
    var basso = Math.floor(min / s + 1e-6) * s, alto = Math.ceil(max / s - 1e-6) * s;
    function X(v) { return L + (v - da) / (a - da) * (W - L - R); }
    function Y(v) { return T + (alto - v) / (alto - basso) * (H - T - B); }
    function cifra(y) { return num.format(Math.round(y * 100) / 100 + 0); }
    var linea = punti.map(function (p) { return X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1); }).join(" ");
    var html = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + (costo ? "Costo reale" : "Tasse recuperate") + ' al variare del versamento extra al fondo pensione">';
    for (var i = 0, righe = Math.round((alto - basso) / s); i <= righe; i++) {
      var y = basso + i * s;
      html += '<line class="asse" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(y) + '" y2="' + Y(y) + '"' + (Math.abs(y) < s / 100 ? ' style="stroke:var(--ink-3)"' : "") + '/><text x="' + (L - 8) + '" y="' + (Y(y) + 4) + '" text-anchor="end">' + cifra(y) + " €</text>" +
        (!costo && y > -s / 100 ? '<text x="' + (W - R + 8) + '" y="' + (Y(y) + 4) + '">' + cifra(y * k) + " €</text>" : "");
    }
    var sx = passo(a - da);
    for (var j = Math.ceil(da / sx - 1e-6); j * sx <= a; j++) html += '<text x="' + X(j * sx) + '" y="' + (H - B + 18) + '" text-anchor="middle">' + cifra(j * sx) + "</text>";
    var base = Y(Math.max(basso, Math.min(0, alto)));
    html += '<polygon points="' + X(da) + "," + base + " " + linea + " " + X(a) + "," + base + '" fill="' + colore + '" opacity=".14"/>' +
      (costo ? "" : '<text x="0" y="' + (T - 12) + '" style="fill:var(--ink)">recuperi</text><text x="' + (W - R + 8) + '" y="' + (T - 12) + '" style="fill:var(--ink)">versi</text>') +
      '<line class="g-v" x1="' + X(da) + '" y1="' + Y(da / k) + '" x2="' + X(a) + '" y2="' + Y(a / k) + '" stroke="var(--ink-3)" stroke-width="2" stroke-dasharray="6 4"/>' +
      '<polyline points="' + linea + '" fill="none" stroke="' + colore + '" stroke-width="2" stroke-linejoin="round"/>';
    if (spazio > da && spazio < a) {
      var aSinistra = X(spazio) > W / 2;
      html += '<line x1="' + X(spazio) + '" x2="' + X(spazio) + '" y1="' + T + '" y2="' + (H - B) + '" stroke="var(--ink-3)" stroke-dasharray="2 4"/>' +
        '<text x="' + (X(spazio) + (aSinistra ? -6 : 6)) + '" y="' + (T - 7) + '" text-anchor="' + (aSinistra ? "end" : "start") + '">' + (W < 420 ? "limite " : "limite deducibile ") + num.format(Math.round(spazio)) + " €</text>";
    }
    el.innerHTML = html + '<rect class="g-z" y="' + T + '" height="' + (H - T - B) + '" width="0" fill="var(--ink)" opacity=".12"/>' +
      '<line class="g-l" y1="' + (T - 22) + '" y2="' + (H - B) + '" stroke="var(--ink)"/><circle class="g-p" r="5" fill="' + colore + '" stroke="var(--surface)" stroke-width="2"/><text class="g-t" y="14"></text>' +
      '<text x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end">versamento extra all\'anno, €</text></svg>';
    $("titolo-grafico").textContent = costo ? "Quanto ti costa davvero" : "Quanto recuperi dal fisco";
    $("legenda-netto").innerHTML = '<span><i style="background:' + colore + '"></i>' + (costo ? "Costo reale: quanto cala il netto" : "Recuperi dal fisco (scala a sinistra)") +
      '</span><span><i style="background:var(--ink-3); height:3px; vertical-align:3px"></i>Versi al fondo' + (costo ? "" : " (scala a destra)") + "</span>";

    var svg = el.firstChild, l = svg.querySelector(".g-l"), c = svg.querySelector(".g-p"), t = svg.querySelector(".g-t"), z = svg.querySelector(".g-z"), inizio = null;
    function punta(v) {
      var n = netto(v), rec = v - n0 + n, val = costo ? n0 - n : rec;
      [l, c, t].forEach(function (e) { e.style.display = v < da || v > a ? "none" : ""; });   // fuori dal tratto ingrandito
      l.setAttribute("x1", X(v)); l.setAttribute("x2", X(v));
      c.setAttribute("cx", X(v)); c.setAttribute("cy", Y(val));
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("x", Math.max(72, Math.min(W - 72, X(v))));
      t.textContent = v > 0 ? (costo ? "Ti costa " + eur.format(val) : (rec < 0 ? "Perdi " : "Recuperi ") + eur.format(Math.abs(rec))) : "";
      var testoRec = rec < 0 ? "perdi bonus fiscali per " + eur.format(-rec) : "recuperi " + eur.format(rec) + " (" + pct.format(rec / v * 100) + "%)";
      var testoCosto = "ti costa davvero " + eur.format(n0 - n);
      $("netto-info").innerHTML = v > 0 ?
        "<b>Versando " + eur.format(v) + " " + (costo ? testoCosto : testoRec) + "</b> · " + (costo ? testoRec : testoCosto) + " · netto " + eur.format(n) + " all'anno" :
        "Scrivi un versamento o scorri sul grafico per vedere quanto recuperi.";
    }
    function euro(e) {
      var q = svg.getBoundingClientRect(), v = da + ((e.clientX - q.left) / q.width * W - L) / (W - L - R) * (a - da), r = a - da > 1000 ? 10 : 1;
      return Math.max(da, Math.min(a, Math.round(v / r) * r));
    }
    function muovi(e) {
      var v = euro(e);
      punta(v);
      if (inizio !== null) { z.setAttribute("x", X(Math.min(v, inizio))); z.setAttribute("width", Math.abs(X(v) - X(inizio))); }
    }
    // trascinando con il mouse si ingrandisce il tratto scelto (con il dito si scorre solo la lettura)
    svg.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button === 0) { inizio = euro(e); svg.setPointerCapture(e.pointerId); }
      muovi(e);
    });
    svg.addEventListener("pointermove", muovi);
    svg.addEventListener("pointerup", function (e) {
      if (inizio === null) return;
      var v = euro(e), da2 = Math.min(v, inizio), a2 = Math.max(v, inizio), largo = X(a2) - X(da2) > 8;
      inizio = null;
      z.setAttribute("width", 0);
      if (largo) ingrandisci(da2, a2);
    });
    svg.addEventListener("pointercancel", function () { inizio = null; z.setAttribute("width", 0); });
    svg.addEventListener("pointerleave", function () { punta(x); });
    punta(x);
  }

  // tratto di almeno 50 €, dentro il grafico; se lo copre tutto lo zoom si toglie
  function ingrandisci(da, a) {
    var fine = campo[2], largo = Math.max(50, a - da), inizio = Math.max(0, Math.min(fine - largo, (da + a - largo) / 2));
    zoom = largo >= fine ? null : [inizio, inizio + largo];
    focus();
  }
  function scalaZoom(f) {
    var x = Busta.leggiNumero($("extra").value) || 0, meta = x >= campo[0] && x <= campo[1] ? x : (campo[0] + campo[1]) / 2, largo = (campo[1] - campo[0]) * f / 2;
    ingrandisci(meta - largo, meta + largo);
  }

  // 3. ricalcolo tutto e ridisegno
  function aggiorna() {
    mostraModo();
    var v = leggi(), box = $("blocco-risultato");
    if (!v) {
      box.classList.add("inattivo");
      $("avviso").innerHTML = '<p class="avviso">Correggi i campi evidenziati: sotto resta l\'ultimo risultato valido.</p>';
      return;
    }
    var r, opz;
    try {
      r = Busta.calcolaNetto(v.ral, opz = {
        anno: Number(valoreRadio("anno")),
        mensilita: v.mensilita,
        tempoDeterminato: stato.td,
        apprendista: stato.app,
        massimale: stato.mass,
        fondo: v.fondo,
        comune: v.comune,
        assunzione: v.assunzione,
        altreVoci: v.voci,
        deduzioni: {previdenzaComplementare: v.eur.pl, previdenzaComplementareDitta: v.eur.pd, assistenzaSanitaria: v.eur.ps},
        familiari: {coniuge: stato.coniuge, figli21: v.f21, altri: v.alt, quota: v.quota}
      });
    } catch (e) {
      box.classList.add("inattivo");
      $("avviso").innerHTML = '<p class="avviso">' + e.message + "</p>";
      return;
    }
    ultimo = {ral: v.ral, opz: opz, r: r};
    focus();
    vociUi = v.vociUi;
    versUi = {t: $("pl-u").value, n: v.pl};
    box.classList.remove("inattivo");
    var verifica = r.addizionali.daVerificare || [];
    $("avviso").innerHTML = verifica.length ?
      '<p class="avviso lieve">Dati del comune da verificare: ' + verifica.join(", ") + ".</p>" : "";

    $("riepilogo").textContent = eur.format(v.ral) + " · " + v.mensilita + " mensilità · " + $("comune").value +
      (v.fondo !== "nessuno" ? " · " + $("fondo").selectedOptions[0].text.split(",")[0] : "");
    var dal = v.assunzione ? " · assunto dal " + v.assunzione.split("-").reverse().join("/") : "";
    $("riepilogo").textContent += dal;
    $("delta").textContent = "RAL " + eur.format(v.ral) + " su " + v.mensilita + " mensilità" + dal + (opz.anno === Busta.provvisorio.anno ? " · regole " + opz.anno + " provvisorie" : "");
    $("kpi").textContent = eur.format(r.nettoMensile);
    $("kpi-sub").textContent = "in media al mese · " + eur.format(r.nettoAnnuo) + (parziale(r) ? " nel " + valoreRadio("anno") : " all'anno");
    var ord = r.mesi.righe.filter(function (x) { return !x.aggiuntiva; }), extra = r.mesi.righe.filter(function (x) { return x.aggiuntiva; });
    $("kpi-mesi").textContent = extra.length ?
      "Mese ordinario " + eur.format(ord[Math.min(2, ord.length - 1)].netto) + " · " + extra.map(function (x) { return x.nome.replace(" mensilità", "") + " " + eur.format(x.netto); }).join(" · ") : "";
    $("opzioni").innerHTML = opzioni(r);
    $("mesi").innerHTML = mesi(r);
    $("rend").textContent = "Stima su base annua: in busta il singolo mese può differire di qualche euro.";
    $("sottotitolo-cascata").textContent = (parziale(r) ? "Dal lordo del " + valoreRadio("anno") : "Dalla RAL") + ", voce per voce, fino al netto annuo.";
    $("cascata").innerHTML = cascata(r);
    $("tabella").innerHTML = tabella(r);
    $("mob-p").textContent = eur.format(r.nettoMensile);
    $("mob-delta").textContent = eur.format(r.nettoAnnuo) + "/anno";

    try {
      var p = new URLSearchParams();
      Object.keys(CAMPI).forEach(function (k) { if (v[k] !== CAMPI[k][0]) p.set(k, v[k]); });
      INTERRUTTORI.forEach(function (k) { if (stato[k]) p.set(k, 1); });
      UNITA.forEach(function (k) { if ($(k + "-u").value !== "p") p.set(k + "u", "e"); });
      if (valoreRadio("modo") === "mensile") { p.set("modo", "mensile"); p.set("mens", $("mens").value); }
      if (vociDaPagina().length) p.set("voci", JSON.stringify(vociDaPagina()));
      if (opz.anno !== Busta.anno) p.set("anno", opz.anno);
      if (v.mensilita !== 14) p.set("mensilita", v.mensilita);
      if (v.quota !== 1) p.set("quota", v.quota);
      if (v.fondo !== "nessuno") p.set("fondo", v.fondo);
      if (v.comune !== COMUNE_PREDEFINITO) p.set("comune", v.comune);
      if (v.assunzione) p.set("dataass", v.assunzione);
      history.replaceState(null, "", location.pathname + location.search + (p.toString() ? "#" + p : ""));
    } catch (e) {}
  }

  // "Calcola il netto": se i dati sono validi mostro il risultato e comprimo l'inserimento
  function invia(fermo) {
    if (!leggi()) {
      var bad = document.querySelector("#profilo [aria-invalid=true]");
      if (bad) bad.focus();
      return;
    }
    aggiorna();
    $("esito").hidden = false;
    $("dati").open = false;
    focus();   // il grafico ha bisogno della larghezza: prima era nascosto
    if (!fermo) $("dati").scrollIntoView({behavior: "smooth"});
  }

  function ripristina() {
    if (!confirm("Cancellare tutti i dati inseriti e ricominciare?")) return;
    Object.keys(CAMPI).forEach(function (k) { $(k).value = CAMPI[k][0]; });
    $("voci").innerHTML = "";
    $("mens").value = MENS_PREDEFINITO;
    $("dataass").value = DATA_PREDEFINITA;
    UNITA.forEach(function (k) { $(k + "-u").value = "p"; });
    $("famiglia").open = false;
    $("esito").hidden = true;
    $("dati").open = true;
    impostaRadio("modo", "ral");
    INTERRUTTORI.forEach(function (k) { stato[k] = false; });
    impostaRadio("anno", Busta.anno);
    impostaRadio("mensilita", 14);
    impostaRadio("quota", 1);
    $("fondo").value = "nessuno";
    impostaComune(COMUNE_PREDEFINITO);
    mostraInterruttori();
    aggiorna();
  }

  // 4. eventi
  $("extra").addEventListener("input", function () {
    var x = Busta.leggiNumero($("extra").value) || 0;
    if (zoom && (x < zoom[0] || x > zoom[1])) zoom = null;   // il nuovo versamento è fuori dal tratto ingrandito
    focus();
  });
  [].forEach.call(document.querySelectorAll('input[name="vista"]'), function (el) { el.addEventListener("change", focus); });
  $("zoom-piu").addEventListener("click", function () { scalaZoom(0.5); });
  $("zoom-meno").addEventListener("click", function () { scalaZoom(2); });
  $("zoom-tutto").addEventListener("click", function () { zoom = null; focus(); });
  addEventListener("resize", focus);
  $("profilo").addEventListener("input", function (e) { if (e.target.id === "comune") suggerisci(); if (e.target.name === "anno") mostraAnno(); aggiorna(); });
  $("profilo").addEventListener("submit", function (e) { e.preventDefault(); invia(); });
  INTERRUTTORI.forEach(function (id) {
    $(id).addEventListener("click", function () { stato[id] = !stato[id]; mostraInterruttori(); aggiorna(); });
  });
  [].forEach.call(document.querySelectorAll("[data-contatore] button"), function (b) {
    b.addEventListener("click", function () {
      var el = b.parentNode.querySelector("input"), c = CAMPI[el.id];
      var n = parseFloat(el.value);
      el.value = Math.min(c[2], Math.max(c[1], (isNaN(n) ? 0 : n) + Number(b.dataset.passo)));
      aggiorna();
    });
  });
  $("aggiungi-voce").addEventListener("click", function () { aggiungiVoce(); aggiorna(); $("voci").lastChild.querySelector(".v-d").focus(); });
  $("voci").addEventListener("click", function (e) {
    if (e.target.classList.contains("v-x")) { e.target.parentNode.remove(); aggiorna(); }
  });
  // schede sotto il risultato: sempre una sola aperta
  var schede = [].slice.call(document.querySelectorAll(".scheda-tab"));
  schede.forEach(function (t) {
    t.addEventListener("click", function () {
      schede.forEach(function (x) {
        var su = x === t;
        x.setAttribute("aria-selected", su);
        $(x.getAttribute("aria-controls")).hidden = !su;
      });
      focus();
    });
  });
  [].forEach.call(document.querySelectorAll(".ripristina"), function (b) { b.addEventListener("click", ripristina); });

  // all'apertura: valori dal link, se ci sono
  try {
    new URLSearchParams(location.hash.slice(1)).forEach(function (val, k) {
      if (FAMIGLIA.indexOf(k) >= 0) $("famiglia").open = true;
      if (CAMPI[k]) $(k).value = val.replace(".", ",");   // nei link i decimali hanno il punto
      else if (k === "mens") $("mens").value = val;
      else if (k === "dataass") $("dataass").value = val;
      else if (k === "plu" || k === "pdu") $(k.slice(0, 2) + "-u").value = val === "e" ? "e" : "p";
      else if (k === "voci") JSON.parse(val).forEach(function (x) { aggiungiVoce(x[0], x[1], x[2]); });
      else if (INTERRUTTORI.indexOf(k) >= 0) stato[k] = val === "1";
      else if (k === "anno" && val === String(Busta.provvisorio.anno) || k === "mensilita" || k === "quota" || k === "modo") impostaRadio(k, val);
      else if (k === "fondo" && $("fondo").querySelector('option[value="' + val + '"]')) $("fondo").value = val;
      else if (k === "comune") impostaComune(val);
    });
  } catch (e) {}
  if (!$("comune").value || !etichette[$("comune").value.toUpperCase()]) impostaComune(COMUNE_PREDEFINITO);
  mostraInterruttori();
  suggerisci();

  var aggiornato = Busta.aggiornato.split("-").reverse().join("/");
  $("aggiornato").textContent = aggiornato;
  var dati = [["Anno fiscale", Busta.anno], ["Aggiornato al", aggiornato], ["IRPEF", "23% · 33% · 43%"], ["Cuneo fiscale", "L. 207/2024"],
    ["Comuni", num.format(Object.keys(window.COMUNI.comuni).length)]];
  $("dati-modello").innerHTML = dati.map(function (d) { return "<li>" + d[0] + " <b>" + d[1] + "</b></li>"; }).join("");

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (voci) {
      $("barra-mobile").classList.toggle("visibile", !voci[0].isIntersecting && voci[0].boundingClientRect.top > 0);
    }).observe($("risultato"));
  }
  aggiorna();
  if (location.hash.length > 1) invia(true);   // link condiviso: subito il risultato
})();
