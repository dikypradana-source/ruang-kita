import { gameIcon } from "./game-art.js";
import { reward } from "../state.js";
import { sound } from "../audio.js";

const snacks = ["coffee", "chicken", "boba", "cake"];
const hazards = ["bitter", "alarm"];
const duration = 30_000;
const laneCount = 5;
const basket = `<svg viewBox="0 0 78 56" aria-hidden="true" stroke="#603a26" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
  <ellipse fill="#6d422040" stroke="none" cx="39" cy="50" rx="36" ry="5"/>
  <path fill="#edb16e" d="M5 12h68l-9 32q-1 5-7 5H21q-6 0-7-5Z"/>
  <path d="M12 27h54M14 37h50M20 17l5 30m33-30-5 30M32 17l3 30m11-30-3 30" fill="none" stroke="#b67148"/>
  <rect y="6" x="3" width="72" height="12" rx="5" fill="#ffcf85"/>
  <path d="M11 10h56" stroke="#fff6c3" stroke-width="3"/>
  <path fill="#fff5df" d="M24 33l1-12 8 4q6-2 12 0l8-4 1 12q1 9-15 9t-15-9Z"/>
  <path d="M32 32v1m14-1v1m-10 2q1 3 3 0 1 3 3 0" fill="none"/>
</svg>`;
const heart = `<svg viewBox="0 0 22 22" width="21" height="21" aria-hidden="true">
  <path d="M11 19C-7 8 5-2 11 6 17-2 29 8 11 19Z" stroke="#773c2e" stroke-width="1.7"/>
</svg>`;
const awning = `<svg class="catch-awning" viewBox="0 0 300 36" aria-hidden="true">
  ${Array.from({ length: 10 }, (_, i) => `<path transform="translate(${i * 30})"
    fill="${i % 2 ? "#ffeacf" : "#dc8066"}" stroke="#9a5735" stroke-width="1.6"
    d="M0 0H30V17a15 15 0 0 1-30 0Z"/>`).join("")}
  <path d="M0 15H300" stroke="#85533b" stroke-width="2"/>
</svg>`;

