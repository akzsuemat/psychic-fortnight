#!/usr/bin/env node
// Generuje gotową, statyczną stronę z pliku klienta.
// Użycie: node szablon/build.mjs klienci/<plik>.json   (albo bez argumentu: wszystkie pliki z klienci/)
// Wynik: dist/<slug>/index.html + style.css — wystarczy wgrać folder na hosting.

import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync, cpSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { branze } from "./branze.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const tel = (s = "") => s.replace(/[^\d+]/g, "");

const DNI = [
  ["pon", "Poniedziałek", "Monday"], ["wt", "Wtorek", "Tuesday"], ["sr", "Środa", "Wednesday"],
  ["czw", "Czwartek", "Thursday"], ["pt", "Piątek", "Friday"], ["sob", "Sobota", "Saturday"], ["nd", "Niedziela", "Sunday"],
];

function merge(base, over) {
  const out = { ...base };
  for (const [k, v] of Object.entries(over || {})) {
    out[k] = v && typeof v === "object" && !Array.isArray(v) ? merge(base?.[k] || {}, v) : v;
  }
  return out;
}

function jsonLd(k, b) {
  const godziny = DNI.filter(([key]) => k.godziny?.[key] && k.godziny[key] !== "zamknięte").map(([key, , en]) => {
    const [opens, closes] = k.godziny[key].split("-");
    return { "@type": "OpeningHoursSpecification", dayOfWeek: en, opens, closes };
  });
  const data = {
    "@context": "https://schema.org",
    "@type": b.schemaType,
    name: k.nazwa,
    telephone: k.telefon,
    url: k.domena ? `https://${k.domena}/` : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: k.adres.ulica,
      postalCode: k.adres.kod,
      addressLocality: k.adres.miasto,
      addressCountry: "PL",
    },
    openingHoursSpecification: godziny,
    aggregateRating: undefined, // Google nie pokazuje gwiazdek z własnych danych firmy, więc ich nie dodajemy.
  };
  return JSON.stringify(data, null, 2).replace(/</g, "\\u003c");
}

function sekcjaUslugi(k, b) {
  if (!k.uslugi?.length) return "";
  const grupy = k.uslugi
    .map(
      (g) => `
        <div class="karta">
          <h3>${esc(g.nazwa)}</h3>
          ${g.opis ? `<p class="opis">${esc(g.opis)}</p>` : ""}
          ${g.pozycje?.length ? `<ul class="cennik">${g.pozycje
            .map((p) => `<li><span>${esc(p.nazwa)}</span>${p.cena ? `<span class="cena">${esc(p.cena)}</span>` : ""}</li>`)
            .join("")}</ul>` : ""}
        </div>`
    )
    .join("");
  return `
    <section id="uslugi" class="sekcja">
      <div class="wrap">
        <h2>${esc(b.etykiety.uslugi)}</h2>
        ${k.uslugiWstep ? `<p class="lead">${esc(k.uslugiWstep)}</p>` : ""}
        <div class="siatka">${grupy}</div>
        ${k.cennikUwaga ? `<p class="uwaga">${esc(k.cennikUwaga)}</p>` : ""}
      </div>
    </section>`;
}

function sekcjaZespol(k, b) {
  if (!k.zespol?.length) return "";
  return `
    <section id="zespol" class="sekcja alt">
      <div class="wrap">
        <h2>${esc(b.etykiety.zespol)}</h2>
        <div class="siatka">
          ${k.zespol
            .map(
              (o) => `
            <div class="osoba">
              ${o.zdjecie ? `<img src="${esc(o.zdjecie)}" alt="${esc(o.imie)}" loading="lazy" width="320" height="320">` : `<div class="inicjaly" aria-hidden="true">${esc(o.imie.split(" ").filter((w) => /^\p{Lu}/u.test(w)).map((w) => w[0]).join("").slice(0, 2))}</div>`}
              <h3>${esc(o.imie)}</h3>
              <p>${esc(o.rola)}</p>
            </div>`
            )
            .join("")}
        </div>
      </div>
    </section>`;
}

