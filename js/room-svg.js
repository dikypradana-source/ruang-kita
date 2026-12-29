import { CATALOG } from "../data/catalog.js";
import { itemDrawing } from "./item-art.js";

// Panggung tetap 440 x 478. Semua posisi sentuh memakai koordinat yang sama.
const symbols = {
  shop: '<path d="M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Zm6 0 1-6m5 6-1-6M4 13v7h16v-7M10 20v-4h4v4"/>',
  journal: '<rect x="5" y="4" width="16" height="17" rx="3"/><path d="M3 8h4m-4 5h4m-4 4h4M10 2v4m6-4v4m-5 7 2 2 4-5"/>',
  redeem: '<path d="M4 10v10h16V10M12 7v13M3 7h18v4H3zM12 7C1 7 8-4 12 7Zm0 0c11 0 4-11 0 0Z"/>',
  ticket: '<path d="M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6zM15 5v1m0 3v1m0 3v1m0 3v2m-5-9v4m-2-2h4"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7 10V8a5 5 0 1 1 10 0v2m-5 5v2"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
  star: '<path d="M12 2.7c1.5 0 2.5 5.3 3.6 5.7s6.3-.2 6.3 1.3c0 1.4-4.1 4.1-4.2 5.2s1.6 6.1.2 6.4c-1.5.4-4.6-2.7-5.9-2.7s-4.4 3.1-5.9 2.7c-1.4-.3.3-5.3.2-6.4S2.1 11.1 2.1 9.7c0-1.5 5.2-.9 6.3-1.3S10.5 2.7 12 2.7Z"/>',
  coin: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6.8" stroke-width="1.3"/><path d="M12 9v6" stroke-width="2.8"/>',
  heart: '<path d="M12 21S2 15.5 2 9a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6.5-10 12-10 12Z"/>',
  energi: '<path d="M13 2 4 13q-.6 1.2 1 1.2h5L9 21q0 1 1 .5L21 10q.6-1.1-1-1.2h-6l.7-6Q14.7 1 13 2Z"/>',
  mood: '<circle cx="12" cy="12" r="9.8"/><path d="M9 10v1m6-1v1m-6.5 3q3.5 4.5 7 0" fill="none"/>',
  lapar: '<path d="M9 17c-3-2-2-6 .6-10.5C15-3 27 8 19 14c-4 3.2-7 5-10 3Z"/><path fill="#fff6de" d="M7.5 15.5 5 17c-3-1.4-4.3 3-.8 3 .4 3.6 5 2.3 3.4-.5l2-2.2Z"/><path d="M13 7q1-1.5 3-1" stroke="#ffe6b8"/>',
  paw: '<path d="M12 10c3.8 0 10.9 10.2 4.7 10.4-2 0-2.5-1-4.7-1s-2.7 1-4.7 1C1 20.2 8.2 10 12 10Z"/><ellipse cx="4" cy="10" rx="1.9" ry="2.6" transform="rotate(-18 4 10)"/><ellipse cx="9" cy="5.6" rx="2" ry="2.8"/><ellipse cx="15" cy="5.6" rx="2" ry="2.8"/><ellipse cx="20" cy="10" rx="1.9" ry="2.6" transform="rotate(18 20 10)"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m4 13 5 5L20 6"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  play: '<path d="m7 4 13 8-13 8z"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  sun: '<circle cx="12" cy="12" r="5.4"/><path d="M12 1v2M1 12h2m9 9v2m9-11h2M4 4l1.6 1.6M20 4l-1.6 1.6M4 20l1.6-1.6M20 20l-1.6-1.6"/>',
  sunset: '<path d="M2 16h20M6 20h12m-1-4a5 5 0 1 0-10 0m5-12v2M4 7l2 2m14-2-2 2M1 13h2m18 0h2"/>',
  moon: '<path d="M18 16q-11-1-7-13A9.2 9.2 0 1 0 21 15q-1 .8-3 1Z"/><path d="M18 4v6m-3-3h6"/>',
  rain: '<path d="M5 15a4.6 4.6 0 0 1 1-9 6.3 6.3 0 0 1 11.6 2A4 4 0 0 1 19 15H5Zm3 3-1 3m6-3-1 3m6-3-1 3"/>',
  window: '<rect x="4" y="3" width="16" height="17" rx="2"/><path d="M12 3v17M4 11h16M2 21h20"/>',
  calendar: '<rect x="3" y="5" rx="3" width="18" height="16"/><path d="M3 10h18M8 3v4m8-4v4m-8 7h1m3 0h1m3 0h1m-9 3h1m3 0h1"/>',
  shelf: '<rect x="3" y="3" rx="2" width="18" height="18"/><circle cx="8" cy="8" r="1.6"/><path d="m3 17 5-4 3 2 5-6 5 6"/>',
  closet: '<rect x="4" y="3" rx="2" width="16" height="17"/><path d="M12 3v17M9 11v2m6-2v2M6 20v2m12-2v2"/>',
  radio: '<rect x="2" y="7" width="20" height="14" rx="3"/><path d="m5 7 13-5M15 12h4m-4 4h2"/><circle cx="8.5" cy="14" r="3.5"/>',
  bed: '<path d="M2 18v-5q0-2 2-2h16q2 0 2 2v5H2Zm2-7V6q0-2 2-2h12q2 0 2 2v5M4 18v2m16-2v2M7 10V8h4v2m2 0V8h4v2"/>',
  food: '<path d="M2 11h20q-1 8-10 8T2 11Zm6 10h8M5 11a7 7 0 0 1 14 0M14 5l5-3m-2 5 5-3"/>',
  mail: '<rect x="2" y="5" width="20" height="15" rx="3"/><path d="m3 7 9 7 9-7M3 18l6-6m6 0 6 6"/>',
  arcade: '<path d="M9 17q-6 7-7 0Q3 3 8 5q4 1 8 0 5-2 6 12-1 7-7 0Z"/><path d="M6 11h4M8 9v4m7-1h.3M18 10h.3"/>',
  more: '<rect x="3" y="3" width="7" height="7" rx="2.4"/><rect x="14" y="3" width="7" height="7" rx="2.4"/><rect x="3" y="14" width="7" height="7" rx="2.4"/><rect x="14" y="14" width="7" height="7" rx="2.4"/>',
  hint: '<path d="M3 7V4h3M18 4h3v3M3 17v3h3m12 0h3v-3"/><path d="M12 6q.5 5.3 6 6-5.5.5-6 6-.5-5.5-6-6 5.5-.7 6-6Z"/>',
};
export function icon(id, size=24) {
  return `<svg class="icon i-${id}" aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9">${symbols[id]}</svg>`;
}

