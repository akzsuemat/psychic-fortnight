// Animowane grafiki do nagłówka, gdy klient nie ma jeszcze własnego zdjęcia ani wideo.
// Kolory biorą się ze zmiennych CSS, więc pasują do palety klienta.

const usmiech = () => `
<svg class="art art-usmiech" viewBox="0 0 600 600" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
  <rect width="600" height="600" fill="var(--akcent-tlo)"/>
  <circle cx="300" cy="230" r="170" fill="var(--powierzchnia)" opacity=".55"/>
  ${[0, 1, 2].map((i) => `<path class="luk" style="--i:${i}" d="M ${90 + i * 46} ${300 + i * 44} Q 300 ${540 + i * 10} ${510 - i * 46} ${300 + i * 44}" fill="none" stroke="var(--akcent)" stroke-width="${12 - i * 3}" stroke-linecap="round" opacity="${1 - i * 0.28}"/>`).join("")}
  <circle class="blysk" cx="438" cy="214" r="16" fill="var(--iskra)"/>
  <circle class="blysk b2" cx="472" cy="176" r="7" fill="var(--iskra)"/>
</svg>`;

const pasma = () => `
<svg class="art art-pasma" viewBox="0 0 600 800" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
  <rect width="600" height="800" fill="var(--akcent-tlo)"/>
  ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path class="pasmo" style="--i:${i}" d="M ${-40 + i * 40} -20 C ${180 + i * 30} ${180 + i * 10}, ${-60 + i * 50} ${420 - i * 8}, ${220 + i * 38} ${820}" fill="none" stroke="${i % 3 === 0 ? "var(--iskra)" : "var(--akcent)"}" stroke-width="${i % 3 === 0 ? 3 : 14 - i}" stroke-linecap="round" opacity="${0.35 + (i % 4) * 0.17}"/>`).join("")}
</svg>`;

const zar = () => {
  const iskry = Array.from({ length: 26 }, (_, i) => {
    const x = 60 + ((i * 137) % 480), r = 2 + (i % 4), d = 5 + (i % 6) * 1.3, o = (i * 0.61) % 6;
    return `<circle class="iskra-c" style="--d:${d}s;--o:-${o.toFixed(2)}s" cx="${x}" cy="600" r="${r}" fill="${i % 3 ? "var(--akcent)" : "var(--iskra)"}"/>`;
  }).join("");
  return `
<svg class="art art-zar" viewBox="0 0 600 600" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="zar-g" cx="50%" cy="100%" r="75%">
      <stop offset="0" stop-color="var(--iskra)" stop-opacity=".95"/>
      <stop offset=".35" stop-color="var(--akcent)" stop-opacity=".55"/>
      <stop offset="1" stop-color="var(--tlo)" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="600" fill="var(--akcent-tlo)"/>
  <rect class="poswiata" width="600" height="600" fill="url(#zar-g)"/>
  ${iskry}
</svg>`;
};

export const grafiki = { usmiech, pasma, zar };
