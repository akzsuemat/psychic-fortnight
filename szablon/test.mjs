// Testy statusu „otwarte teraz” z app.js: uruchamia skrypt w udawanym DOM dla podanej daty i godzin.
import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import vm from "node:vm";

const kod = readFileSync(new URL("./app.js", import.meta.url), "utf8");

function status(godziny, iso) {
  const el = { textContent: "", hidden: true, classList: { toggle() {}, add() {} } };
  const RealDate = Date;
  const ctx = {
    window: { GODZINY: godziny }, devicePixelRatio: 1, scrollY: 0, innerHeight: 800,
    document: { querySelector: () => null, querySelectorAll: (s) => (s === "[data-status]" ? [el] : []), body: { classList: { toggle() {} } }, addEventListener() {} },
    addEventListener() {}, requestAnimationFrame() {}, matchMedia: () => ({ matches: false }),
    Date: class extends RealDate { constructor(...a) { super(...(a.length ? a : [iso])); } },
  };
  vm.runInNewContext(kod, ctx);
  return el.textContent;
}

const tydzien = (pon, wt = pon) => [pon, wt, wt, wt, wt, wt, wt];
// 2026-12-21 to poniedziałek
assert.equal(status(tydzien("10:00-20:00"), "2026-12-21T12:00:00"), "Otwarte teraz, do 20:00");
assert.equal(status(tydzien("10:00-20:00"), "2026-12-21T08:00:00"), "Zamknięte, otwieramy dziś o 10:00");
assert.equal(status(tydzien("10:00-20:00"), "2026-12-21T21:00:00"), "Zamknięte, otwieramy jutro o 10:00");
// Zakres przez północ: otwarte późnym wieczorem i po północy
assert.equal(status(tydzien("18:00-02:00"), "2026-12-21T23:00:00"), "Otwarte teraz, do 02:00");
assert.equal(status(tydzien("18:00-02:00"), "2026-12-22T01:00:00"), "Otwarte teraz, do 02:00");
assert.equal(status(tydzien("18:00-02:00"), "2026-12-22T03:00:00"), "Zamknięte, otwieramy dziś o 18:00");
// Niedziela zamknięta
assert.equal(status(["10:00-20:00", "zamknięte", "zamknięte", "zamknięte", "zamknięte", "zamknięte", "zamknięte"], "2026-12-27T12:00:00"), "Zamknięte, otwieramy jutro o 10:00");
console.log("✓ testy statusu otwarcia przechodzą");