const dockArt = {
  home: `<path fill="#ffe5b4" d="M8 19L22 7l14 12v18q0 3-3 3H11q-3 0-3-3Z"/><path fill="#a1b283" d="M29 13V5h6v13Z"/><path fill="#e78263" d="M3 20 19 5q3-3 6 0l16 15q2 4-3 5L22 11 6 25q-5-1-3-5Z"/><path fill="#dc6b55" d="M22 34C6 26 18 18 22 24 26 18 38 26 22 34Z"/>`,
  food: `<path fill="#be8157" d="M27 19 36 2q2-2 3 1l-8 18m0 0 10-13q3-1 2 2l-9 14"/><path fill="#fffae8" d="M5 22q-1-8 4-8 2-7 8-5 3-5 9-1 5-1 7 5 6 0 6 9Z"/><path fill="#f7b550" stroke-width="1.5" d="M7 18q0-7 8-7 7 0 8 8Z"/><path fill="#e67f66" d="M14 36v4h16v-4M3 19h38q-2 19-19 19T3 19Z"/><path d="M5 23h34" stroke="#ffedc9"/><path stroke="none" fill="#ffefd3" d="M22 34q-10-6-4-7 3-1 4 1 1-2 4-1 6 1-4 7"/>`,
  bed: `<path fill="#efbc70" d="M33 32a16 16 0 1 1-16-26Q12 26 33 32Z"/><path fill="#fff9df" d="M15 39q-7-3-3-9 1-2 6-2 2-7 9-6t8 7q7-1 7 5 0 6-7 6Z"/><path d="M24 11h6l-6 7h6M34 4h6l-6 7h6" fill="none" stroke-width="2.7"/>`,
  arcade: `<path fill="#749682" d="M17 31q-14 17-15-1Q4 5 14 10q7 2 16 0 10-5 12 20 0 17-15 1Z"/><path fill="#a6c7aa" d="M3 25Q5 6 14 10q7 2 16 0 9-4 11 15-1 12-12 2H15Q4 37 3 25Z"/><path d="M8 20h9m-4.5-4.5v9" stroke-width="3.8"/><circle cx="28" cy="22" r="2.7" fill="#ffd475"/><circle cx="35" cy="17" r="2.7" fill="#e97e65"/>`,
  mail: `<path fill="#ffd799" d="M3 17 20 5q2-1 4 0l17 12v19H3Z"/><rect x="8" y="10" width="28" height="23" rx="2" fill="#fff7df"/><path fill="#f3ba80" d="M3 17 22 29 41 17v19q0 3-3 3H6q-3 0-3-3Z"/><path fill="#ffdb9f" d="M4 38 22 24l18 14Z"/><path fill="#e56e56" d="M22 33C6 24 18 17 22 23 26 17 38 24 22 33Z"/>`,
  more: ["#ed997d","#f5cd80","#a3bf96","#eca67b"].map((c,i)=>`<rect x="${4+i%2*20}" y="${4+(i>1?20:0)}" width="15.7" height="15.7" rx="5" fill="${c}"/>`).join(""),
};
export function sticker(id) {
  return `<svg aria-hidden="true" viewBox="0 0 44 44" width="40" height="40" stroke="#653f30" stroke-width="2.15" stroke-linejoin="round" stroke-linecap="round">${dockArt[id]}</svg>`;
}

