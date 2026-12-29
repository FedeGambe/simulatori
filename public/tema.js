// testata, uguale in tutte le pagine: tema (la scelta resta nel browser), linea sotto quando si scorre
// e, nei simulatori, intestazione colorata che si chiude in una fascia col titolo
(() => {
  const r = document.documentElement, b = document.getElementById("tema"), t = document.querySelector(".testata-sim");
  const segna = () => b.setAttribute("aria-pressed", r.dataset.theme === "dark");
  b.addEventListener("click", () => {
    r.dataset.theme = r.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.theme = r.dataset.theme; } catch { /* navigazione privata */ }
    segna();
  });
  const h1 = document.querySelector(".apertura h1"), fascia = document.createElement("p");
  if (h1) {
    fascia.className = "fascia";
    fascia.setAttribute("aria-hidden", "true"); // ripete il titolo della pagina
    fascia.textContent = h1.textContent;
    t.append(fascia);
  }
  const linea = () => {
    t.classList.toggle("scorsa", scrollY > 8);
    if (!h1) return;
    fascia.classList.toggle("chiusa", h1.getBoundingClientRect().bottom <= t.getBoundingClientRect().bottom);
    fascia.classList.toggle("sola", h1.closest(".apertura").getBoundingClientRect().bottom <= fascia.getBoundingClientRect().bottom);
  };
  addEventListener("scroll", linea, { passive: true });
  addEventListener("resize", linea);
  segna();
  linea();
})();
