// Ruang gambar 72 × 68 dipakai bersama etalase, hadiah, pakaian, dan diorama.
// Tiap gambar mandiri agar beberapa pratinjau dapat muncul tanpa ID SVG ganda.
const petals = Array.from({ length: 8 }, (_, n) =>
  `<ellipse cx="0" cy="-13" rx="6.5" ry="11" transform="rotate(${n * 45})"/>`).join("");
const cherries = `
  <path d="M18 39Q23 23 36 14Q51 23 54 39" fill="none" stroke="#536242" stroke-width="4"/>
  <path d="M36 14Q21-2 10 19Q26 26 36 14Z" fill="#90bc73"/>
  <path d="M36 14Q50-1 58 14Q50 22 36 14Z" fill="#698e5e"/>
  <circle cx="21" cy="43" r="14" fill="#d96254"/>
  <circle cx="51" cy="46" r="14" fill="#ef836c"/>
  <path d="M12 42q0-5 6-6m24 9q0-5 6-6" stroke="#ffe5b8" stroke-width="4" fill="none"/>`;
const heartLens = `
  <path d="M18 49C10 43 2 36 3 27S13 16 18 23C23 16 34 17 33 28S24 43 18 49Z"
    fill="#ffa892" fill-opacity=".18" stroke="#76362b" stroke-width="5"/>
  <path d="M18 49C10 43 2 36 3 27S13 16 18 23C23 16 34 17 33 28S24 43 18 49Z"
    fill="none" stroke="#f38877" stroke-width="2.65"/>
  <path d="M8 29q-1-4 4-5" stroke="#fff5e0" fill="none" stroke-width="2.5"/>`;
const shadeLens = `
  <path d="M4 21q12-4 28 0Q34 47 20 47Q4 47 4 21Z" fill="#f5bb66"/>
  <path d="M8 24q12-2 20 0Q30 43 20 43Q8 43 8 24Z" fill="#335859" stroke-width="1.5"/>
  <path d="M12 29l5-5m-3 11 11-11" stroke="#bcdbbc" stroke-width="2.2"/>`;

