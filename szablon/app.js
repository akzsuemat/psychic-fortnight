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
  if (pas) $$("[data-przewin]").forEach((b) => b.addEventListener("click", () => {
    pas.scrollBy({ left: Number(b.dataset.przewin) * pas.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }));

  // Status „otwarte teraz” liczony z godzin w pliku klienta (czas lokalny odwiedzającego, czyli Polska)
  const G = window.GODZINY || [];
  const DN = ["poniedziałek", "wtorek", "środę", "czwartek", "piątek", "sobotę", "niedzielę"];
  const min = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const teraz = new Date(), dzis = (teraz.getDay() + 6) % 7, m = teraz.getHours() * 60 + teraz.getMinutes();
  let tekst = "", otwarte = false;
  const zakres = (g) => (g && g.includes("-") ? g.split("-") : null);
  // Godziny mogą przechodzić przez północ (np. 18:00-02:00): wtedy wczorajszy zakres trwa jeszcze dziś rano
  const wczoraj = zakres(G[(dzis + 6) % 7]);
  if (wczoraj && min(wczoraj[1]) < min(wczoraj[0]) && m < min(wczoraj[1])) { otwarte = true; tekst = `Otwarte teraz, do ${wczoraj[1]}`; }
  const z = zakres(G[dzis]);
  if (!tekst && z) {
    const [od, do_] = z, przezPolnoc = min(do_) < min(od);
    if (m >= min(od) && (przezPolnoc || m < min(do_))) { otwarte = true; tekst = `Otwarte teraz, do ${do_}`; }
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

  // Kinowa historia: przewijanie przesuwa klatki na płótnie i przełącza rozdziały tekstu
  const hist = $("[data-historia]");
  if (hist) {
    const rozdz = $$("[data-rozdzial]", hist), numer = $("[data-numer]", hist), pasek = $("[data-pasek]", hist);
    const plotno = $("canvas[data-klatki]", hist);
    let aktywny = 0, klatki = [], ctx, cfg, ostatnia = -1, kolejka = false;

    if (plotno) {
      cfg = JSON.parse(plotno.dataset.klatki);
      ctx = plotno.getContext("2d");
      const mobile = matchMedia("(max-width: 760px)").matches;
      const baza = mobile ? cfg.m : cfg.d, n = mobile ? cfg.nm : cfg.n;
      const url = (i) => `${baza}${String(i).padStart(cfg.cyfry, "0")}.${cfg.ext}`;
      klatki = Array.from({ length: n });
      // Najpierw co ósma klatka (szybki podgląd całości), potem reszta
      const kolej = [...Array(n).keys()].sort((a, b) => (a % 8 === 0 ? 0 : 1) - (b % 8 === 0 ? 0 : 1) || a - b);
      kolej.forEach((i) => { const im = new Image(); im.decoding = "async"; im.src = url(i); im.onload = () => { klatki[i] = im; if (i === 0 || ostatnia < 0) rysuj(true); }; });
      const rozmiar = () => { const dpr = Math.min(devicePixelRatio || 1, 2); plotno.width = plotno.clientWidth * dpr; plotno.height = plotno.clientHeight * dpr; ostatnia = -1; rysuj(true); };
      addEventListener("resize", rozmiar); requestAnimationFrame(rozmiar);
    }

    function postepHistorii() {
      const r = hist.getBoundingClientRect(), zakres = hist.offsetHeight - innerHeight;
      return Math.min(1, Math.max(0, -r.top / (zakres || 1)));
    }
    function najblizsza(i) {
      for (let d = 0; d < klatki.length; d++) { if (klatki[i - d]) return klatki[i - d]; if (klatki[i + d]) return klatki[i + d]; }
    }
    function rysuj(wymus) {
      const p = postepHistorii();
      if (ctx && klatki.length) {
        const i = Math.min(klatki.length - 1, Math.round(p * (klatki.length - 1)));
        if (wymus || i !== ostatnia) {
          const im = najblizsza(i);
          if (im) {
            const W = plotno.width, H = plotno.height, s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
            const w = im.naturalWidth * s, h = im.naturalHeight * s;
            ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
            hist.classList.add("plotno-gotowe");
            ostatnia = i;
          }
        }
      }
      const nowy = Math.min(rozdz.length - 1, Math.floor(p * rozdz.length * 0.999));
      if (nowy !== aktywny) { rozdz[aktywny]?.classList.remove("aktywny"); rozdz[nowy]?.classList.add("aktywny"); aktywny = nowy; }
      if (numer) numer.textContent = String(aktywny + 1).padStart(2, "0");
      if (pasek) pasek.style.transform = `scaleX(${p})`;
      kolejka = false;
    }
    addEventListener("scroll", () => { if (!kolejka) { kolejka = true; requestAnimationFrame(() => rysuj()); } }, { passive: true });
    rysuj(true);
  }

  // Wideo w nagłówku nie gra, gdy ktoś woli ograniczony ruch
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) $$("video[autoplay]").forEach((v) => { v.pause(); v.removeAttribute("autoplay"); });
})();