const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join("");
const group = (x,y,a,content) => `<g transform="translate(${x} ${y}) matrix(1 ${a} 0 1 0 0)">${content}</g>`;
const oval = (x,y,rx,ry,c,other="") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${other}/>`;
const path = (d,c="none",other="") => `<path d="${d}" fill="${c}" ${other}/>`;
const shade = (x,y,w,h) => oval(x,y,w,h,"url(#room-contact)",'stroke="none"');
const gradient = (id,from,to,horizontal=false) => `<linearGradient id="${id}" x2="${horizontal?1:0}" y2="${horizontal?0:1}"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;

// Cahaya utama masuk dari kiri atas. Bahan mengilap memiliki garis pantul kedua.
function material(id, stops, x2=1, y2=1) {
  return `<linearGradient id="${id}" x2="${x2}" y2="${y2}">${stops.map((color,i)=>
    `<stop stop-color="${color}" offset="${i/(stops.length-1)}"/>`).join("")}</linearGradient>`;
}

function definitions() {
  return `<defs>
    ${material("terracotta",["#ffbc88","#d36446","#923a30"])}
    ${material("ochre",["#eeb77e","#c2704c","#aa4b33"])}
    ${material("room-beam",["#fffbe0b5","#fff3bb44","#ffeda900"])}
    ${material("frost",["#cae6ecdd","#93b7c9c9","#cbe9ebdb"])}
    ${gradient("nightLamp","#ffe187","#ffbe5900")}
    ${gradient("floor","#d89256","#ffd198")}
    <radialGradient id="room-contact"><stop stop-color="#38221c" stop-opacity=".58"/><stop offset="1" stop-color="#452017" stop-opacity="0"/></radialGradient>
    <radialGradient id="room-bulb"><stop stop-color="#fff7b4"/><stop offset="1" stop-color="#ffc56c" stop-opacity="0"/></radialGradient>
    <pattern id="weave" width="4" height="4" patternUnits="userSpaceOnUse">
      <path d="M0 1l2 1 2-1M0 3l2-1 2 1" stroke="#55341c" stroke-opacity=".17" stroke-width=".7" fill="none"/>
    </pattern>
    <!-- Sisakan kayu, lipatan tirai dan pot di depan lapisan embun. -->
    <clipPath id="glass">
      <path d="M84 50L112 42V88L73 99Q82 79 84 50ZM121 40L149 33L160 74L121 86Z
        M70 107L112 96V150L84 159V109L80 110V161L63 165L56 140Q60 125 70 107Z
        M121 93L162 82L164 130L157 125L148 120L140 123L132 129L134 144L121 148Z"/>
    </clipPath>
    <mask id="mist" maskUnits="userSpaceOnUse" x="0" y="0" width="440" height="478">
      <rect width="440" height="478" fill="white" stroke="none"/>
      <use href="#fingerprint" fill="none" stroke="black" stroke-width="8"/>
    </mask>
    <clipPath id="pillow-edge"><path d="M40 226Q27 205 47 210L67 204Q82 192 84 214Q99 242 64 245L42 238Z"/></clipPath>
    <clipPath id="clock-edge"><path d="M406 287Q403 269 411 268Q416 259 424 271Q436 277 426 302L407 298Z"/></clipPath>
    <clipPath id="curtain-l"><path d="M35 138L56 142L65 190L45 197L27 198Z"/></clipPath>
    <clipPath id="curtain-r"><path d="M177 106L195 101L201 157L192 161L168 151Z"/></clipPath>
    <clipPath id="exposed-boards">
      <path d="M0 0H440V379H390Q303 357 270 409Q262 429 288 447L282 478H0Z"/>
    </clipPath>
  </defs>`;
}

