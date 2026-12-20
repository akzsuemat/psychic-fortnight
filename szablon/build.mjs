#!/usr/bin/env node
// Generuje gotową, statyczną stronę z pliku klienta.
// Użycie: node szablon/build.mjs klienci/<plik>.json   (bez argumentu: wszystkie pliki z klienci/)
// Wynik: dist/<slug>/ (index.html, style.css, app.js, fonts/, img/) — ten folder wgrywasz na hosting.

import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync, cpSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { branze, czcionki } from "./branze.mjs";
import { grafiki } from "./grafika.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const tel = (s = "") => s.replace(/[^\d+]/g, "");
const DNI = [
  ["pon", "Poniedziałek", "Monday"], ["wt", "Wtorek", "Tuesday"], ["sr", "Środa", "Wednesday"],
  ["czw", "Czwartek", "Thursday"], ["pt", "Piątek", "Friday"], ["sob", "Sobota", "Saturday"], ["nd", "Niedziela", "Sunday"],
];
const ZAKRESY = {
  latin: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
  "latin-ext": "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF",
};

function merge(base, over) {
  const out = { ...base };
  for (const [k, v] of Object.entries(over || {})) out[k] = v && typeof v === "object" && !Array.isArray(v) ? merge(base?.[k] || {}, v) : v;
  return out;
}

function fontFaces(klucze, out) {
  mkdirSync(join(out, "fonts"), { recursive: true });
  let css = "";
  for (const key of new Set(klucze)) {
    const f = czcionki[key];
    for (const zakres of ["latin-ext", "latin"]) {
      const nazwa = `${f.plik}-${zakres}-${f.stala ? "400" : "wght"}-normal.woff2`;
      copyFileSync(join(ROOT, "node_modules", f.pakiet, "files", nazwa), join(out, "fonts", nazwa));
      css += `@font-face{font-family:"${f.rodzina}";font-style:normal;font-display:swap;font-weight:${f.waga};src:url(fonts/${nazwa}) format("woff2");unicode-range:${ZAKRESY[zakres]}}\n`;
    }
  }
  return css;
}

