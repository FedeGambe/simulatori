// testo scritto dall'utente -> numero; NaN se non è un numero positivo
// italiano: "1000,45", "1.000,45", "1.000" (= mille); con il punto decimale: "1000.45", "1,000.45"
export function leggiNumero(testo) {
    const t = String(testo).replace(/[\s€]/g, "");
    if (/^(\d*|[1-9]\d{0,2}(\.\d{3})+)(,\d*)?$/.test(t)) return parseFloat(t.replace(/\./g, "").replace(",", "."));
    if (/^(\d*|[1-9]\d{0,2}(,\d{3})+)\.\d*$/.test(t)) return parseFloat(t.replace(/,/g, ""));
    return NaN;
}

// prove: node utils/numero_function.js
if (import.meta.main) {
    const casi = {
        "1000": 1000, "1000,45": 1000.45, "1000.45": 1000.45, "1.000,45": 1000.45, "1,000.45": 1000.45,
        "1.000": 1000, "1.234.567,8": 1234567.8, "30.000 €": 30000, "0.125": 0.125, "1,5": 1.5, "1.5": 1.5, "0": 0,
        "": NaN, ",": NaN, "abc": NaN, "-5": NaN, "1.00,5": NaN, "1,2,3": NaN, "1.000.45": NaN
    };
    for (const [testo, atteso] of Object.entries(casi)) console.assert(Object.is(leggiNumero(testo), atteso), testo, leggiNumero(testo));
}
