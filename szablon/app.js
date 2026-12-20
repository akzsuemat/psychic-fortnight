// Interakcje strony: menu na telefonie, zakładki usług, opinie, galeria i status „otwarte teraz”.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Menu na telefonie
  const burger = $(".burger"), menu = $("#menu");
  if (burger && menu) {
    const ustaw = (otwarte) => { burger.setAttribute("aria-expanded", otwarte); document.body.classList.toggle("menu-otwarte", otwarte); };
    burger.addEventListener("click", () => ustaw(burger.getAttribute("aria-expanded") !== "true"));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => ustaw(false)));
    document.addEventListener("keydown", (e) => e.key === "Escape" && ustaw(false));
  }

  // Cień nagłówka po przewinięciu
  const gora = $(".gora");
  const przewiniete = () => gora && gora.classList.toggle("cien", scrollY > 8);
  addEventListener("scroll", przewiniete, { passive: true }); przewiniete();

  // Zakładki usług (strzałki na klawiaturze też działają)
  $$("[data-zakladki]").forEach((box) => {
    const taby = $$('[role="tab"]', box), panele = $$('[role="tabpanel"]', box);
    const pokaz = (i, fokus) => {
      taby.forEach((t, j) => { t.setAttribute("aria-selected", i === j); t.tabIndex = i === j ? 0 : -1; });
      panele.forEach((p, j) => p.toggleAttribute("data-ukryj", i !== j));
      if (fokus) taby[i].focus();
    };
    taby.forEach((t, i) => {
      t.addEventListener("click", () => pokaz(i));
      t.addEventListener("keydown", (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); pokaz((i + d + taby.length) % taby.length, true); }
      });
    });
  });

  // Opinie: jedna na raz, przewijane przyciskami
  $$("[data-cytaty]").forEach((box) => {
    const cyt = $$("blockquote", box), licznik = $("[data-licznik]", box);
    let n = 0;
    $$("[data-cytat]", box).forEach((b) => b.addEventListener("click", () => {
      n = (n + Number(b.dataset.cytat) + cyt.length) % cyt.length;
      cyt.forEach((c, j) => c.toggleAttribute("data-ukryj", j !== n));
      if (licznik) licznik.textContent = `${n + 1} / ${cyt.length}`;
    }));
  });

  // Galeria: przyciski przewijają pas zdjęć
  const pas = $("[data-pas]");
  $$("[data-przewin]").forEach((b) => b.addEventListener("click", () => {
    pas.scrollBy({ left: Number(b.dataset.przewin) * pas.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }));

  // Status „otwarte teraz” liczony z godzin w pliku klienta (czas lokalny odwiedzającego, czyli Polska)
  const G = window.GODZINY || [];
  const DN = ["poniedziałek", "wtorek", "środę", "czwartek", "piątek", "sobotę", "niedzielę"];
  const min = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const teraz = new Date(), dzis = (teraz.getDay() + 6) % 7, m = teraz.getHours() * 60 + teraz.getMinutes();
  let tekst = "", otwarte = false;
  const g = G[dzis];
  if (g && g.includes("-")) {
    const [od, do_] = g.split("-");
    if (m >= min(od) && m < min(do_)) { otwarte = true; tekst = `Otwarte teraz, do ${do_}`; }
    else if (m < min(od)) tekst = `Zamknięte, otwieramy dziś o ${od}`;
  }
  if (!tekst) {
    for (let i = 1; i <= 7; i++) {
      const d = (dzis + i) % 7, gg = G[d];
      if (gg && gg.includes("-")) { tekst = `Zamknięte, otwieramy ${i === 1 ? "jutro" : "w " + DN[d]} o ${gg.split("-")[0]}`; break; }
    }
  }
  $$("[data-status]").forEach((el) => { if (tekst) { el.textContent = tekst; el.hidden = false; el.classList.toggle("otwarte", otwarte); } });
  const wiersz = $(`.godziny tr[data-dzien="${dzis}"]`);
  if (wiersz) wiersz.classList.add("dzis");

  // Wideo w nagłówku nie gra, gdy ktoś woli ograniczony ruch
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) $$("video[autoplay]").forEach((v) => { v.pause(); v.removeAttribute("autoplay"); });
})();