export function startCatcher(container, onBack) {
  const game = document.createElement("section");
  game.className = "rk-mini catcher";
  game.setAttribute("aria-label", "Catcher Camilan dan Minuman Favorit");
  let frame, round;
  function stop() {
    cancelAnimationFrame(frame);
    round?.abort();
  }
  function cleanup() {
    stop();
    game.remove();
  }
  function leave() {
    cleanup();
    onBack();
  }
  function menu(result) {
    const completed = result !== undefined;
    game.innerHTML = `
      <h3>${completed ? (result.lives ? "Waktu habis!" : "Nyawa habis!") : "Catcher Camilan & Minuman Favorit"}</h3>
      <div class="catch-stall">
        ${awning}
        <div class="catch-snacks">${snacks.map(id => gameIcon(id, 61)).join("")}</div>
        <div class="catch-preview">${basket}</div>
      </div>
      ${completed ? `<strong class="rk-payoff">+${result.score} Koin Emas</strong>
        <p>${result.score} camilan tertangkap · ${result.lives} nyawa tersisa</p>` :
        `<p>Geser keranjang dengan jari, mouse, atau panah kiri dan kanan. Satu tangkapan bernilai satu koin.</p>
        <div class="catch-warning">${gameIcon("bitter", 42)}${gameIcon("alarm", 42)}
          <span>Hindari pare dan jam weker. Keduanya mengurangi nyawa.</span></div>`}
      <button type="button" class="primary wide">${completed ? "Main lagi" : "Mulai 30 detik"}</button>
      <button type="button" class="secondary wide">Kembali ke arcade</button>`;
    game.querySelector(".primary").onclick = play;
    game.querySelector(".secondary").onclick = leave;
    container.scrollTop = 0;
    game.querySelector(".primary").focus({ preventScroll: true });
  }
  function play() {
    stop();
    round = new AbortController();
    const { signal } = round;
    let lane = 2;
    let lives = 3;
    let score = 0;
    let elapsed = 0;
    let last = performance.now();
    let nextDrop = 100;
    let count = 0;
    let paused = false;
    const drops = new Set();
    game.innerHTML = `
      <div class="rk-score">
        <span>Waktu<b data-time>30 dtk</b></span>
        <span>Nyawa<b data-lives aria-label="3 nyawa">${heart.repeat(3)}</b></span>
        <span>Skor<b data-score>0</b></span>
      </div>
      <div class="catch-field" role="group" aria-label="Pilih jalur keranjang">
        <div class="catch-track" aria-hidden="true"></div>
        <div class="catch-basket">${basket}</div>
        ${awning}
        <div class="catch-pause" hidden>Permainan dijeda</div>
      </div>
      <p class="rk-note" role="status">Geser untuk menangkap camilan.</p>
      <div class="button-pair">
        <button type="button" class="primary" data-pause>Jeda</button>
        <button type="button" class="secondary">Ke arcade</button>
      </div>`;
    const field = game.querySelector(".catch-field");
    const track = game.querySelector(".catch-track");
    const player = game.querySelector(".catch-basket");
    const toggle = game.querySelector("[data-pause]");
    const note = game.querySelector(".rk-note");
    const time = game.querySelector("[data-time]");
    const health = game.querySelector("[data-lives]");
    const points = game.querySelector("[data-score]");
    const lanes = Array.from({ length: laneCount }, (_, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "catch-lane";
      button.setAttribute("aria-label", `Jalur ${i + 1} dari ${laneCount}`);
      button.onclick = e => { if (!e.detail) move(i); };
      field.append(button);
      return button;
    });
    function move(index) {
      if (paused) return;
      lane = Math.min(laneCount - 1, Math.max(0, index));
      player.style.left = (lane + .5) * 100 / laneCount + "%";
      lanes.forEach((button, n) => {
        button.setAttribute("aria-pressed", lane === n);
        button.tabIndex = lane === n ? 0 : -1;
      });
    }
    function follow(e) {
      if (paused || !e.isPrimary) return;
      const bounds = field.getBoundingClientRect();
      move(Math.floor(laneCount * (e.clientX - bounds.left) / bounds.width));
    }
    field.onpointerdown = e => {
      if (paused || !e.isPrimary || e.button !== 0) return;
      field.setPointerCapture(e.pointerId);
      follow(e);
    };
    field.onpointermove = e => {
      if (e.pointerType === "mouse" || field.hasPointerCapture(e.pointerId)) follow(e);
    };
    game.addEventListener("keydown", e => {
      if (paused || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      move(lane + (e.key === "ArrowLeft" ? -1 : 1));
      lanes[lane].focus({ preventScroll: true });
    }, { signal });
    game.querySelector(".secondary").onclick = leave;
    function pause(value) {
      if (paused === value || signal.aborted) return;
      paused = value;
      field.querySelector(".catch-pause").hidden = value === false;
      lanes.forEach(button => { button.disabled = value; });
      toggle.textContent = value ? "Lanjut" : "Jeda";
      if (value) {
        cancelAnimationFrame(frame);
        toggle.focus({ preventScroll: true });
      } else {
        last = performance.now();
        lanes[lane].focus({ preventScroll: true });
        frame = requestAnimationFrame(step);
      }
    }
    toggle.onclick = () => pause(!paused);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) pause(true);
    }, { signal });

    function spawn() {
      // Satu benda per giliran. Semua jalur memakai bidang tumbuk yang sama.
      const bad = count >= 2 && Math.random() < .31;
      const group = bad ? hazards : snacks;
      const item = group[Math.floor(Math.random() * group.length)];
      const column = Math.floor(Math.random() * laneCount);
      const node = document.createElement("span");
      node.className = "catch-drop" + (bad ? " hazard" : "");
      node.dataset.item = item;
      node.innerHTML = gameIcon(item);
      node.style.left = (column + .5) * 100 / laneCount + "%";
      track.append(node);
      drops.add({ column, bad, node, y: -12 });
      nextDrop = elapsed + 970 - 460 * elapsed / duration;
      count++;
    }
    function catchItem(drop) {
      if (drop.bad) {
        lives--;
        health.children[lives].classList.add("lost");
        health.setAttribute("aria-label", lives + " nyawa");
        note.textContent = `Aduh! Sisa ${lives} nyawa.`;
        sound("boing");
      } else {
        points.textContent = ++score;
        note.textContent = `Dapat! ${score} koin terkumpul.`;
        sound("coin");
      }
    }
    function step(now) {
      if (paused || signal.aborted) return;
      const dt = Math.max(0, now - last);
      last = now;
      elapsed += dt;
      const label = Math.max(0, Math.ceil((duration - elapsed) / 1000)) + " dtk";
      if (time.textContent !== label) time.textContent = label;
      if (elapsed >= nextDrop && elapsed < duration - 1200) spawn();
      const speed = .041 + .052 * elapsed / duration;
      for (const drop of drops) {
        const oldY = drop.y;
        drop.y += dt * speed;
        // Giring benda melewati bibir keranjang sekalipun satu frame lambat.
        const caught = drop.column === lane && oldY < 100 && drop.y >= 94;
        if (caught) catchItem(drop);
        if (caught || drop.y > 123) {
          drop.node.remove();
          drops.delete(drop);
        } else {
          drop.node.style.top = drop.y + "%";
        }
        if (!lives) break;
      }
      if (!lives || elapsed >= duration) {
        stop();
        reward({ coins: score, xp: Math.min(20, score), stats: { mood: Math.min(15, score) }, event: "catcher" });
        menu({ lives, score });
        return;
      }
      frame = requestAnimationFrame(step);
    }
    move(lane);
    container.scrollTop = 0;
    lanes[lane].focus({ preventScroll: true });
    frame = requestAnimationFrame(step);
  }
  container.replaceChildren(game);
  menu();
  return cleanup;
}
