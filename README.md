# Simulatori

Simulatori interattivi in HTML, senza server né dipendenze: imposti i parametri e vedi subito il risultato.

Online: https://simulatori.federicogamberini.it/

| Simulatore | Cosa fa | Pagina |
|---|---|---|
| Dove metto la liquidità | Conto corrente, conto deposito, BOT/BTP e fondo monetario: rendimento netto dopo imposta, bollo e inflazione | `docs/cd-cc/` |
| Busta paga | Dalla RAL al netto annuo e mensile: INPS, IRPEF, detrazioni, cuneo fiscale L. 207/2024, addizionali; 2026 e 2027 provvisorio | `docs/busta-paga/` |
| Aumento di stipendio | Quanto resta di un aumento lordo e a quali RAL il netto scende | `docs/aumento/` |
| Fondo pensione | Crescita del fondo anno per anno, risparmio IRPEF grazie alla deducibilità, tassa sulla prestazione | `docs/fondo-pensione/` |
| Fondo pensione o investimento | A parità di costo di tasca, fondo pensione contro azioni o obbligazioni fuori dal fondo, con cursori per importi e bilanciamento | `docs/fondo-vs-investimento/` |
| TFR in azienda o nel fondo | Lo stesso TFR nelle due strade: netto finale, scenari, rendimento di pareggio | `docs/tfr/` |

## Struttura

- `docs/`: il sito pubblicato con GitHub Pages (`index.html` e `home.js`: sei risposte di esempio calcolate con i motori dei simulatori; `CNAME` è il dominio).
- `Busta Paga/`, `CD CC/`, `Fondo Pensione/`, `Fondo vs Investimento/`, `Aumento/`, `TFR/`: config (`config/`) e funzioni di calcolo (`utils/`) di ogni simulatore.
  `node scripts/build-dashboard.js` le prepara per il browser (`script.js` in `docs/`, generati: non modificarli a mano).
- Il fondo pensione usa il motore della busta paga (`window.Busta`): in `docs/fondo-pensione/` la pagina carica `../busta-paga/script.js`. Il confronto fondo/investimento usa a sua volta il motore del fondo (`window.Fondo`).
- L'aumento usa il motore della busta paga, il TFR quelli di busta paga e fondo pensione.
- `docs/poster.css`: aspetto comune delle sei pagine, caricato per ultimo; ogni pagina definisce solo `--fondo` e `--testo`. `docs/testata.css` e `docs/tema.js`: testata comune (home, sito, tema) e pie' di pagina (simulatori per categoria, sito, GitHub), con l'HTML ripetuto in ogni pagina: un simulatore nuovo va aggiunto al pie' di pagina di tutte. `docs/font/`: caratteri.
- `docs/stile.css` (anche per il fondo pensione) e `docs/pagina.js`: base e parti comuni di aumento, TFR e liquidità.
- Quando esce la legge di bilancio 2027: verifica `provvisorio` in `Busta Paga/config/irpef.json` sul testo in Gazzetta Ufficiale e aggiorna contributi e addizionali.
- `sh scripts/build.sh` lancia le prove (`utils/*_function.js`) e tutti i build, nell'ordine giusto.

## Build automatico

Gli script in `docs/` si rigenerano da soli quando cambia il codice di un simulatore:

- **Hook pre-commit** (`.githooks/pre-commit`): se il commit tocca un simulatore, lancia `scripts/build.sh` e aggiunge al commit gli script rigenerati; se una prova fallisce il commit si ferma. Si attiva una volta per clone con `git config core.hooksPath .githooks`.
- **GitHub Action** (`.github/workflows/build.yml`): a ogni push su `main` che tocca un simulatore rifà prove e build e, se `docs/` cambia, fa un commit da sola. In quel caso prima del push successivo serve `git pull`.

Stime indicative, non consulenza fiscale. Nessun dato lascia il browser.