function sekcjaGaleria(k) {
  if (!k.galeria?.length) return "";
  return `
    <section id="galeria" class="sekcja">
      <div class="wrap">
        <h2>Galeria</h2>
        <div class="galeria">
          ${k.galeria.map((g) => `<img src="${esc(g.src)}" alt="${esc(g.opis)}" loading="lazy">`).join("")}
        </div>
      </div>
    </section>`;
}

function sekcjaOpinie(k) {
  if (!k.opinie) return "";
  const o = k.opinie;
  return `
    <section id="opinie" class="sekcja alt">
      <div class="wrap opinie">
        <div class="ocena">
          <span class="liczba">${esc(o.ocena)}</span>
          <span class="gwiazdki" aria-hidden="true">★★★★★</span>
          <span>${esc(o.liczba)} opinii w Google</span>
        </div>
        <div class="cytaty">
          ${(o.cytaty || []).map((c) => `<blockquote><p>„${esc(c.tekst)}”</p><cite>${esc(c.autor)}</cite></blockquote>`).join("")}
        </div>
        <div class="przyciski">
          ${o.linkOpinie ? `<a class="btn drugi" href="${esc(o.linkOpinie)}" target="_blank" rel="noopener">Zobacz wszystkie opinie</a>` : ""}
          ${o.linkWystaw ? `<a class="btn drugi" href="${esc(o.linkWystaw)}" target="_blank" rel="noopener">Wystaw opinię</a>` : ""}
        </div>
      </div>
    </section>`;
}

function sekcjaKontakt(k, b) {
  const a = k.adres;
  const adresTxt = `${a.ulica}, ${a.kod} ${a.miasto}`;
  const mapaQ = encodeURIComponent(k.mapaZapytanie || `${k.nazwa}, ${adresTxt}`);
  const wiersze = DNI.map(
    ([key, pl]) => `<tr><th scope="row">${pl}</th><td>${esc(k.godziny?.[key] || "zamknięte").replace("-", "–")}</td></tr>`
  ).join("");
  return `
    <section id="kontakt" class="sekcja">
      <div class="wrap kontakt">
        <div>
          <h2>Kontakt i dojazd</h2>
          <p class="adres">${esc(adresTxt)}</p>
          <p><a class="duzy" href="tel:${tel(k.telefon)}">${esc(k.telefon)}</a></p>
          ${k.email ? `<p><a href="mailto:${esc(k.email)}">${esc(k.email)}</a></p>` : ""}
          <table class="godziny"><caption>Godziny otwarcia</caption>${wiersze}</table>
          ${k.godzinyUwaga ? `<p class="uwaga">${esc(k.godzinyUwaga)}</p>` : ""}
          <div class="przyciski">
            <a class="btn" href="tel:${tel(k.telefon)}">Zadzwoń</a>
            <a class="btn drugi" href="https://www.google.com/maps/dir/?api=1&destination=${mapaQ}" target="_blank" rel="noopener">Wyznacz trasę</a>
            ${k.rezerwacja ? `<a class="btn drugi" href="${esc(k.rezerwacja)}" target="_blank" rel="noopener">${esc(b.etykiety.przycisk)} online</a>` : ""}
          </div>
        </div>
        <div class="mapa">
          <iframe title="Mapa dojazdu: ${esc(k.nazwa)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
            src="https://www.google.com/maps?q=${mapaQ}&output=embed"></iframe>
        </div>
      </div>
    </section>`;
}

