// Satu set gambar untuk rak, camilan, lemari, dan mesin arcade.
const drawings = {
  coffee: `<path fill="#e7ac73" d="M21 24h31l-4 34q-11 5-23 0Z"/>
    <path fill="#945638" d="M22 26h29l-1 14q-7 3-12-2t-14 1Z"/>
    <path d="m37 24 7-18h9" fill="none" stroke-width="5"/>
    <path d="m37 24 7-18h9" fill="none" stroke="#83ac94" stroke-width="2.5"/>
    <rect x="18" y="19" width="37" height="7" rx="3" fill="#fff6df"/>
    <path d="m28 31 1 5m1 8 1 10" stroke="#ffedd9"/>
    <circle cx="39" cy="43" r="8" fill="#74977c"/><path stroke="#ffedc8" d="M36 46q0-5 6-6-1 6-6 6" fill="#ffedc8"/>`,
  chicken: `<path d="M35 48 24 56c0 9-12 9-12 1-8 0-6-13 2-11l12-11" fill="#fff9e4"/>
    <path d="M21 44q-7-15 7-22 2-10 12-9 11-8 18 3 12 2 9 17 0 9-9 11-4 9-14 6-11 7-18 1Z" fill="#efac42"/>
    <path fill="#d88032" stroke="none" d="M22 42q14 6 20 2 17-2 23-16 3 11-8 14-4 8-14 6-13 8-21-6"/>
    <g stroke="#a85b25" fill="none"><path d="m31 33 3-3 4 2m9-9 4-2 3 3m-9 13 3 1 3-3"/></g>
    <path d="m29 24 5-5m6 0 5-3" stroke="#ffdc85" stroke-width="3"/>`,
  boba: `<path fill="#d28b76" d="M18 25h36l-5 32q-13 7-26 0Z"/>
    <path d="M20 30a16 15 0 0 1 32 0Z" fill="#ffefd7"/>
    <path d="M36 26 41 5h5l-5 22Z" fill="#89ac89"/>
    <rect x="16" y="25" width="40" height="6" rx="3" fill="#fff2d8"/>
    <path d="M26 36 27 43" stroke="#fbe7c2" stroke-width="3"/>
    <g fill="#684435" stroke="none"><circle cx="28" cy="52" r="3.5"/><circle cx="36" cy="55" r="3.5"/><circle cx="34" cy="47" r="3.5"/><circle cx="43" cy="51" r="3.5"/><circle cx="46" cy="43" r="3.5"/></g>`,
  cake: `<path d="M10 29h50v24q-22 13-50-1Z" fill="#f7cb86"/>
    <path d="M10 39q28 13 50 0v7Q38 58 10 45Z" fill="#fff2da"/>
    <path d="m10 28 38-14q11 5 12 15v6q-5 7-9 1c-4 1-1 11-9 10-4 0-2-6-7-5q-13-1-25-7Z" fill="#fff6e5"/>
    <path d="M31 19c6-14 24-8 16 6l-6 6q-13-4-10-12Z" fill="#e36951"/>
    <path d="m36 15-4-4 6-1 3-4 1 5 6 1-6 4Z" fill="#77a476"/>
    <path d="M35 21h1m6 2h1" stroke="#ffd498"/>`,
  car: `<path d="M7 44q0-10 7-11l8-2 6-10q14-5 23 0l9 13q6 2 6 10v5H7Z" fill="#fff"/>
     <path d="M28 32 33 24h6v8Zm15 0v-8h6l6 8Z" fill="#a8c9cc"/>
     <path d="M16 40H9" stroke="#df9e45" stroke-width="4"/>
     <path d="M63 41h-4" stroke="#d9674a" stroke-width="4"/>
     <g fill="#604739"><circle cx="21" cy="49" r="7"/><circle cx="53" cy="49" r="7"/></g>
     <path d="M21 49h.1M53 49h.1" stroke-width="5" stroke="#ece0ce"/>`,
  camera: `<path fill="#92b39e" d="M7 27q0-5 5-5h11l5-7h17l6 7h9q5 0 5 5v22q0 6-6 6H13q-6 0-6-6Z"/>
     <path d="M9 30h54v16H9Z" fill="#57736a"/><circle cx="36" cy="37" r="15" fill="#ffedcc"/>
     <circle cx="36" cy="37" r="9" fill="#415266"/><circle cx="33" cy="34" r="2.5" stroke="none" fill="#fff"/>
     <path d="M54 26h5" stroke-width="3" stroke="#fff2da"/>`,
  trophy: `<path d="M19 18H9q0 17 15 17m29-17h10q0 17-15 17" stroke-width="4" stroke="#ac7134" fill="none"/>
     <path d="M19 12h34q0 24-14 29v9l8 4H25l8-4v-9Q19 36 19 12Z" fill="#efb34f"/>
     <path fill="#fff1b5" stroke-width="1.3" d="m36 16 3 6 6 1-5 6 2 6-6-3-6 3 2-6-5-6 6-1Z"/>
     <rect x="20" y="53" rx="3" width="32" height="8" fill="#aa6d46"/>`,
  hat: `<path d="M14 48Q14 18 36 18t22 30Z" fill="#7b9d83"/><circle cx="36" cy="13" r="7" fill="#ffeed1"/>
     <path stroke="#4b7467" d="M33 21q-8 8-8 24m15-24q8 8 8 24m-12-20v20" fill="none"/>
     <rect x="11" y="43" width="50" height="13" rx="5" fill="#aad1ac"/>`,
  bow: `<path d="M32 30Q6 8 9 36t24 6m6-12q26-22 23 6T39 42" fill="#ec8a77"/>
     <path d="M21 35l12 2m6 0 12-2"/><rect x="29" y="29" width="14" height="15" rx="5" fill="#f7b89c"/>`,
  glasses: `<g stroke-width="3.5" fill="#fffaf3"><circle cx="19" cy="37" r="13"/><circle cx="53" cy="37" r="13"/><path d="M32 36q4-5 8 0" fill="none"/></g>
     <path stroke="#90a49d" stroke-width="3" d="m13 37 4-5m30 5 4-5"/>`,
  heart: `<path fill="#eb806b" d="M36 59C27 51 5 38 6 23S25 4 36 18C49 1 68 11 66 26Q64 39 36 59Z"/>
    <path fill="#cf543c" stroke="none" d="M16 40Q38 52 64 23Q64 34 36 57Z"/>
    <path stroke="#fff5d6" stroke-width="5" d="M15 24q0-6 7-7m6 1h.1"/>`,
  scooter: `<g fill="#644332"><circle cx="17" cy="51" r="10"/><circle cx="56" cy="51" r="10"/></g>
    <path stroke="#fff6dc" stroke-width="9" d="M17 51h.1M56 51h.1"/>
    <path fill="#d46d53" d="M6 45q-1-10 8-15h14l5 11 8 1 4-6-3-18h8l9 25-7 1-3 7H29l-7-6Z"/>
    <path fill="#f7a986" d="M4 47q0-14 14-14t13 14Zm39-2q6-14 17-8 6 2 7 8Z"/>
    <path stroke-width="3.5" d="M45 19h-8m8-1-8-9"/>
    <path fill="#d6dfc8" d="M32 7q1-5 6-3l4 4-4 5q-8-1-6-6Z"/>
    <path fill="#ffefa3" d="M45 15 56 12v12l-11-3Z"/>
    <rect fill="#8c5a3c" x="10" y="23" width="22" height="7" rx="3"/>
    <path stroke="#fff1cb" stroke-width="3" d="M12 39h8m13 6h8"/>`,
  mail: `<rect fill="#ffe4b7" x="6" y="13" width="60" height="43" rx="6"/>
    <path fill="#ffd394" d="M9 53 35 34 63 53Z"/>
    <path fill="#fff6dc" d="M7 15Q8 12 13 12H59Q64 12 65 15L36 39Z"/>
    <path fill="#d96b52" d="M36 46C32 42 24 39 25 33s8-7 11-2c4-5 11-4 11 2s-7 10-11 13Z"/>
    <path stroke="#fff4e5" d="M29 34l2-2"/>`,
  bitter: `<path fill="#7b9b4c" d="M14 58Q6 54 10 46Q4 37 15 32Q11 21 24 21Q24 11 33 14Q42 3 50 13Q61 11 60 22Q68 32 56 37Q56 47 46 47Q42 57 32 54Q24 65 14 58Z"/>
    <path fill="none" stroke="#467043" stroke-width="4" d="M13 48q9-22 32-32M24 53q20-22 31-23"/>
    <path stroke="#c1d775" stroke-width="4" d="M18 47l5-8m5-7 7-6m6-4 6-3M30 50l5-7m6-5 6-5"/>
    <path fill="none" stroke="#53783f" stroke-width="5" d="M55 16Q56 3 65 6"/>
    <path stroke-width="3" d="M23 29l7 5m4 5 6 8M22 46q0-7 5-5"/>`,
  alarm: `<path stroke-width="6" d="M21 51 16 60m35-9 5 9M36 16V8M30 8h12"/>
    <path fill="#d96b52" d="M6 26Q2 9 21 7L26 13ZM67 26Q71 9 52 7L46 13Z"/>
    <circle cx="36" cy="36" r="24" fill="#e6825d"/>
    <circle cx="36" cy="36" r="19" fill="#fff0cd"/>
    <path stroke-width="2.7" d="M36 21v2m0 26v2M21 36h2m26 0h2M36 27v10l8 4"/>
    <circle cx="36" cy="36" r="2.5" fill="#cc543e"/>
    <path stroke-width="2.6" stroke="#ba5634" d="M7 8 4 6m60 2 4-4"/>`,
};

function draw(id, attributes) {
  if (!Object.hasOwn(drawings, id)) return "";
  return `<svg aria-hidden="true" ${attributes} viewBox="0 0 72 68" fill="none" stroke="#644332" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.2">
    <ellipse cx="36" cy="59" rx="24" ry="4" fill="#7f4d2d" opacity=".13" stroke="none"/>${drawings[id]}</svg>`;
}

export function doodle(id) {
  return draw(id, 'class="doodle"');
}

export function gameIcon(id, size = 60) {
  const length = Number(size) || 60;
  return draw(id, `class="game-icon" width="${length}" height="${length}"`);
}