const art = {
  onigiri: `
    <path d="M7 48C7 37 22 11 31 9Q36 6 42 10Q54 18 64 43Q69 58 51 59H20Q6 59 7 48Z" fill="#ffdfad"/>
    <path d="M10 46Q13 32 27 16Q35 5 44 16Q53 25 59 41Q63 52 54 53H18Q9 52 10 46Z" fill="#fff9e9" stroke="none"/>
    <path d="M25 59V38Q36 35 47 38V59Z" fill="#446452"/>
    <path d="M30 42v9m4-7v4m9-6v14" stroke="#9ab393"/>
    <path d="M20 32l3-3m12-11-1 4m-8 0 3 2m17 3 2 3m-31 9-1 4m37-4 2 3" stroke="#d7ab76"/>
    <circle cx="37" cy="28" r="6" fill="#e77b68" stroke="#ad5946"/>
    <path d="M35 26h1" stroke="#fff0c3"/>`,
  pudding: `
    <ellipse cx="36" cy="51" rx="30" ry="10" fill="#9abb9c"/>
    <ellipse cx="36" cy="49" rx="29" ry="9" fill="#ffedcb"/>
    <path d="M14 47L20 24Q35 16 52 24L58 47C58 57 14 57 14 47Z" fill="#f7be5f"/>
    <path d="M23 31l-2 12c0 7 28 8 29 1l-3-15Z" fill="#ffdf82" stroke="none"/>
    <path d="M19 28Q19 18 35 18T53 27Q52 35 46 30l-1 5q-5 7-7 0l-1-4Q19 32 19 28Z" fill="#b16436"/>
    <path d="M26 24q3-2 8-2m-11 13-1 6" stroke="#fff7c5" fill="none" stroke-width="3"/>
    <path d="M38 14q1-9 7-10" fill="none" stroke="#627647"/>
    <circle cx="37" cy="16" r="7" fill="#d75440"/><circle cx="35" cy="14" r="1.8" fill="#fff3d6" stroke="none"/>`,
  melon: `
    <path d="M30 47h12v10l9 3q-15 5-30 0l9-3Z" fill="#ffe8ad"/>
    <path d="M14 20h44Q57 52 36 52T14 20Z" fill="#cce9da"/>
    <path d="M18 26h36Q52 48 36 48T18 26Z" fill="#a7c963" stroke="#679456"/>
    <path d="M43 24l9-19h9" fill="none" stroke-width="4"/>
    <path d="M43 24l9-19h9" fill="none" stroke="#ef8870" stroke-width="2"/>
    <path d="M15 22Q15 17 21 17C22 2 48 1 48 19Q57 16 58 24Q50 30 42 25Q38 30 32 26Q18 30 15 22Z" fill="#fff0c3"/>
    <circle cx="24" cy="13" r="6" fill="#e86f56"/>
    <path d="M41 31h.2M35 40h.2M45 36h.2M24 32l3 6" stroke="#fffadb" stroke-width="3"/>`,
  matcha: `
    <ellipse cx="36" cy="56" rx="30" ry="7" fill="#ffeece"/>
    <path d="M49 29q17-6 16 5t-17 12" fill="none" stroke-width="8"/>
    <path d="M49 29q17-6 16 5t-17 12" fill="none" stroke="#f8d895" stroke-width="4"/>
    <path d="M8 23h47Q55 57 32 57T8 23Z" fill="#e28f62"/>
    <path d="M12 30q0 23 22 22 17-2 17-21" fill="#f8c78c" stroke="none"/>
    <ellipse cx="31.5" cy="23" rx="23.5" ry="9" fill="#fff4ce"/>
    <ellipse cx="31.5" cy="24" rx="20" ry="6.6" fill="#87aa6c" stroke="none"/>
    <path d="M32 29Q13 22 24 21Q29 20 32 23Q37 19 42 22Q46 25 32 29Z" fill="#fff8d5" stroke="none"/>
    <path d="M25 11q4-2 1-7m11 6q-4-3-1-7" stroke="#a67254" fill="none"/>
    <path d="M18 36q0 4 5 7" stroke="#fff6ca" stroke-width="3" fill="none"/>`,
  toast: `
    <path d="M13 31Q1 19 15 11Q39 1 58 13Q69 20 58 31V53Q59 60 51 60H19Q11 60 13 53Z" fill="#c5763f"/>
    <path d="M14 30Q6 20 18 14Q36 7 53 15Q62 20 52 29V53Q36 57 17 53Z" fill="#ffe194"/>
    <path d="M16 24q1-6 11-7M21 32v13" stroke="#fff5c8" fill="none" stroke-width="3"/>
    <path d="M24 30Q24 22 37 22L54 27V42Q53 47 48 44L46 34Q39 31 38 41Q34 46 30 41V35Q20 36 24 30Z" fill="#eda341" stroke="#b76d29"/>
    <path d="M26 26l9-6 11 3v7l-9 5-11-3Z" fill="#ffed96"/>
    <path d="M27 26l10 3 8-5" fill="none" stroke="#d8ab58" stroke-width="1.5"/>`,
  parfait: `
    <path d="M13 22H59Q54 45 41 49V56L52 59Q40 65 20 60L31 56V49Q18 43 13 22Z" fill="#ffefd1"/>
    <path d="M17 30Q25 36 34 30Q46 36 55 30L50 39Q43 43 34 38Q26 42 21 37Z" fill="#ef8c76"/>
    <path d="M12 26Q6 17 19 17Q18 8 31 10Q44 2 46 15Q60 14 61 23Q60 30 49 27Q42 31 32 27Q24 31 12 26Z" fill="#fff9df"/>
    <path d="M38 14Q41 4 54 9Q63 15 45 25Q36 22 38 14Z" fill="#e46052"/>
    <path d="M48 10l-2-6 6 2 6-1-4 5Z" fill="#84a165"/>
    <path d="M44 15h.1m5 2h.1M24 14l7 2m-14 5h4" stroke="#ffc57a"/>
    <path d="M26 24Q22 18 29 17Q35 18 36 24Z" fill="#ad573e"/>`,
  "corner-lamp": `
    <ellipse cx="36" cy="56" rx="19" ry="5" fill="#b78450"/>
    <path d="M32 28H40L46 55Q38 59 26 55Z" fill="#ffe292"/>
    <path d="M23 33v10" fill="none"/><circle cx="23" cy="44" r="2.5" fill="#eeb844"/>
    <path d="M10 31C8 1 63-2 62 31Q61 40 36 40Q10 40 10 31Z" fill="#d96b52"/>
    <ellipse cx="36" cy="33" rx="25" ry="6" fill="#fff3be"/>
    <g stroke="none" fill="#fff6dc">
      <circle cx="22" cy="21" r="4"/><circle cx="38" cy="14" r="3.5"/><circle cx="51" cy="22" r="3"/>
    </g>
    <path d="M31 50l2-7" stroke="#fff9d6"/>`,
  cactus: `
    <path d="M26 42V36Q9 36 10 22Q10 15 15 15Q20 15 20 23Q20 26 26 26V14Q26 6 35 6Q44 6 44 14V28Q50 28 50 23V19Q50 15 55 15Q60 15 60 22Q61 36 44 36V42Z" fill="#8cb86f"/>
    <path d="M33 13v23m6-21v21M15 20q0 12 10 12M55 23q0 8-10 8" stroke="#527651" stroke-width="1.9" fill="none"/>
    <path d="M27 17l5-5m6 11 6-5m-7 13 4-4M16 23l4-3m33 6 4-3" stroke="#fff4ba" stroke-width="1.9"/>
    <path d="M16 41h38l-5 17q-13 6-28 0Z" fill="#e38a5b"/>
    <rect x="13" y="37" width="44" height="9" rx="3" fill="#ffc889"/>
    <path d="M26 50l5 5 5-5 5 5 4-5" stroke="#ffe6b2" fill="none"/>
    <path d="M40 10Q31 2 43 4Q51 1 49 9Q49 16 40 10Z" fill="#ee8783" stroke-width="1.4"/>`,
  pillow: `
    <path d="M36 59C-18 27 16-1 35 18C57-2 89 29 36 59Z" fill="#bd5c4d"/>
    <path d="M34 54C-14 18 20 0 35 19C56-4 82 24 34 54Z" fill="#f2957d"/>
    <path d="M34 49C-6 19 20 7 35 24C55 3 74 21 34 49Z" stroke="#ffe9bf" stroke-dasharray="3 4" stroke-width="2.3" fill="none"/>
    <path d="M35 39Q20 28 30 28L35 31Q40 24 43 30Q45 34 35 39Z" fill="#fff6cc" stroke="none"/>`,
  rug: `
    <path d="M4 24l33-12 31 25-34 14Z" fill="#d77155"/>
    <path d="M12 25l24-9 24 20-25 10Z" stroke="#ffe3a9" fill="none"/>
    <path d="M24 30l12-9 12 10-13 9Z" fill="#f9c487" stroke="#8c443c"/>
    <path d="M30 30l6-5 5 5-6 5Z" fill="#779774"/>
    <path d="M32 51l2 5m4-6 2 5m4-7 2 5m4-8 2 5m4-8 2 5m4-8 2 5" stroke="#bb7954"/>`,
  stickers: `
    <path d="M32 10A23 23 0 1 0 51 43Q23 43 32 10Z" fill="#ffce65"/>
    <path d="M15 31q0 10 11 16" stroke="#fff1bb" fill="none" stroke-width="3.5"/>
    <path d="M44 4l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Zm12 17 3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z" fill="#ffb171"/>
    <path d="M9 7v9M5 11h8M59 48v10m-5-5h10" stroke="#97764b"/>`,
  guitar: `
    <g transform="rotate(19 36 33)">
      <path d="M36 62C19 62 16 50 24 44C27 42 21 34 26 29Q36 22 46 29C51 34 45 42 48 44C56 50 53 62 36 62Z" fill="#c27b49"/>
      <path d="M36 59C21 59 20 50 27 44Q30 42 27 36Q25 28 36 28Q47 28 45 36Q42 42 45 44C52 51 51 59 36 59Z" fill="#ffd190" stroke-width="1.5"/>
      <rect x="33" y="7" width="6" height="30" rx="1" fill="#905632"/>
      <path d="M29 5h14m-14 5h14" stroke-width="3.8"/>
      <rect x="31" y="2" width="10" height="11" rx="2" fill="#df9955"/>
      <circle cx="36" cy="41" r="6.2" fill="#75432c"/>
      <path d="M30 52h12" stroke-width="4"/>
      <path d="M35 8v44m2-44v44" stroke="#fff5d6" stroke-width=".8"/>
    </g>`,
  beret: `
    <path d="M32 19q0-8 9-10l3 4-7 7Z" fill="#85a45e"/>
    <path d="M12 45Q-1 37 10 25Q21 13 42 17Q66 18 66 35Q66 45 60 45Z" fill="#df6855"/>
    <path d="M10 41Q33 35 62 41L60 49Q25 45 14 50Z" fill="#ba5448"/>
    <path d="M22 23q6-4 14-3" stroke="#ffbe92" stroke-width="3" fill="none"/>
    <path d="M21 30h.5m11 4h.5m10-9h.5m7 7h.5m6-5h.5" stroke-width="3.4" stroke="#fff2ba"/>`,
  frog: `
    <path d="M7 44Q10 17 36 17Q62 17 65 44Z" fill="#8bb970"/>
    <g fill="#bada8c">
      <circle cx="20" cy="20" r="10"/><circle cx="52" cy="20" r="10"/>
      <path d="M5 42Q34 37 67 42V50Q34 46 5 50Z"/>
    </g>
    <circle cx="20" cy="20" r="3" fill="#473329"/><circle cx="52" cy="20" r="3" fill="#473329"/>
    <path d="M27 30q9 10 18 0" fill="none"/>
    <path d="M18 33h5m26 0h5" stroke="#fbaf87" stroke-width="4"/>`,
  daisy: `<g transform="translate(36 33)"><g fill="#fff9e1" stroke-width="2.8">${petals}</g><circle r="10.5" fill="#ffbf4f"/><path d="M-5-3q0-3 5-3" stroke="#fff5bf" fill="none"/></g>`,
  cherries,
  hearts: `<path d="M32 32q4-4 8 0" fill="none" stroke-width="3"/>${heartLens}<g transform="translate(36 0)">${heartLens}</g>`,
  shades: `<path d="M31 25h10M2 22h68" stroke-width="3.4"/>${shadeLens}<g transform="translate(72 0) scale(-1 1)">${shadeLens}</g>`,
};