function jsonLd(k, b) {
  const data = {
    "@context": "https://schema.org",
    "@type": b.schemaType,
    name: k.nazwa,
    telephone: k.telefon,
    email: k.email,
    url: k.domena ? `https://${k.domena}/` : undefined,
    image: k.hero?.zdjecie,
    priceRange: k.przedzialCen,
    address: { "@type": "PostalAddress", streetAddress: k.adres.ulica, postalCode: k.adres.kod, addressLocality: k.adres.miasto, addressCountry: "PL" },
    openingHoursSpecification: DNI.filter(([d]) => k.godziny?.[d] && k.godziny[d] !== "zamknięte").map(([d, , en]) => {
      const [opens, closes] = k.godziny[d].split("-");
      return { "@type": "OpeningHoursSpecification", dayOfWeek: en, opens, closes };
    }),
    sameAs: k.linki?.length ? k.linki : undefined,
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

const inicjaly = (imie) => imie.split(" ").filter((w) => /^\p{Lu}/u.test(w)).map((w) => w[0]).join("").slice(0, 2);

function hero(k, b) {
  const h = k.hero || {};
  let media;
  if (h.wideo) {
    media = `<video class="media" autoplay muted loop playsinline preload="metadata"${h.zdjecie ? ` poster="${esc(h.zdjecie)}"` : ""}><source src="${esc(h.wideo)}" type="video/mp4"></video>`;
  } else if (h.zdjecie) {
    media = `<img class="media" src="${esc(h.zdjecie)}" alt="${esc(h.opisZdjecia || k.nazwa)}" fetchpriority="high">`;
  } else {
    media = grafiki[b.grafika]();
  }
  const linie = (k.naglowek || k.nazwa).split("|");
  return `
    <section class="hero">
      <div class="wrap hero-siatka">
        <div class="hero-tekst">
          <p class="miejsce">${esc(k.adres.miasto)}${k.adres.okolica ? `, ${esc(k.adres.okolica)}` : ""}</p>
          <h1>${linie.map((l, i) => `<span class="linia" style="--i:${i}"><span>${esc(l.trim())}</span></span>`).join(" ")}</h1>
          <p class="podtytul">${esc(k.podtytul || "")}</p>
          <div class="przyciski">
            <a class="btn" href="tel:${tel(k.telefon)}">${esc(b.etykiety.przycisk)}</a>
            <a class="btn drugi" href="#kontakt">Godziny i dojazd</a>
          </div>
          <p class="status-mini" data-status hidden></p>
        </div>
        <div class="hero-media ksztalt-${esc(b.grafika)}">${media}</div>
      </div>
      ${k.atuty?.length ? `<div class="wrap"><ul class="atuty">${k.atuty.map((a) => `<li>${esc(a)}</li>`).join("")}</ul></div>` : ""}
    </section>`;
}

// Kinowa historia: sekcja przypięta do ekranu, a przewijanie przesuwa klatki wideo i zmienia rozdziały tekstu.
function historia(k, b) {
  const h = k.historia;
  const kl = h.klatki;
  const r = h.rozdzialy || [];
  const dane = kl ? JSON.stringify({ d: kl.desktop, m: kl.mobile || kl.desktop, n: kl.liczba, nm: kl.liczbaMobile || kl.liczba, ext: kl.rozszerzenie || "webp", cyfry: kl.cyfry || 4 }) : "";
  const tlo = kl
    ? `<canvas class="historia-plotno" data-klatki='${esc(dane)}' aria-hidden="true"></canvas><img class="historia-start" src="${esc(kl.desktop)}${"0".repeat(kl.cyfry || 4)}.${esc(kl.rozszerzenie || "webp")}" alt="" fetchpriority="high">`
    : h.wideo ? `<video class="historia-plotno" autoplay muted loop playsinline${h.zdjecie ? ` poster="${esc(h.zdjecie)}"` : ""}><source src="${esc(h.wideo)}" type="video/mp4"></video>`
    : h.zdjecie ? `<img class="historia-plotno" src="${esc(h.zdjecie)}" alt="">` : grafiki[b.grafika]();
  return `
    <section class="historia" style="--rozdzialy:${r.length}" data-historia aria-label="${esc(k.nazwa)}">
      <div class="historia-pin">
        <div class="historia-tlo">${tlo}</div>
        <div class="historia-cien" aria-hidden="true"></div>
        <div class="wrap historia-tresc">
          ${r.map((c, i) => {
            const linie = c.naglowek.split("|");
            const Tag = i === 0 ? "h1" : "h2";
            return `
          <div class="rozdzial${i === 0 ? " aktywny" : ""}" data-rozdzial="${i}">
            ${c.nad ? `<p class="nad">${esc(c.nad)}</p>` : ""}
            <${Tag}>${linie.map((l, j) => `<span class="linia${j === linie.length - 1 && linie.length > 1 ? " akcent" : ""}" style="--i:${j}"><span>${esc(l.trim())}</span></span>`).join(" ")}</${Tag}>
            ${c.tekst ? `<p class="podtytul">${esc(c.tekst)}</p>` : ""}
            ${c.przycisk ? `<div class="przyciski"><a class="btn" href="${esc(c.link || `tel:${tel(k.telefon)}`)}">${esc(c.przycisk)}</a>${i === 0 && k.uslugi?.length ? `<a class="btn drugi" href="#uslugi">${esc(b.etykiety.uslugi)}</a>` : ""}</div>` : ""}
          </div>`;
          }).join("")}
        </div>
        <div class="wrap historia-dol">
          <a class="pomin-historie" href="#${k.oNas ? "o-nas" : "uslugi"}">Przewiń dalej</a>
          <div class="postep" aria-hidden="true"><span data-numer>01</span><span class="pasek"><span data-pasek></span></span><span>${String(r.length).padStart(2, "0")}</span></div>
          <span class="adres-mini">${esc(k.adres.ulica)}, ${esc(k.adres.miasto)}</span>
        </div>
      </div>
    </section>`;
}

function baner(k) {
  if (!k.baner) return "";
  const x = k.baner;
  return `
    <section class="baner"${x.zdjecie ? ` style="--baner:url('${esc(x.zdjecie)}')"` : ""}>
      <div class="wrap">
        <h2>${x.tekst.split("|").map((l, j, a) => `<span class="${j === a.length - 1 && a.length > 1 ? "akcent" : ""}">${esc(l.trim())}</span>`).join(" ")}</h2>
        ${x.przycisk ? `<a class="btn" href="${esc(x.link || `tel:${tel(k.telefon)}`)}">${esc(x.przycisk)}</a>` : ""}
      </div>
    </section>`;
}

function faq(k) {
  if (!k.faq?.length) return "";
  return `
    <section id="pytania" class="sekcja">
      <div class="wrap dwie">
        <h2>Przed wizytą</h2>
        <div class="faq">
          ${k.faq.map((q) => `<details><summary>${esc(q.pytanie)}</summary><p>${esc(q.odpowiedz)}</p></details>`).join("")}
        </div>
      </div>
    </section>`;
}

function oNas(k) {
  if (!k.oNas) return "";
  const [pierwszy, ...reszta] = k.oNas.akapity;
  return `
    <section id="o-nas" class="sekcja">
      <div class="wrap dwie">
        <h2>${esc(k.oNas.tytul || "O nas")}</h2>
        <div>
          <p class="wyroznienie">${esc(pierwszy)}</p>
          ${reszta.map((p) => `<p>${esc(p)}</p>`).join("")}
        </div>
      </div>
    </section>`;
}

function uslugi(k, b) {
  if (!k.uslugi?.length) return "";
  return `
    <section id="uslugi" class="sekcja ton">
      <div class="wrap">
        <div class="naglowek-sekcji">
          <h2>${esc(b.etykiety.uslugi)}</h2>
          ${k.uslugiWstep ? `<p>${esc(k.uslugiWstep)}</p>` : ""}
        </div>
        <div class="zakladki" data-zakladki>
          <div class="zakladki-lista" role="tablist" aria-label="${esc(b.etykiety.uslugi)}">
            ${k.uslugi.map((g, i) => `<button role="tab" id="zak-${i}" aria-controls="pan-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(g.nazwa)}</button>`).join("")}
          </div>
          ${k.uslugi.map((g, i) => `
          <div class="panel" role="tabpanel" id="pan-${i}" aria-labelledby="zak-${i}"${i ? " data-ukryj" : ""}>
            <h3>${esc(g.nazwa)}</h3>
            ${g.opis ? `<p class="opis">${esc(g.opis)}</p>` : ""}
            <ul class="cennik">${(g.pozycje || []).map((p) => `
              <li><span class="poz">${esc(p.nazwa)}${p.opis ? `<small>${esc(p.opis)}</small>` : ""}</span><span class="kropki" aria-hidden="true"></span>${p.czas ? `<span class="czas">${esc(p.czas)}</span>` : ""}${p.cena ? `<span class="cena">${esc(p.cena)}</span>` : ""}</li>`).join("")}
            </ul>
          </div>`).join("")}
        </div>
        ${k.cennikUwaga ? `<p class="uwaga">${esc(k.cennikUwaga)}</p>` : ""}
      </div>
    </section>`;
}

function zespol(k, b) {
  if (!k.zespol?.length) return "";
  return `
    <section id="zespol" class="sekcja">
      <div class="wrap">
        <div class="naglowek-sekcji"><h2>${esc(b.etykiety.zespol)}</h2></div>
        <ul class="zespol">
          ${k.zespol.map((o) => `
          <li class="osoba">
            <div class="portret ksztalt-${esc(b.grafika)}">${o.zdjecie ? `<img src="${esc(o.zdjecie)}" alt="${esc(o.imie)}" loading="lazy">` : `<span aria-hidden="true">${esc(inicjaly(o.imie))}</span>`}</div>
            <h3>${esc(o.imie)}</h3>
            <p>${esc(o.rola)}</p>
          </li>`).join("")}
        </ul>
      </div>
    </section>`;
}

function galeria(k, b) {
  if (!k.galeria?.length) return "";
  return `
    <section id="galeria" class="sekcja ton">
      <div class="wrap naglowek-sekcji z-przyciskami">
        <h2>${esc(b.etykiety.galeria)}</h2>
        <div class="strzalki"><button type="button" data-przewin="-1" aria-label="Poprzednie zdjęcia">‹</button><button type="button" data-przewin="1" aria-label="Następne zdjęcia">›</button></div>
      </div>
      <div class="pas" data-pas tabindex="0" aria-label="${esc(b.etykiety.galeria)}">
        ${k.galeria.map((g) => `<figure>${/\.(mp4|webm)$/i.test(g.src) ? `<video src="${esc(g.src)}" muted loop playsinline autoplay preload="metadata"></video>` : `<img src="${esc(g.src)}" alt="${esc(g.opis)}" loading="lazy">`}${g.opis ? `<figcaption>${esc(g.opis)}</figcaption>` : ""}</figure>`).join("")}
      </div>
    </section>`;
}

function opinie(k, b) {
  if (!k.opinie) return "";
  const o = k.opinie;
  const c = o.cytaty || [];
  return `
    <section id="opinie" class="sekcja">
      <div class="wrap opinie">
        <div class="ocena">
          <h2>${esc(b.etykiety.opinie)}</h2>
          <p class="liczba">${esc(o.ocena)}<span>/5</span></p>
          <p class="gwiazdki" aria-label="Ocena ${esc(o.ocena)} na 5">★★★★★</p>
          <p>${esc(o.liczba)} opinii w Google</p>
          <div class="przyciski">
            ${o.linkOpinie ? `<a class="btn drugi" href="${esc(o.linkOpinie)}" target="_blank" rel="noopener">Wszystkie opinie</a>` : ""}
            ${o.linkWystaw ? `<a class="btn drugi" href="${esc(o.linkWystaw)}" target="_blank" rel="noopener">Wystaw opinię</a>` : ""}
          </div>
        </div>
        <div class="cytaty" data-cytaty>
          ${c.map((q, i) => `<blockquote${i ? " data-ukryj" : ""}><p>${esc(q.tekst)}</p><cite>${esc(q.autor)}</cite></blockquote>`).join("")}
          ${c.length > 1 ? `<div class="strzalki"><button type="button" data-cytat="-1" aria-label="Poprzednia opinia">‹</button><span data-licznik>1 / ${c.length}</span><button type="button" data-cytat="1" aria-label="Następna opinia">›</button></div>` : ""}
        </div>
      </div>
    </section>`;
}

function kontakt(k, b) {
  const a = k.adres;
  const adresTxt = `${a.ulica}, ${a.kod} ${a.miasto}`;
  const q = encodeURIComponent(k.mapaZapytanie || `${k.nazwa}, ${adresTxt}`);
  return `
    <section id="kontakt" class="sekcja ton">
      <div class="wrap kontakt">
        <div>
          <h2>Kontakt i dojazd</h2>
          <p class="status" data-status hidden></p>
          <p class="adres">${esc(adresTxt)}</p>
          <p><a class="duzy" href="tel:${tel(k.telefon)}">${esc(k.telefon)}</a></p>
          ${k.email ? `<p><a href="mailto:${esc(k.email)}">${esc(k.email)}</a></p>` : ""}
          <table class="godziny"><caption>Godziny otwarcia</caption>
            ${DNI.map(([d, pl], i) => `<tr data-dzien="${i}"><th scope="row">${pl}</th><td>${esc(k.godziny?.[d] || "zamknięte").replace("-", "–")}</td></tr>`).join("")}
          </table>
          ${k.godzinyUwaga ? `<p class="uwaga">${esc(k.godzinyUwaga)}</p>` : ""}
          <div class="przyciski">
            <a class="btn" href="tel:${tel(k.telefon)}">Zadzwoń</a>
            <a class="btn drugi" href="https://www.google.com/maps/dir/?api=1&destination=${q}" target="_blank" rel="noopener">Wyznacz trasę</a>
            ${k.rezerwacja ? `<a class="btn drugi" href="${esc(k.rezerwacja)}" target="_blank" rel="noopener">Rezerwacja online</a>` : ""}
          </div>
        </div>
        <div class="mapa"><iframe title="Mapa dojazdu: ${esc(k.nazwa)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${q}&output=embed"></iframe></div>
      </div>
    </section>`;
}

function render(k, fontCss) {
  const b = merge(branze[k.branza] || branze.fryzjer, k.wyglad || {});
  const c = b.kolory;
  const nav = [
    k.oNas && ["#o-nas", k.oNas.tytul || "O nas"],
    k.uslugi?.length && ["#uslugi", b.etykiety.uslugi],
    k.zespol?.length && ["#zespol", b.etykiety.zespol],
    k.galeria?.length && ["#galeria", b.etykiety.galeria],
    k.opinie && ["#opinie", "Opinie"],
    k.faq?.length && ["#pytania", "Pytania"],
    ["#kontakt", "Kontakt"],
  ].filter(Boolean);
  const godzinyJs = JSON.stringify(DNI.map(([d]) => k.godziny?.[d] || "zamknięte"));

  return `<!DOCTYPE html>
<html lang="pl" data-motyw="${b.motyw}" data-branza="${esc(k.branza)}"${k.historia ? " data-historia-strona" : ""}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(k.seo?.tytul || `${k.nazwa}, ${k.adres.miasto}`)}</title>
  <meta name="description" content="${esc(k.seo?.opis || k.podtytul || "")}">
  <meta property="og:title" content="${esc(k.nazwa)}">
  <meta property="og:description" content="${esc(k.seo?.opis || k.podtytul || "")}">
  ${k.hero?.zdjecie ? `<meta property="og:image" content="${esc(k.hero.zdjecie)}">` : ""}
  <meta name="theme-color" content="${c.tlo}">
  <style>${fontCss}:root{--tlo:${c.tlo};--powierzchnia:${c.powierzchnia};--tekst:${c.tekst};--tekst-slaby:${c.tekstSlaby};--akcent:${c.akcent};--akcent-tlo:${c.akcentTlo};--iskra:${c.iskra};--f-nagl:"${czcionki[b.naglowki].rodzina}",system-ui,sans-serif;--f-tekst:"${czcionki[b.tekst].rodzina}",system-ui,sans-serif}</style>
  <link rel="stylesheet" href="style.css">
  <script type="application/ld+json">${jsonLd(k, b)}</script>
  ${k.faq?.length ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: k.faq.map((q) => ({ "@type": "Question", name: q.pytanie, acceptedAnswer: { "@type": "Answer", text: q.odpowiedz } })) }).replace(/</g, "\\u003c")}</script>` : ""}
  <script>document.documentElement.classList.add("js")</script>
</head>
<body>
  <a class="pomin" href="#tresc">Przejdź do treści</a>
  <header class="gora">
    <div class="wrap gora-in">
      <a class="logo" href="#">${k.logo ? `<img src="${esc(k.logo)}" alt="${esc(k.nazwa)}" height="40">` : esc(k.nazwaKrotka || k.nazwa)}</a>
      <nav id="menu" aria-label="Menu główne"><ul>${nav.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join("")}</ul>
        <a class="btn maly" href="tel:${tel(k.telefon)}">${esc(k.telefon)}</a></nav>
      <button class="burger" type="button" aria-expanded="false" aria-controls="menu"><span></span><span class="sr">Menu</span></button>
    </div>
  </header>
  <main id="tresc">
    ${k.historia ? historia(k, b) : hero(k, b)}
    ${oNas(k)}
    ${uslugi(k, b)}
    ${baner(k)}
    ${zespol(k, b)}
    ${galeria(k, b)}
    ${opinie(k, b)}
    ${faq(k)}
    ${kontakt(k, b)}
  </main>
  <footer class="stopka">
    <div class="wrap stopka-in">
      <p class="logo">${esc(k.nazwaKrotka || k.nazwa)}</p>
      <p>${esc(k.adres.ulica)}, ${esc(k.adres.kod)} ${esc(k.adres.miasto)}<br><a href="tel:${tel(k.telefon)}">${esc(k.telefon)}</a></p>
      <p>© ${new Date().getFullYear()} ${esc(k.firma || k.nazwa)}${k.stopkaInfo ? `<br>${esc(k.stopkaInfo)}` : ""}</p>
    </div>
  </footer>
  <a class="zadzwon-mobile" href="tel:${tel(k.telefon)}">Zadzwoń: ${esc(k.telefon)}</a>
  <script>window.GODZINY=${godzinyJs}</script>
  <script src="app.js" defer></script>
</body>
</html>
`;
}

function build(plik) {
  const k = JSON.parse(readFileSync(plik, "utf8"));
  const b = merge(branze[k.branza] || branze.fryzjer, k.wyglad || {});
  const out = join(ROOT, "dist", k.slug);
  mkdirSync(out, { recursive: true });
  const fontCss = fontFaces([b.naglowki, b.tekst], out);
  writeFileSync(join(out, "index.html"), render(k, fontCss));
  for (const f of ["style.css", "app.js"]) copyFileSync(join(ROOT, "szablon", f), join(out, f));
  const media = join(dirname(plik), k.slug);
  if (existsSync(media)) cpSync(media, join(out, "img"), { recursive: true });
  console.log(`✓ ${k.nazwa} → dist/${k.slug}/`);
}

const arg = process.argv[2];
const pliki = arg ? [resolve(arg)] : readdirSync(join(ROOT, "klienci")).filter((f) => f.endsWith(".json")).map((f) => join(ROOT, "klienci", f));
pliki.forEach(build);