function render(k) {
  const b = merge(branze[k.branza] || branze.fryzjer, k.wyglad || {});
  const c = b.kolory;
  const nav = [
    k.uslugi?.length && ["#uslugi", b.etykiety.uslugi],
    k.zespol?.length && ["#zespol", b.etykiety.zespol],
    k.galeria?.length && ["#galeria", "Galeria"],
    k.opinie && ["#opinie", "Opinie"],
    ["#kontakt", "Kontakt"],
  ].filter(Boolean);

  return `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(k.seo?.tytul || `${k.nazwa} – ${k.adres.miasto}`)}</title>
  <meta name="description" content="${esc(k.seo?.opis || k.podtytul || "")}">
  <meta property="og:title" content="${esc(k.nazwa)}">
  <meta property="og:description" content="${esc(k.seo?.opis || k.podtytul || "")}">
  ${k.hero?.zdjecie ? `<meta property="og:image" content="${esc(k.hero.zdjecie)}">` : ""}
  <meta name="theme-color" content="${c.akcent}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?${b.fonty}&display=swap">
  <link rel="stylesheet" href="style.css">
  <style>:root{--akcent:${c.akcent};--akcent-jasny:${c.akcentJasny};--tlo:${c.tlo};--tekst:${c.tekst};--f-nagl:${b.czcionki.naglowki};--f-tekst:${b.czcionki.tekst}}</style>
  <script type="application/ld+json">${jsonLd(k, b)}</script>
</head>
<body>
  <header class="gora">
    <div class="wrap gora-in">
      <a class="logo" href="#">${k.logo ? `<img src="${esc(k.logo)}" alt="${esc(k.nazwa)}" height="40">` : esc(k.nazwaKrotka || k.nazwa)}</a>
      <nav aria-label="Menu główne"><ul>${nav.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join("")}</ul></nav>
      <a class="btn maly" href="tel:${tel(k.telefon)}">${esc(k.telefon)}</a>
    </div>
  </header>

  <main>
    <section class="hero"${k.hero?.zdjecie ? ` style="--hero:url('${esc(k.hero.zdjecie)}')"` : ""}>
      <div class="wrap hero-in">
        <p class="miejsce">${esc(k.adres.miasto)}${k.adres.okolica ? ` · ${esc(k.adres.okolica)}` : ""}</p>
        <h1>${esc(k.naglowek || k.nazwa)}</h1>
        <p class="podtytul">${esc(k.podtytul || "")}</p>
        <div class="przyciski">
          <a class="btn" href="tel:${tel(k.telefon)}">${esc(b.etykiety.przycisk)}</a>
          <a class="btn drugi" href="#kontakt">Godziny i dojazd</a>
        </div>
        ${k.atuty?.length ? `<ul class="atuty">${k.atuty.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>` : ""}
      </div>
    </section>
    ${k.oNas ? `<section class="sekcja"><div class="wrap waski"><h2>${esc(k.oNas.tytul || "O nas")}</h2>${k.oNas.akapity.map((p) => `<p>${esc(p)}</p>`).join("")}</div></section>` : ""}
    ${sekcjaUslugi(k, b)}
    ${sekcjaZespol(k, b)}
    ${sekcjaGaleria(k)}
    ${sekcjaOpinie(k)}
    ${sekcjaKontakt(k, b)}
  </main>

  <footer class="stopka">
    <div class="wrap">
      <p>© ${new Date().getFullYear()} ${esc(k.nazwa)}${k.firma ? ` · ${esc(k.firma)}` : ""}</p>
      ${k.stopkaInfo ? `<p>${esc(k.stopkaInfo)}</p>` : ""}
    </div>
  </footer>

  <a class="zadzwon-mobile" href="tel:${tel(k.telefon)}" aria-label="Zadzwoń: ${esc(k.telefon)}">Zadzwoń</a>
</body>
</html>
`;
}

function build(plik) {
  const k = JSON.parse(readFileSync(plik, "utf8"));
  const out = join(ROOT, "dist", k.slug);
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "index.html"), render(k));
  copyFileSync(join(ROOT, "szablon", "style.css"), join(out, "style.css"));
  const zdjecia = join(dirname(plik), k.slug);
  if (existsSync(zdjecia)) cpSync(zdjecia, join(out, "img"), { recursive: true });
  console.log(`✓ ${k.nazwa} → dist/${k.slug}/index.html`);
}

const arg = process.argv[2];
const pliki = arg ? [resolve(arg)] : readdirSync(join(ROOT, "klienci")).filter((f) => f.endsWith(".json")).map((f) => join(ROOT, "klienci", f));
pliki.forEach(build);