function themeDrawing({ color, floor }) {
  return `<path d="M6 21L35 9L66 21V44L35 58L6 44Z" fill="${color}"/>
    <path d="M35 10L65 22V44L35 33Z" stroke="none" fill="#54311f" opacity=".13"/>
    <path d="M35 9V33M6 44L35 33L66 44L35 58Z" fill="${floor}"/>
    <path d="M15 41l28 13M24 38l28 12m-18-15 27 12" stroke="#693621" stroke-opacity=".44" stroke-width="1.4"/>
    <path d="M14 23l12-5v10l-12 5Z" fill="#ffefbe"/>
    <path d="M20 21v9M14 28l12-5" stroke-width="1.4"/>`;
}

export function itemDrawing(id) {
  if (!Object.hasOwn(art, id)) return "";
  return `<g class="art-${id}" fill="none" stroke="#70432e" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">${art[id]}</g>`;
}

export function itemArt(item, size = 64) {
  const pic = item.category === "theme" ? themeDrawing(item) : itemDrawing(item.id);
  return `<svg class="item-art" width="${size}" height="${size}" viewBox="0 0 72 68" aria-hidden="true" stroke="#70432e" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="36" cy="60" rx="25" ry="4" fill="#81522f" opacity=".14" stroke="none"/>
    ${pic}
  </svg>`;
}
