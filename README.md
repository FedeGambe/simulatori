# Simulatori

Simulatori interattivi in HTML, senza server né dipendenze: imposti i parametri e vedi subito il risultato.

Online: https://simulatori.federicogamberini.it/

| Simulatore | Cosa fa | Pagina |
|---|---|---|
| Dove metto la liquidità | Conto corrente, conto deposito, BOT/BTP e fondo monetario: rendimento netto dopo imposta, bollo e inflazione | `public/cd-cc/` |
| Busta paga | Dalla RAL al netto annuo e mensile: INPS, IRPEF, detrazioni, cuneo fiscale L. 207/2024, addizionali; 2026 e 2027 provvisorio | `public/busta-paga/` |
| Aumento di stipendio | Quanto resta di un aumento lordo e a quali RAL il netto scende | `public/aumento/` |
| Fondo pensione | Crescita del fondo anno per anno, risparmio IRPEF grazie alla deducibilità, tassa sulla prestazione | `public/fondo-pensione/` |
| Fondo pensione o investimento | A parità di costo di tasca, fondo pensione contro azioni o obbligazioni fuori dal fondo, con cursori per importi e bilanciamento | `public/fondo-vs-investimento/` |
| TFR in azienda o nel fondo | Lo stesso TFR nelle due strade: netto finale, scenari, rendimento di pareggio | `public/tfr/` |

## Struttura

- `simulatori/<nome>/`: i calcoli, uno per simulatore: aliquote e parametri in `config/`, funzioni e prove in `utils/`.
- `public/`: la web app pubblicata. `index.html` e `home.js` sono la home; ogni simulatore ha la sua cartella con `index.html` e `dashboard.js`.
  `public/*/script.js` e `public/busta-paga/comuni.js` sono generati: non modificarli a mano.
- `scripts/build.js`: lancia le prove e genera gli script per il browser. `scripts/aggiorna-addizionali-comunali.js`: scarica le aliquote dei comuni dal MEF.
- `vercel.json`: build, cartella pubblicata e redirect dai vecchi indirizzi (`/tfr/tfr.html` diventa `/tfr/`).
- Il motore della busta paga (`window.Busta`) serve a fondo pensione, aumento e TFR; quello del fondo (`window.Fondo`) a confronto e TFR. Ogni pagina carica gli script che le servono.
- `public/poster.css`: aspetto comune delle sei pagine, caricato per ultimo; ogni pagina definisce solo `--fondo` e `--testo`. `public/testata.css` e `public/tema.js`: tavolozza delle copertine, testata comune (home, sito, tema) e pie' di pagina, con l'HTML ripetuto in ogni pagina: un simulatore nuovo va aggiunto al pie' di pagina di tutte. `public/font/`: caratteri.
- `public/stile.css` (anche per il fondo pensione) e `public/pagina.js`: base e parti comuni di aumento, TFR e liquidità.
- Quando esce la legge di bilancio 2027: verifica `provvisorio` in `simulatori/busta-paga/config/irpef.json` sul testo in Gazzetta Ufficiale e aggiorna contributi e addizionali.

## Uso

Serve Node 24, nessuna dipendenza da installare.

```sh
npm run build                      # prove e build
npm run aggiorna-comuni -- 2026    # aliquote comunali dal MEF, poi rifai il build
python -m http.server -d public    # anteprima su http://localhost:8000
```

## Pubblicazione

Su Vercel: importa il repository e lascia le impostazioni proposte, le legge da `vercel.json`. Ogni push su `main` rifà prove e build; se una prova fallisce resta online la versione precedente.

**Hook pre-commit** (`.githooks/pre-commit`): se il commit tocca `simulatori/`, rilancia il build e aggiunge gli script rigenerati. Si attiva una volta per clone con `git config core.hooksPath .githooks`.

Stime indicative, non consulenza fiscale. Nessun dato lascia il browser.