// Tema hanya mengecat plester dan kayu lantai agar serat, bayangan dan cahaya tetap terbaca.
function paint() {
  return `<g stroke="none">
    <path class="plaster-color" fill="var(--paint)" fill-rule="evenodd"
      d="M0 0H440V42L243 0H204L0 39Z
        M0 54H24Q7 63 0 90ZM0 108L11 106L9 151L23 136L34 78L36 131L27 197L0 214Z
        M201 7L221 0L371 32L365 78L354 96L353 161L342 160L341 134L298 119L283 124L281 146L262 155L261 216L233 207L234 184L242 179V169L219 165L213 149L232 144L226 113L205 116L195 134L194 88L201 40Z
        M233 66L246 63L249 23L288 31L286 57L308 65L314 56L345 51L346 73L364 73L360 99L233 71Z
        M246 88L276 94L275 130L245 122Z"/>
    <path class="boards-color" fill="url(#floor)" fill-rule="evenodd" clip-path="url(#exposed-boards)"
      d="M0 324L55 314L205 239V229Q237 233 237 216L262 222L333 254L332 339L381 355L423 376L440 378V478H74V455L55 449V397L75 387L68 343L43 326L0 339Z
         M69 338A137 74 0 1 0 343 338A137 74 0 1 0 69 338Z"/>
  </g>`;
}

function windowView() {
  return `<g clip-path="url(#glass)" stroke="none">
    <g class="night-sky">
      ${repeat(19,i=>oval(70+i*43%94,42+i*31%118,.65+i%2*.32,.65+i%2*.32,"#fdf3d1",`class="twinkle" style="animation-delay:-${i*.39}s"`))}
    </g>
    <g class="rain-glass" mask="url(#mist)">
      <rect x="47" y="27" width="136" height="146" fill="url(#frost)"/>
      ${repeat(35,i=>group(56+i*71%116,40+i*43%115,0,`
        <path d="M0 0q-3 5 0 5t0-5Z" fill="#61829480"/>
        <ellipse cx=".4" cy="3.6" rx=".6" ry=".9" fill="#ffffffcc"/>`))}
      <g class="drops" stroke="#efffff" stroke-width=".95" opacity=".75">
        ${repeat(65,i=>path(`M${54+i*37%122} ${i*23%171}l-2 ${6+i%4}`))}
      </g>
    </g>
    <g class="rain-glass" fill="none" stroke="#efffff" stroke-width="2.8">
      <path id="fingerprint"/>
    </g>
  </g>
  <g class="curtain" clip-path="url(#curtain-l)"><use href="#room-photo"/></g>
  <g class="curtain" clip-path="url(#curtain-r)"><use href="#room-photo"/></g>`;
}

