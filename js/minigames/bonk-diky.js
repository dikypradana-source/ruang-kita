import { CONFIG } from "../config.js";
import { reward } from "../state.js";
import { sound } from "../audio.js";

const DURATION = 30_000;
export const avatar = `<svg viewBox="0 0 100 94" aria-hidden="true" width="100" height="94"
    stroke="#53342b" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.8">
  <path fill="#7fa28c" d="M18 92Q20 69 48 70Q79 69 83 92Z"/>
  <path fill="#fae5bc" d="M34 75Q49 91 66 75L63 82Q47 95 35 82Z"/>
  <path fill="#f6b084" d="M17 48C0 39 2 67 19 65M82 47C97 40 98 65 81 65"/>
  <path fill="#ffd0a6" d="M16 40Q14 17 47 16Q84 13 83 42L82 60Q79 80 50 80Q15 80 16 55Z"/>
  <path fill="#604034" d="M13 46Q3 31 17 23L10 17Q23 19 31 10Q44-1 62 10L71 5L71 12Q94 15 89 44L83 53Q78 47 76 35Q68 39 54 27Q51 34 43 36L41 29Q33 38 22 38L16 53Z"/>
  <path fill="none" stroke="#936449" stroke-width="3.5" d="M24 28l12-10M41 21l5-5M66 20l8 6"/>
  <path fill="none" d="M23 46q8 1 13-5M62 41q5 6 13 5M24 52q6 4 13 0M61 52q7 4 13 0M41 69q8-7 16 0"/>
  <path fill="#e49971" stroke="none" d="M46 55q3 4-2 6h8Z"/>
  <g fill="#ec9379" stroke="none"><ellipse cx="28" cy="61" rx="8" ry="4"/><ellipse cx="70" cy="61" rx="8" ry="4"/></g>
  <path fill="#c3dfd7" stroke="#396155" stroke-width="2" d="M89 20Q78 33 86 36Q99 40 89 20Z"/>
</svg>`;

function installStyles() {
  if (document.getElementById("bonk-style")) return;
  const css = document.createElement("style");
  css.id = "bonk-style";
  css.textContent = `
    .bonk { display: grid; justify-items: center; text-align: center; gap: 12px; width: 100%; }
    .bonk :is(p,h3) { margin: 0; }
    .bonk p { max-width: 34ch; line-height: 1.6; font-size: .9rem; }
    .bonk .bonk-mark { background: #f3d29e; border: 2px solid #885336; border-radius: 50%; width: 98px; height: 98px; padding-top: 6px; overflow: hidden; }
    .bonk .bonk-mark :is(img,svg), .bonk .bonk-face :is(img,svg) { width: 100%; height: 100%; object-fit: cover; display: block; }
    .bonk .bonk-score { width: 100%; display: flex; align-items: start; justify-content: space-around; font-size: .8rem; }
    .bonk-score b { display: block; font: 600 1.4rem/1.3 var(--display); font-variant-numeric: tabular-nums; }
    .bonk .bonk-grid { width: min(100%, 330px, 48dvh); min-width: 166px; display: grid; gap: 5px; padding: 8px; border: 2px solid #76472d; border-radius: 20px; background: #d69759; grid-template-columns: repeat(3, 1fr); }
    .bonk .bonk-cell { padding: 0; position: relative; background: #ffd79e; border: 2px solid #996039; border-radius: 15%; min-width: 44px; min-height: 44px; width: 100%; aspect-ratio: 1; touch-action: manipulation; isolation: isolate; }
    .bonk .bonk-cell:hover { background: #ffe9b7; }
    .bonk .bonk-cell:active { transform: scale(.96); }
    .bonk .bonk-cell:focus-visible { outline: 3px solid #30221c; outline-offset: -2px; }
    .bonk-cell::before { content: ""; position: absolute; background: #85492f; border-bottom: 3px solid #ffedc4; width: 86%; height: 30%; top: 61%; left: 7%; border-radius: 50%; }
    .bonk-cell::after { content: attr(data-key); position: absolute; top: 0; left: 6%; color: #56321f; font-weight: 800; font-size: .7rem; }
    .bonk-cell:has(.bonk-face)::after { content: none; }
    .bonk .bonk-face { display: block; position: absolute; inset: 0 6% 12%; border-radius: 50% 50% 36% 36%; overflow: hidden; pointer-events: none; }
    .bonk .bonk-hit::before { background: #4f7358; }
    .bonk .bonk-hit::after { content: attr(data-gain); top: 26%; left: 0; right: 0; color: #56321f; font: 700 1.2rem/1 var(--display); }
    .bonk .bonk-miss { background: #f6ad94; }
    .bonk .bonk-info { font-size: .87rem; font-weight: 700; min-height: 1.5em; }
    .bonk .bonk-result { font: 600 1.45rem/1.35 var(--display); }
    @media (prefers-reduced-motion:no-preference) {
      .bonk-face { animation: bonk-appear .13s ease-out; }
      @keyframes bonk-appear { from { transform: translateY(20%) scaleY(.6); } }
    }
  `;
  document.head.append(css);
}

function createFace() {
  const face = document.createElement("span");
  face.className = "bonk-mark";
  face.setAttribute("aria-hidden", "true");
  face.innerHTML = avatar;
  if (CONFIG.fotoBonk) {
    const image = new Image(100, 94);
    image.alt = "";
    image.onload = () => face.replaceChildren(image);
    image.src = CONFIG.fotoBonk;
  }
  return face;
}

