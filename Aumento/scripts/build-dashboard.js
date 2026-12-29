// Prepara per il browser le funzioni di utils/: node scripts/build-dashboard.js
// Genera docs/aumento/script.js (usa window.Busta, cioè docs/busta-paga/script.js).
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const radice = join(import.meta.dirname, "..");

// via import/export e le prove in coda (import.meta.main)
const corpo = readFileSync(join(radice, "utils/aumento_function.js"), "utf-8").replace(/\r\n/g, "\n")
    .replace(/^import .*\n/gm, "")
    .replace(/\n\/\/ prove:.*\nif \(import\.meta\.main\) \{[\s\S]*$/, "\n")
    .replace(/^export /gm, "");

const script = `// GENERATO da Aumento/scripts/build-dashboard.js: non modificare a mano.
(function () {
"use strict";
var calcolaNetto = window.Busta.calcolaNetto;
${corpo.replace(/^\n+/, "")}
window.Aumento = { simulaAumento: simulaAumento, curvaAumento: curvaAumento, trovaGradini: trovaGradini };
})();
`;

writeFileSync(join(radice, "../docs/aumento/script.js"), script);
console.log("ok", script.length, "byte");