function wovenRug() {
  return `<g transform="translate(206 338) scale(.88 .94)">
    ${oval(0,0,143,65,"url(#terracotta)",'stroke="#873e2b"')}
    ${oval(0,0,136,61,"none",'stroke="#ffdc9e" stroke-dasharray="5 5"')}
    ${oval(0,0,125,54,"url(#ochre)",'stroke="#ffdeb1" stroke-width="3"')}
    ${oval(0,0,93,33,"url(#terracotta)",'stroke="#ffdeb1" stroke-width="2"')}
    ${repeat(18, n => {
      const a = Math.PI*n/9;
      return `<g transform="translate(${108*Math.cos(a)} ${43*Math.sin(a)}) scale(1 .65) rotate(${n*20})">
        <path d="M0-13 11 0 0 13-11 0Z" fill="#ffe6b2" stroke="#9d4c3b" stroke-width="1.8"/>
        <path d="M0-7 5 0 0 7-5 0Z" fill="#658967" stroke="none"/>
      </g>`;
    })}
    ${oval(0,0,143,65,"url(#weave)",'stroke="none"')}
  </g>`;
}

// Titik sisip menempatkan dekorasi pada lapis yang sesuai perspektif.
const furnishings = {
  stickers: () => group(285,84,.23,`<g transform="scale(.53)">${itemDrawing("stickers")}</g>`),
  rug: wovenRug,
  guitar: () => `${shade(278,246,25,7)}<g transform="translate(245 174) scale(1.23)">${itemDrawing("guitar")}</g>`,
  pillow: () => group(143,175,-.31,`<g transform="scale(.81)">${itemDrawing("pillow")}</g>`),
  cactus: () => `${shade(289,417,14,5)}<g transform="translate(270 385) scale(.54)">${itemDrawing("cactus")}</g>`,
  "corner-lamp": () => `${shade(108,438,25,6)}<g transform="translate(76 387) scale(.89)">${itemDrawing("corner-lamp")}</g>`,
};

export function dressRoom({ wall, furniture = [] }) {
  const art = document.getElementById("art");
  if (!art) return;
  const key = [wall, ...furniture].join("|");
  if (art.dataset.outfit === key) return;
  art.dataset.outfit = key;
  const theme = CATALOG.find(item => item.category === "theme" && item.id === wall);
  art.classList.toggle("painted", !!wall && wall !== "linen");
  art.classList.toggle("refloored", !!theme);
  const [dark, light] = art.querySelectorAll("#floor stop");
  dark.style.stopColor = theme ? `color-mix(in srgb, ${theme.floor} 86%, #643421)` : "";
  light.style.stopColor = theme ? `color-mix(in srgb, ${theme.floor} 78%, #ffefd2)` : "";
  for (const anchor of art.querySelectorAll("[data-position]")) {
    const id = anchor.dataset.position;
    if (!furniture.includes(id)) anchor.replaceChildren();
    else if (!anchor.childElementCount) {
      anchor.innerHTML = `<g data-furniture="${id}">${furnishings[id]()}</g>`;
    }
  }
  art.querySelector("#mushroom-light").style.display = furniture.includes("corner-lamp") ? "" : "none";
}

