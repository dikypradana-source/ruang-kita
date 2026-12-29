import { gameIcon } from "./game-art.js";
import { reward } from "../state.js";
import { sound } from "../audio.js";

const faces = {
  car: "Mobil putih", camera: "Kamera", coffee: "Es kopi",
  heart: "Hati", scooter: "Motor matic", mail: "Surat",
};
const bonusLimit = 45;
const baseCoins = 12;
const quickBonus = 6;
const back = `<svg aria-hidden="true" viewBox="0 0 58 60" width="58" height="60" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <rect x="3" y="3" width="52" height="54" rx="8" fill="none" stroke="#ffeab7" stroke-width="1.5" stroke-dasharray="3 4"/>
  <g transform="rotate(-11 29 30)" fill="#ffedc8" stroke="#67452e">
    <rect x="11" y="13" width="36" height="35" rx="3"/>
    <rect x="15" y="17" width="28" height="23" rx="2" fill="#a4c1a2"/>
    <path fill="#ec8065" d="M29 36Q12 24 22 22Q26 20 29 25Q34 18 38 24Q42 28 29 36Z"/>
    <path d="M25 44h8" stroke="#b47d54"/>
  </g>
</svg>`;

function deal() {
  const cards = [...Object.keys(faces), ...Object.keys(faces)];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

function timeText(s) {
  return [Math.floor(s / 60), s % 60].map(n => String(n).padStart(2, "0")).join(":");
}

export function startMemory(container, onBack) {
  const game = document.createElement("section");
  game.className = "rk-mini memory-match";
  game.setAttribute("aria-label", "Memory Match Kenangan");
  let timer, flipTimer;
  function stop() {
    clearInterval(timer);
    clearTimeout(flipTimer);
  }
  function cleanup() {
    stop();
    game.remove();
  }
  function leave() {
    cleanup();
    onBack();
  }

  function begin() {
    stop();
    const deck = deal();
    let first = null;
    let locked = false;
    let pairs = 0;
    let moves = 0;
    let started = null;
    game.innerHTML = `
      <h3>Memory Match Kenangan</h3>
      <div class="rk-score">
        <span>Pasang<b data-pairs>0/6</b></span>
        <span>Langkah<b data-moves>0</b></span>
        <span>Waktu<b data-time>00:00</b></span>
      </div>
      <div class="memory-cards"></div>
      <p class="rk-note" role="status">Buka dua kartu untuk mencari pasangan.</p>
      <p class="rk-guide">Main santai tanpa batas waktu. Dapatkan ${baseCoins} koin, plus ${quickBonus} jika selesai dalam ${bonusLimit} detik.</p>
      <button type="button" class="secondary wide">Kembali ke arcade</button>`;
    game.querySelector(".secondary").onclick = leave;
    const grid = game.querySelector(".memory-cards");
    const time = game.querySelector("[data-time]");
    const note = game.querySelector(".rk-note");
    const buttons = deck.map((face, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "memory-card";
      cover(button, i);
      button.onclick = () => choose(i);
      grid.append(button);
      return button;
    });
    grid.onkeydown = e => {
      const i = buttons.indexOf(e.target);
      if (i < 0) return;
      const row = Math.floor(i / 4) * 4;
      const targets = {
        ArrowRight: row + (i + 1) % 4, ArrowLeft: row + (i + 3) % 4,
        ArrowDown: (i + 4) % 12, ArrowUp: (i + 8) % 12,
      };
      if (Object.hasOwn(targets, e.key)) {
        e.preventDefault();
        buttons[targets[e.key]].focus();
      }
    };
    container.scrollTop = 0;
    buttons[0].focus({ preventScroll: true });

    function cover(button, i) {
      button.setAttribute("aria-label", `Kartu ${i + 1}, tertutup`);
      button.removeAttribute("aria-disabled");
      button.classList.remove("open");
      button.innerHTML = back;
    }
    function choose(i) {
      const button = buttons[i];
      if (locked || button.classList.contains("open")) return;
      if (started === null) {
        started = performance.now();
        timer = setInterval(() => {
          const value = timeText(Math.floor((performance.now() - started) / 1000));
          if (value !== time.textContent) time.textContent = value;
        }, 200);
      }
      const face = deck[i];
      button.classList.add("open");
      button.setAttribute("aria-disabled", "true");
      button.setAttribute("aria-label", `Kartu ${i + 1}, ${faces[face]}`);
      button.innerHTML = gameIcon(face);
      if (first === null) {
        sound("pop");
        note.textContent = faces[face] + ". Cari pasangannya!";
        first = i;
        return;
      }
      const previous = first;
      first = null;
      game.querySelector("[data-moves]").textContent = ++moves;
      if (deck[previous] !== face) {
        locked = true;
        note.textContent = "Belum cocok. Ingat letaknya, ya.";
        sound("pop");
        flipTimer = setTimeout(() => {
          cover(buttons[previous], previous);
          cover(button, i);
          locked = false;
        }, 850);
        return;
      }
      for (const index of [previous, i]) {
        buttons[index].classList.add("matched");
        buttons[index].setAttribute("aria-label", `Kartu ${index + 1}, ${faces[face]}, cocok`);
        buttons[index].tabIndex = -1;
      }
      sound("chime");
      game.querySelector("[data-pairs]").textContent = ++pairs + "/6";
      note.textContent = `Cocok! ${pairs} dari 6 pasangan.`;
      if (pairs < 6) {
        const next = buttons.find(b => !b.classList.contains("matched"));
        if (grid.contains(document.activeElement)) next.focus({ preventScroll: true });
        return;
      }
      // Catat waktu saat pasangan terakhir terbuka, tanpa durasi animasi.
      locked = true;
      stop();
      const elapsed = performance.now() - started;
      const bonus = elapsed <= bonusLimit * 1000 ? quickBonus : 0;
      const coins = baseCoins + bonus;
      reward({ coins, xp: 12, stats: { mood: 10 }, event: "memory" });
      time.textContent = timeText(Math.ceil(elapsed / 1000));
      note.textContent = "Enam pasangan terkumpul!";
      flipTimer = setTimeout(() => {
        sound("coin");
        game.innerHTML = `<div class="memory-keepsake" aria-hidden="true">
          ${["car", "heart", "camera"].map(key => `<span>${gameIcon(key, 66)}</span>`).join("")}
          </div>
          <h3>Semua kenangan berpasangan!</h3>
          <strong class="rk-payoff">+${coins} Koin Emas</strong>
          <p>${moves} langkah · ${time.textContent}<br>${bonus
            ? `Termasuk ${bonus} koin bonus cepat.`
            : `Coba lagi dalam ${bonusLimit} detik untuk bonus ${quickBonus} koin.`}</p>
          <button type="button" class="primary wide">Main lagi</button>
          <button type="button" class="secondary wide">Kembali ke arcade</button>`;
        game.querySelector(".primary").onclick = begin;
        game.querySelector(".secondary").onclick = leave;
        container.scrollTop = 0;
        game.querySelector(".primary").focus({ preventScroll: true });
      }, 500);
    }
  }
  container.replaceChildren(game);
  begin();
  return cleanup;
}