export function startBonk(container, onBack) {
  installStyles();
  const board = document.createElement("section");
  board.className = "bonk";
  board.setAttribute("aria-label", "Bonk Diky");
  const face = createFace();
  const targetName = CONFIG.namaCowok;
  let timer;
  let round;
  let disposed = false;

  function stop() {
    clearInterval(timer);
    round?.abort();
  }
  function cleanup() {
    stop();
    disposed = true;
    board.remove();
  }
  function back() {
    cleanup();
    onBack();
  }
  function showMenu(result) {
    const finished = result !== undefined;
    board.innerHTML = `
      <h3 class="bonk-result">${finished ? "Waktu habis!" : "Bonk Diky"}</h3>
      ${finished ? `<strong class="bonk-result">+${result.score} Koin Emas</strong>
        <p>${result.hits} kali kena · Kombo terbaik ${result.best}×</p>` :
        `<p>Ketuk wajah <span></span> atau tekan angka 1 sampai 9 sebelum ia menghilang.</p>
          <p>Lima kali kena berturut-turut untuk <strong>Koin 2×</strong>. Salah atau terlewat, kombo kembali ke nol.</p>`}
      <button class="primary" type="button">${finished ? "Main lagi" : "Mulai 30 detik"}</button>
      <button class="secondary" type="button">Kembali ke arcade</button>`;
    if (!finished) board.querySelector("p span").textContent = targetName;
    face.className = "bonk-mark";
    board.prepend(face);
    const start = board.querySelector(".primary");
    start.onclick = play;
    board.querySelector(".secondary").onclick = back;
    start.focus({ preventScroll: true });
  }

  function play() {
    if (disposed) return;
    stop();
    round = new AbortController();
    const { signal } = round;
    let hits = 0, combo = 0, best = 0, score = 0, target = -1;
    let changeAt = 0;
    board.innerHTML = `
      <div class="bonk-score">
        <div>Sisa<b data-time>30 dtk</b></div>
        <div>Skor<b data-score>0</b></div>
        <div>Kombo<b data-combo>0×</b></div>
      </div>
      <div class="bonk-grid"></div>
      <p role="status" class="bonk-info">5 kombo untuk Koin 2×</p>`;
    const timeLabel = board.querySelector("[data-time]");
    const scoreLabel = board.querySelector("[data-score]");
    const comboLabel = board.querySelector("[data-combo]");
    const info = board.querySelector(".bonk-info");
    const grid = board.querySelector(".bonk-grid");
    const cells = Array.from({ length: 9 }, (_, index) => {
      const cell = document.createElement("button");
      cell.className = "bonk-cell";
      cell.type = "button";
      cell.dataset.key = index + 1;
      cell.setAttribute("aria-keyshortcuts", String(index + 1));
      cell.setAttribute("aria-label", "Lubang " + (index + 1));
      cell.onclick = () => hit(index);
      grid.append(cell);
      return cell;
    });
    const end = Date.now() + DURATION;
    face.className = "bonk-face";

    function next(now) {
      if (target !== -1) cells[target].setAttribute("aria-label", "Lubang " + (target + 1));
      const random = Math.floor(Math.random() * (target === -1 ? 9 : 8));
      target = target >= 0 && random >= target ? random + 1 : random;
      const cell = cells[target];
      cell.classList.remove("bonk-hit", "bonk-miss");
      cell.setAttribute("aria-label", `${targetName} di lubang ${target + 1}`);
      cell.append(face);
      changeAt = now + Math.max(860, 1450 - hits * 20);
    }
    function paint() {
      scoreLabel.textContent = score;
      comboLabel.textContent = combo + "×";
      info.textContent = combo >= 5 ? "Koin 2× aktif!" : `${5 - combo} lagi untuk Koin 2×`;
    }
    function finish() {
      stop();
      reward({ coins: score, xp: Math.min(30, hits), stats: { mood: Math.min(20, hits) }, event: "bonk", amount: hits });
      sound(score ? "coin" : "chime");
      showMenu({ hits, best, score });
    }
    function tick() {
      if (signal.aborted) return;
      const now = Date.now();
      if (now >= end) return finish();
      const remaining = Math.ceil((end - now) / 1000) + " dtk";
      if (timeLabel.textContent !== remaining) timeLabel.textContent = remaining;
      if (now >= changeAt) {
        combo = 0;
        paint();
        next(now);
      }
    }
    function hit(index) {
      if (signal.aborted) return;
      const now = Date.now();
      if (now >= end) return finish();
      if (now >= changeAt) return tick();
      const cell = cells[index];
      const ok = index === target;
      if (ok) {
        hits++;
        combo++;
        best = Math.max(best, combo);
        const gain = combo >= 5 ? 2 : 1;
        score += gain;
        cell.dataset.gain = "+" + gain;
        navigator.vibrate?.(25);
        sound(gain === 2 ? "coin" : "boing");
        next(now);
      } else {
        combo = 0;
        sound("pop");
      }
      const effect = ok ? "bonk-hit" : "bonk-miss";
      cell.classList.add(effect);
      setTimeout(() => cell.classList.remove(effect), 200);
      paint();
    }
    board.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      if (/^[1-9]$/.test(event.key)) {
        event.preventDefault();
        const index = Number(event.key) - 1;
        cells[index].focus({ preventScroll: true });
        hit(index);
      }
    }, { signal });
    sound("pop");
    next(Date.now());
    cells[0].focus({ preventScroll: true });
    grid.scrollIntoView({ block: "nearest" });
    timer = setInterval(tick, 80);
  }

  container.replaceChildren(board);
  showMenu();
  return cleanup;
}