export function roomSVG(day) {
  return `<svg id="art" viewBox="0 0 440 478" width="440" height="478" preserveAspectRatio="none"
    stroke-linecap="round" stroke-linejoin="round" stroke-width="1.25" stroke="#75432f"
    aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    ${definitions()}
    <g id="room-back">
      <g id="room-photo">
        <image class="hd-day" href="./assets/rooms/room.png" width="440" height="478" preserveAspectRatio="none"/>
        <image class="hd-night" href="./assets/rooms/room-night.png" width="440" height="478" preserveAspectRatio="none"/>
      </g>
      ${paint()}
      <g id="f-window">${windowView()}</g>
      <g data-position="stickers"></g>
      <text id="calendar-day" transform="translate(260 114) skewY(11)" text-anchor="middle"
        font-family="Fredoka,system-ui,sans-serif" font-size="15" font-weight="600" stroke="none" fill="#562c1d">${day}</text>
    </g>
    <g id="room-middle">
      <g data-position="rug"></g>
      <g data-position="guitar"></g>
      <g data-position="pillow"></g>
      <g id="si-bantal" clip-path="url(#pillow-edge)"><use href="#room-photo"/></g>
      <g class="beams" fill="url(#room-beam)" stroke="none" opacity=".38">
        <path d="M71 123L90 110L303 347L256 364ZM99 107L106 102L338 325L317 338ZM123 101L151 90L400 302L354 321Z"/>
      </g>
      <g class="long-shadows" fill="#79382028" stroke="none">
        <path d="M63 310L88 298L301 384L262 401ZM202 238L217 230L363 308L353 314Z"/>
      </g>
    </g>
    <g id="room-front">
      <g id="hakim-alarm" clip-path="url(#clock-edge)"><use href="#room-photo"/></g>
      <g data-position="cactus"></g>
      <g data-position="corner-lamp"></g>
      <g fill="none" stroke="#fff9ec" stroke-width="1.6" opacity=".58">
        <path class="steam" d="M367 376q-4-6 0-11t1-10"/>
        <path class="steam" d="M373 375q4-6 0-9t1-13"/>
      </g>
    </g>
    <g class="dust" stroke="none">
      ${repeat(22,i=>oval(92+i*29%189,133+i*53%147,.58+i%3*.26,.58+i%3*.26,"#fffdeaaf"))}
    </g>
    <g class="lamp-glow" stroke="none">
      <g id="mushroom-light" style="display:none">
        ${oval(108,416,57,47,"url(#room-bulb)",'opacity=".43"')}
        ${path("M89 416H127L143 441Q108 455 73 441Z","url(#nightLamp)",'opacity=".52"')}
      </g>
      ${oval(216,130,68,62,"url(#room-bulb)",'id="lamp-halo" opacity=".32"')}
      ${path("M199 143H233L262 189Q213 202 171 189Z","url(#nightLamp)",'opacity=".21"')}
    </g>
  </svg>`;
}

// Ubah koordinat jari ke bidang kaca miring. Ketukan biasa tetap membuka panel.
export function bindWindowGlass(button, getPhase) {
  const trail = document.getElementById("fingerprint");
  let stroke = null;
  let moved = false;
  let clearMist;
  const local = event => new DOMPoint(event.clientX, event.clientY)
    .matrixTransform(trail.getScreenCTM().inverse());
  button.addEventListener("pointerdown", event => {
    moved = false;
    if (getPhase() !== "rain" || !event.isPrimary || event.button !== 0) return;
    const { x, y } = local(event);
    stroke = { id: event.pointerId, x, y };
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener("pointermove", event => {
    if (!stroke || event.pointerId !== stroke.id) return;
    const { x, y } = local(event);
    if (!moved && Math.hypot(x - stroke.x, y - stroke.y) < 4) return;
    let d = trail.getAttribute("d") || "";
    if (!moved) d += `M${stroke.x} ${stroke.y}`;
    moved = true;
    button.classList.add("writing");
    trail.setAttribute("d", d + `L${Math.round(x)} ${Math.round(y)}`);
    clearTimeout(clearMist);
    clearMist = setTimeout(() => {
      trail.removeAttribute("d");
      button.classList.remove("writing");
    }, 7000);
  });
  button.addEventListener("lostpointercapture", () => { stroke = null; });
  button.addEventListener("click", event => {
    if (moved && event.detail) event.stopPropagation();
    moved = false;
  });
}
