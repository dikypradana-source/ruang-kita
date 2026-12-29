import { names, other } from "./walk.js";
import { CONFIG } from "./config.js";
import { FOODS, COUPONS, MOODS, HATS, WALLS, CATALOG } from "../data/catalog.js";
import { state, update, subscribe, calendarInfo, storageError } from "./state.js";
import { icon } from "./room-svg.js";
import { mascotSVG } from "./mascot.js";
import { sound } from "./audio.js";
import { startBonk, avatar } from "./minigames/bonk-diky.js";
import { startMemory } from "./minigames/memory-match.js";
import { startCatcher } from "./minigames/catcher.js";
import { startGacha, machine } from "./minigames/gacha.js";
import { doodle, gameIcon } from "./minigames/game-art.js";
import { showShop, wallet, escapeHTML, boost } from "./shop.js";
import { itemArt } from "./item-art.js";
import { wearAccessory } from "./inventory.js";
import { record } from "./progression.js";
import { showJournal, showRedeem } from "./journal.js";
import { mountAlbum } from "./album.js";

import {connect, disconnect, isWebApp, token} from "./cloud.js";
import { showTogether } from "./together.js";
const titles = {
  heart: "Waktu berdua",
  bed: "Waktu istirahat", food: "Meja jajan", window: "Jendela cuaca",
  arcade: "Mesin arcade", shelf: "Rak kenangan", mail: "Kotak surat",
  calendar: "Kalender kita", radio: "Kotak suara", closet: "Lemari pakaian",
  shop: "Toko kita", journal: "Jurnal harian", redeem: "Punya Kode Rahasia?",
};
const phases = [
  ["morning", "sun", "Pagi"], ["sunset", "sunset", "Sore"],
  ["night", "moon", "Malam"], ["rain", "rain", "Hujan"],
];
const mascotName = escapeHTML(CONFIG.namaMaskot);
const pressed = active => `aria-pressed="${Boolean(active)}"`;


function moodFace(id) {
  const emotions = {
    happy: "M8 14q2-4 4 0m8 0q2-4 4 0m-13 4q5 10 10 0Z",
    love: "M10 16q-6-5-2-6l2 1 2-1q4 1-2 6Zm12 0q-6-5-2-6l2 1 2-1q4 1-2 6ZM13 20q3 3 6 0",
    calm: "M8 13q2 3 5 0m6 0q2 3 5 0m-12 6q4 4 8 0",
    tired: "M8 15h5m6 0h5m-11 6h6M8 11l3-1m10 0 3 1",
    sad: "M10 13v2m12-2v2M12 22q4-5 8 0M7 11l4-2m10 0 4 2",
    angry: "M10 14v2m12-2v2M12 21q4-4 8 0M7 10l5 2m8 0 5-2",
  };
  return `<svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="#5a3b2b" stroke-width="1.8" stroke-linecap="round">
    <circle cx="16" cy="16" r="14" fill="${id === "angry" ? "#eeab88" : "#ffda99"}"/>
    <path stroke="#e99673" stroke-width="3" d="M7 18h2m14 0h2"/><path d="${emotions[id]}"/></svg>`;
}

function showBed({ body, close, pet }) {
  const person = state.selected;
  body.innerHTML = `
    <div class="nap-scene">
      ${icon("moon", 38)}
      <div class="pet-preview"></div>
    </div>
    <h3 class="panel-center">Energi</h3>
    <div class="button-pair panel-center">
      ${Object.keys(names).map(id => `<strong data-energy="${id}"></strong>`).join("")}
    </div>
    <p class="panel-center">Saat tidur, energi tetap terisi meski halaman ditutup. Ketuk tiga kali di kamar untuk dengar protesnya.</p>
    <button class="primary wide" data-both></button>
    <div class="button-pair">
      <button class="secondary" data-solo></button>
      <button class="secondary" data-partner></button>
    </div>`;
  const solo = body.querySelector("[data-solo]");
  const partner = body.querySelector("[data-partner]");
  const both = body.querySelector("[data-both]");
  function render() {
    const sleeping = Object.keys(names).filter(id => state.people[id].sleeping);
    for (const el of body.querySelectorAll("[data-energy]")) {
      const id = el.dataset.energy;
      const {stats, sleeping} = state.people[id];
      el.textContent = `${names[id]} ${Math.round(stats.energi)}% · ${sleeping ? "Tidur" : "Bangun"}`;
    }
    body.querySelector(".pet-preview").innerHTML = sleeping.length === 1
      ? mascotSVG({...state, sleeping:true}, "solo", sleeping[0]) : mascotSVG(state);
    both.textContent = state.sleeping ? "Bangun bersama" : "Tidur sekasur";
    for(const [btn,id] of [[solo,person],[partner,other(person)]]) {
      btn.textContent = (state.people[id].sleeping ? "Bangunkan " : "Tidurkan ") + names[id];
    }
  }
  function rest(id) {
    const together = id === "both";
    const asleep = together ? state.sleeping : state.people[id].sleeping;
    update(s => {
      if (together) s.sleeping = !asleep;
      else s.people[id].sleeping = !asleep;
      if (!asleep) record(s, "sleep");
    });
    sound(asleep ? "pop" : "chime");
    close();
    pet.say(together ? (asleep ? "Hoaaam... kamu di sini!" : "Zzz...")
      : names[id] + (asleep ? " sudah bangun." : " tidur dulu, ya."));
  }
  both.onclick = () => rest("both");
  solo.onclick = () => rest(person);
  partner.onclick = () => rest(other(person));
  render();
  return subscribe(render);
}

function showFood({ body, close, pet }) {
  let eater = state.selected;
  const foods = [...FOODS, ...CATALOG.filter(item => item.category === "food" && state.stock[item.id] > 0)];
  body.innerHTML = `
    <div class="pet-preview plate">${mascotSVG(state)}</div>
    <div class="button-pair" role="group" aria-label="Siapa yang makan?">
      ${Object.keys(names).map(id => `<button class="option" data-eater="${id}"></button>`).join("")}
    </div>
    <p class="panel-center" role="status"></p>
    <button class="primary wide" data-wake hidden></button>
    <div class="snack-menu">${foods.map(food => `
      <button class="snack option" data-food="${food.id}">
        ${food.category ? itemArt(food,54) : doodle(food.id)}
        <strong>${escapeHTML(food.name)}</strong>
        <span>${food.favorite ? icon("heart", 15) + " Favorit +" + food.amount + "%" : boost(food)}</span>
        ${food.category ? "<small>Stok " + state.stock[food.id] + "</small>" : ""}
      </button>`).join("")}</div><button class="option wide shop-link" data-panel="shop">${icon("shop")} Buka toko</button>`;
  const target = body.querySelector(".plate");
  const choices = [...body.querySelectorAll("[data-eater]")];
  const status = body.querySelector("[role=status]");
  const wake = body.querySelector("[data-wake]");
  function select(id) {
    eater = id;
    for (const button of choices) {
      const who = button.dataset.eater;
      const { sleeping, stats } = state.people[who];
      button.setAttribute("aria-pressed", who === eater);
      button.textContent = names[who] + (sleeping ? " · Tidur" : " · Kenyang " + Math.round(stats.lapar) + "%");
    }
    const sleeping = state.people[eater].sleeping;
    wake.textContent = "Bangunkan " + names[eater];
    wake.hidden = !sleeping;
    body.querySelector(".snack-menu").hidden = sleeping;
    status.textContent = sleeping ? names[eater] + " masih tidur. Bangunkan dulu untuk makan."
      : `Ketuk camilan untuk ${names[eater]} atau seret ke orang yang mau disuapi.`;
  }
  choices.forEach(button => { button.onclick = () => select(button.dataset.eater); });
  wake.onclick = () => {
    update(s => { s.people[eater].sleeping = false; });
    target.innerHTML = mascotSVG(state);
    select(eater);
    sound("pop");
    body.querySelector(".snack").focus();
  };
  select(eater);
  const buttons = body.querySelectorAll("[data-food]");
  buttons.forEach((button, i) => {
    function feed(id) {
      if (state.people[id].sleeping) {
        select(id);
        wake.focus();
        return;
      }
      close();
      pet.feed(foods[i], id);
    }
    const tap = () => feed(eater);
    button.onclick = tap;
    button.onpointerdown = down => {
      if (!down.isPrimary || down.button !== 0) return;
      let ghost;
      let dragged = false;
      const id = down.pointerId;
      button.setPointerCapture(id);
      const hit = e => {
        const name = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-eater]");
        if (name) return name.dataset.eater;
        const box = target.getBoundingClientRect();
        if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) return null;
        const x = (e.clientX - box.left) / box.width;
        return x < .48 ? "diky" : x > .52 ? "ndut" : eater;
      };
      button.onpointermove = e => {
        if (e.pointerId !== id) return;
        if (!dragged && Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) < 7) return;
        if (!dragged) {
          dragged = true;
          ghost = button.querySelector("svg").cloneNode(true);
          ghost.classList.add("snack-float");
          body.append(ghost);
        }
        const area = body.getBoundingClientRect();
        ghost.style.left = (e.clientX - area.left) + "px";
        ghost.style.top = (e.clientY - area.top + body.scrollTop) + "px";
        const recipient = hit(e);
        for (const choice of choices) choice.classList.toggle("can-eat", choice.dataset.eater === recipient);
      };
      button.onpointerup = button.onpointercancel = button.onlostpointercapture = e => {
        if (e.pointerId !== id) return;
        button.onpointermove = button.onpointerup = button.onpointercancel = button.onlostpointercapture = null;
        for (const choice of choices) choice.classList.remove("can-eat");
        ghost?.remove();
        if (dragged) {
          // Abaikan click bawaan yang terkirim setelah gerakan menyeret.
          button.onclick = event => { if (!event.detail) tap(); };
          setTimeout(() => { button.onclick = tap; }, 0);
          const recipient = hit(e);
          if (e.type === "pointerup" && recipient) feed(recipient);
        }
      };
    };
  });
}

function windowView(phase) {
  const dark = phase === "night";
  const fog = phase === "rain";
  const [sky, light, hill, trees] = {
    morning: ["#a3d5dd", "#ffefd0", "#92bca3", "#547e63"],
    sunset: ["#eb9b79", "#ffd78d", "#b18365", "#846953"],
    night: ["#243450", "#525982", "#343958", "#272a42"],
    rain: ["#6994a4", "#a9c2c3", "#6a8680", "#435e54"],
  }[phase];
  const houses = [35, 125, 161, 248].map((x, i) => `
    <g transform="translate(${x} ${[103,91,99,95][i]})">
      <rect x="-12" width="33" height="30" fill="${dark ? "#595268" : "#f8dfb5"}"/>
      <path d="M-18 1 5-19 27 1Z" fill="${dark ? "#271f33" : "#b65a46"}"/>
      <path d="M-5 6v7m13-7v7" stroke="${dark ? "#ffd88b" : "#896749"}" stroke-width="6"/>
    </g>`).join("");
  return `<div class="weather-frame">
    <svg viewBox="0 0 320 150" aria-hidden="true">
      <defs><linearGradient id="weatherSky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${light}"/></linearGradient></defs>
      <path fill="url(#weatherSky)" d="M0 0h320v150H0z"/>
      ${dark ? `<path fill="#ffe9ac" d="M251 13a20 20 0 1 0 21 28 24 24 0 0 1-21-28"/>
        <path stroke="#ffefbc" stroke-width="2" stroke-linecap="round" d="M15 18h1M76 50h1M123 22h1M164 42h1M301 27h1M209 25h1M203 54h1M62 22h1"/>` :
        `<circle fill="#ffeb9e" cx="237" cy="${phase === "sunset" ? 73 : 46}" r="23"/>
        <path d="M19 55q0-10 15-11 4-20 27-19 16-1 22 12 15-3 18 6 16 0 17 12Z M174 31q2-6 13-6 4-14 24-10 7 1 10 8 16-2 19 8Z" fill="#fff7e2" opacity=".85"/>`}
      <path d="M0 81q42-32 111 2t106-8q57-29 103 0v75H0Z" fill="${hill}"/>
      ${houses}
      <path fill="${trees}" d="M0 83q17-3 19 11 11 3 11 19 26-15 39 5-8-19 12-21 3-24 20-18 18-3 18 22 17 1 15 16 38-9 55 1 0-9 11-8-3-21 14-21 12-1 13 13 18-3 17 14 20-11 34-4-7-18 9-21-2-24 16-24 11-1 17 8v75H0Z"/>
      ${fog ? `<g stroke="#f7f9ff" stroke-width="1.8" stroke-linecap="round" opacity=".7">${Array.from({length: 46}, (_, i) =>
      `<path d="M${i * 27 % 320} ${i * 73 % 141}l-2 8"/>`).join("")}</g>` : ""}
    </svg>
    ${fog ? '<canvas width="640" height="300" aria-label="Kaca berkabut yang bisa digambari"></canvas>' : ""}
  </div>`;
}

function enableDrawing(body) {
  const canvas = body.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const clear = () => {
    ctx.clearRect(0, 0, 640, 300);
    ctx.fillStyle = "rgba(228, 246, 252, .62)";
    ctx.fillRect(0, 0, 640, 300);
  };
  clear();
  ctx.lineWidth = 16;
  ctx.lineCap = ctx.lineJoin = "round";
  function trace() {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.stroke();
    ctx.restore();
  }
  function point(e) {
    const area = canvas.getBoundingClientRect();
    return [(e.clientX - area.left) / area.width * 640, (e.clientY - area.top) / area.height * 300];
  }
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    ctx.beginPath();
    ctx.moveTo(...point(e));
    ctx.lineTo(...point(e));
    trace();
  };
  canvas.onpointermove = e => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    ctx.lineTo(...point(e));
    trace();
  };
  body.querySelector("[data-clear]").onclick = clear;
  body.querySelector("[data-heart]").onclick = () => {
    clear();
    ctx.beginPath();
    ctx.moveTo(320, 245);
    ctx.bezierCurveTo(61, 85, 251, -8, 320, 96);
    ctx.bezierCurveTo(389, -8, 579, 85, 320, 245);
    trace();
  };
}

function showWindow({ body, getPhase }) {
  let shown;
  function render() {
    const phase = getPhase();
    const previous = body.contains(document.activeElement) ? document.activeElement.dataset.phase : null;
    if (shown === phase + state.preview) return;
    shown = phase + state.preview;
    const rain = phase === "rain";
    const name = phases.find(([key]) => key === phase)[2];
    body.innerHTML = `
      ${windowView(phase)}
      <p class="panel-center" role="status">${state.preview === "auto" ? "Mengikuti WIB" : "Pratinjau"} · ${name}</p>
      <div class="time-options">${phases.map(([key, symbol, label]) => `
        <button class="option" data-phase="${key}" ${pressed(state.preview === key)}>${icon(symbol)}${label}</button>`).join("")}</div>
      <button class="option wide" data-phase="auto" ${pressed(state.preview === "auto")}>Otomatis sesuai WIB</button>
      ${rain ? `<p class="panel-center">Gambar pakai jari atau mouse di kaca berkabut.</p>
        <div class="button-pair"><button class="secondary" data-heart>${icon("heart", 18)} Gambar hati</button><button class="secondary" data-clear>Bersihkan</button></div>` : ""}`;
    if (rain) enableDrawing(body);
    body.querySelectorAll("[data-phase]").forEach(button => {
      button.onclick = () => {
        sound("pop");
        update(s => { s.preview = button.dataset.phase; });
      };
    });
    if (previous) body.querySelector(`[data-phase="${previous}"]`)?.focus({ preventScroll: true });
  }
  render();
  return subscribe(render);
}

function showArcade({ body }) {
  const games = [
    ["bonk", "Bonk Diky", "Ketuk wajah " + CONFIG.namaCowok + " sebanyak mungkin dalam 30 detik.", avatar, startBonk],
    ["catcher", "Catcher Camilan & Minuman Favorit", "Tangkap yang enak, hindari sayur pahit dan jam weker.", gameIcon("boba"), startCatcher],
    ["memory", "Memory Match Kenangan", "Temukan enam pasang gambar. Main santai atau kejar bonus.", gameIcon("camera"), startMemory],
    ["gacha", "Mesin Gacha Kapsul", "Satu tiket atau 50 koin untuk satu kejutan.", machine(62), startGacha],
  ];
  let end;
  function menu(previous) {
    end?.();
    end = null;
    body.innerHTML = `<div class="arcade-wallet">${wallet(true)}</div>
      <div class="game-list">${games.map(([key,title,description,art])=>`
        <button class="arcade-game" data-game="${key}">
          <span class="game-art">${art}</span>
          <span><strong>${escapeHTML(title)}</strong><small>${escapeHTML(description)}</small></span>
          ${icon("right",17)}
        </button>`).join("")}</div>`;
    if (previous) body.querySelector(`[data-game="${previous}"]`).focus();
    body.querySelectorAll("[data-game]").forEach((button,i)=>{
      button.onclick = () => {
        body.replaceChildren();
        body.scrollTop = 0;
        end = games[i][4](body,()=>menu(games[i][0]));
        body.querySelector("button:enabled")?.focus({preventScroll:true});
      };
    });
  }
  menu();
  const off = subscribe(()=>{
    const strip = body.querySelector(".arcade-wallet");
    if(strip) strip.innerHTML = wallet(true);
  });
  return () => { off(); end?.(); };
}

function mediaList(items) {
  return items.map(item => typeof item === "string" ? { src: item } : item)
    .filter(item => typeof item?.src === "string" && item.src.trim());
}

function showShelf({ body }) {
  const photos = mediaList(CONFIG.fotoKenangan);
  const collection = [["car", "Athena"], ["camera", "Kamera mini"], ["trophy", "Trofi"]];
  body.innerHTML = `<div class="scrapbook">
    <div class="photo-pane" aria-live="polite"></div>
    ${photos.length > 1 ? `<div class="photo-nav">
      <button class="option" aria-label="Foto sebelumnya">${icon("left")}</button>
      <span aria-live="polite"></span>
      <button class="option" aria-label="Foto berikutnya">${icon("right")}</button></div>` : ""}
    </div>
    <div class="miniatures">${collection.map(([item, name]) => `
      <figure>${doodle(item)}<figcaption>${name}</figcaption></figure>`).join("")}</div>`;
  const frame = body.querySelector(".photo-pane");
  const disposeAlbum = mountAlbum(body);
  if (!photos.length) {
    frame.innerHTML = `<div class="blank-media">${icon("shelf", 40)} Foto belum tersedia</div>`;
    return disposeAlbum;
  }
  let index = 0;
  function render() {
    const photo = photos[index];
    const caption = photo.caption || `Foto kenangan ${index + 1}`;
    const label = body.querySelector(".photo-nav span");
    if (label) label.textContent = `${index + 1} / ${photos.length}`;
    const image = new Image();
    image.alt = caption;
    frame.textContent = "Memuat foto...";
    image.onload = () => {
      if (photos[index] !== photo || !frame.isConnected) return;
      frame.innerHTML = `<button class="photo-toggle" aria-pressed="false">
        <span>Perbesar foto</span></button><p>${escapeHTML(caption)}</p>`;
      const toggle = frame.querySelector("button");
      toggle.prepend(image);
      toggle.onclick = () => {
        const zoom = toggle.classList.toggle("zoom");
        toggle.setAttribute("aria-pressed", zoom);
        toggle.querySelector("span").textContent = zoom ? "Perkecil foto" : "Perbesar foto";
        if (zoom) toggle.scrollIntoView({ block: "nearest" });
      };
    };
    image.onerror = () => {
      if (photos[index] !== photo) return;
      frame.innerHTML = '<div class="blank-media">Foto gagal dimuat.<button class="secondary">Coba lagi</button></div>';
      frame.querySelector("button").onclick = render;
    };
    image.src = photo.src;
  }
  body.querySelectorAll(".photo-nav button").forEach((button, i) => {
    button.onclick = () => {
      index = (index + (i ? 1 : -1) + photos.length) % photos.length;
      render();
    };
  });
  render();
  return disposeAlbum;
}

function connectionSettings(form, hasDraft) {
  const connected = !!token();
  const askURL = !CONFIG.gasEndpoint;
  const area = document.createElement(askURL ? "details" : "div");
  area.className = "connection";
  form.after(area);
  if (connected) {
    area.innerHTML = '<small role="status"></small><button class="secondary wide" type="button">Putuskan koneksi</button>';
    const status = area.querySelector("small");
    const refresh = () => {
      status.textContent = "Sheets tersambung · Antrean surat " + state.notes.filter(n=>n.pending).length;
    };
    refresh();
    area.querySelector("button").onclick = () => {
      if (hasDraft()) {
        status.textContent = "Simpan atau kosongkan dulu drafmu sebelum memutus koneksi.";
        return;
      }
      try {
        disconnect();
        location.reload();
      } catch {
        status.textContent = "Gagal memutus koneksi. Periksa izin penyimpanan browser.";
      }
    };
    return subscribe(refresh);
  }
  if (askURL) area.innerHTML = "<summary>Hubungkan Telegram</summary>";
  const settings = document.createElement("form");
  settings.autocomplete = "off";
  const pending = state.notes.filter(n=>n.pending).length;
  settings.innerHTML = `
    <small>Gunakan perangkat pribadi dan Web App milikmu. Browser ini menyimpan kunci game. Progres lokal akan disinkronkan ke Sheets saat halaman dimuat ulang.</small>
    ${pending ? `<strong>Ada ${pending} surat dalam antrean yang akan dikirim ke alamat ini.</strong>` : ""}
    ${askURL ? `<label>URL Web App (/exec)
      <input id="gas-url" type="url" inputmode="url" autocapitalize="none" spellcheck="false" required placeholder="https://script.google.com/macros/s/…/exec"></label>` : ""}
    <label>Kunci game (GAME_KEY)
      <input id="game-key" type="password" autocomplete="off" required aria-describedby="key-hint"></label>
    <small id="key-hint">Simpan token bot hanya di Apps Script. Jangan masukkan token bot di sini.</small>
    <button class="secondary wide" type="submit">${askURL ? "Hubungkan dan sinkronkan" : "Hubungkan ke Sheets"}</button>
    <small role="status"></small>`;
  area.append(settings);
  const button = settings.querySelector("button");
  const status = settings.querySelector('[role="status"]');
  const keyInput = settings.querySelector("#game-key");
  const urlInput = settings.querySelector("#gas-url");
  let pendingCheck;
  const stopCheck = () => pendingCheck?.abort();
  const page = form.closest("#notes-page");
  const onMood = e => { if (e.target.closest("[data-mood]")) stopCheck(); };
  form.addEventListener("input", stopCheck);
  page.addEventListener("click", onMood);
  settings.onsubmit = async event => {
    event.preventDefault();
    if (button.disabled) return;
    const url = urlInput ? urlInput.value.trim() : CONFIG.gasEndpoint;
    if (!isWebApp(url)) {
      status.textContent = "Gunakan alamat https://script.google.com/macros/s/ID/exec tanpa tambahan apa pun.";
      urlInput?.focus();
      return;
    }
    const secret = keyInput.value.trim();
    if (!secret || /^\d+:[\w-]+$/.test(secret)) {
      keyInput.value = "";
      status.textContent = "Masukkan nilai GAME_KEY dari Properti skrip.";
      keyInput.focus();
      return;
    }
    if (hasDraft()) {
      status.textContent = "Simpan atau kosongkan dulu drafmu sebelum menghubungkan.";
      return;
    }
    button.disabled = keyInput.readOnly = true;
    if (urlInput) urlInput.readOnly = true;
    pendingCheck = new AbortController();
    status.textContent = "Memeriksa koneksi ke Sheets...";
    try {
      await connect(secret, url, pendingCheck.signal);
      location.reload();
    } catch {
      status.textContent = pendingCheck.signal.aborted
        ? "Pemeriksaan dibatalkan agar drafmu tetap di sini."
        : "Gagal terhubung. Periksa URL, izin akses Web App, GAME_KEY, dan jaringan.";
    } finally {
      pendingCheck = null;
      button.disabled = keyInput.readOnly = false;
      if (urlInput) urlInput.readOnly = false;
      keyInput.value = "";
    }
  };
  return () => {
    stopCheck();
    form.removeEventListener("input", stopCheck);
    page.removeEventListener("click", onMood);
  };
}

function showMail({ body }) {
  body.innerHTML = `
    <div class="letter-tabs" role="tablist" aria-label="Isi kotak surat">
      <button id="mail-notes" role="tab" aria-controls="notes-page" aria-selected="true">Curhat</button>
      <button id="mail-tickets" role="tab" aria-controls="tickets-page" aria-selected="false" tabindex="-1">Dompet kupon</button>
    </div>
    <section role="tabpanel" id="notes-page" aria-labelledby="mail-notes">
      <article id="reply" hidden></article>
      <h3>Hari ini rasanya gimana?</h3>
      <div class="moods">${MOODS.map(m => `
        <button class="option" data-mood="${m.id}" aria-pressed="false">${moodFace(m.id)}${escapeHTML(m.name)}</button>`).join("")}</div>
      <form>
        <label for="diary">Curhatan rahasia</label>
        <textarea id="diary" maxlength="1000" rows="3" placeholder="Tulis yang kamu rasain..." aria-describedby="note-help"></textarea>
        <small id="note-help">Hanya di browser ini. Siapa pun yang membukanya di sini bisa membaca catatanmu.</small>
        <button class="primary wide" type="submit" disabled>Simpan catatan</button>
        <span class="note-result" role="status"></span>
      </form>
      <button class="option wide" data-history aria-controls="note-history" aria-expanded="false" hidden>Lihat catatan di perangkat ini</button>
      <div class="history" id="note-history" hidden></div>
    </section>
    <section role="tabpanel" id="tickets-page" aria-labelledby="mail-tickets" hidden>
      <div class="pocket" role="status"></div>
      <p class="panel-center">Dapatkan 2 Bintang Kenangan tiap naik level. Tunjukkan kupon yang sudah distempel ke pasanganmu.</p>
      <div class="tickets"></div>
    </section>`;
  const tabs = body.querySelectorAll('[role="tab"]');
  function switchTab(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", i === index);
      tab.tabIndex = i === index ? 0 : -1;
      body.querySelector("#" + tab.getAttribute("aria-controls")).hidden = i !== index;
    });
    body.scrollTop = 0;
    tabs[index].focus({ preventScroll: true });
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => switchTab(i);
    tab.onkeydown = e => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      switchTab(e.key === "Home" ? 0 : e.key === "End" ? 1 : 1 - i);
    };
  });

  const form = body.querySelector("form");
  const submit = form.querySelector("button");
  const text = form.querySelector("textarea");
  const result = body.querySelector(".note-result");
  const reply=body.querySelector("#reply");
  if(state.reply){
    reply.hidden=false;
    reply.textContent="Balasan Diky · "+state.reply.text;
    if(state.readReply!==state.reply.id)update(s=>{s.readReply=s.reply.id;});
  }
  let share;
  if(token()){
      share=document.createElement("button");
      share.type="button";
      share.className="secondary wide";
      share.textContent="Kirim juga ke Sheets dan Telegram";
      share.setAttribute("aria-pressed","false");
      function sharing(yes){
        share.setAttribute("aria-pressed",yes);
        share.textContent=yes?"Akan dikirim ke Sheets dan Telegram · Batalkan":"Kirim juga ke Sheets dan Telegram";
        submit.textContent=yes?"Simpan dan kirim":"Simpan catatan";
      }
      share.onclick=()=>sharing(share.getAttribute("aria-pressed")!=="true");
      share.reset=()=>sharing(false);
      result.before(share);
      body.querySelector("#note-help").textContent="Catatan tetap lokal kecuali kamu memilih kirim.";
  }
  const moodButtons = body.querySelectorAll("[data-mood]");
  let mood = "";
  const off = connectionSettings(form, () => !!(mood || text.value.trim()));
  function reflectInput() {
    submit.disabled = !mood && !text.value.trim();
    moodButtons.forEach(button => button.setAttribute("aria-pressed", button.dataset.mood === mood));
    result.textContent = "";
  }
  moodButtons.forEach(button => {
    button.onclick = () => {
      mood = mood === button.dataset.mood ? "" : button.dataset.mood;
      reflectInput();
      sound("pop");
    };
  });
  text.oninput = reflectInput;
  const dateFormat = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta",
  });
  const toggleHistory = body.querySelector("[data-history]");
  const history = body.querySelector(".history");
  function showHistory(open) {
    toggleHistory.hidden = !state.notes.length;
    toggleHistory.setAttribute("aria-expanded", open);
    toggleHistory.textContent = open ? "Sembunyikan catatan" : "Lihat catatan di perangkat ini";
    history.hidden = !open;
    history.innerHTML = !open ? "" : state.notes.map(note => {
      const label = MOODS.find(m => m.id === note.mood)?.name;
      const date = new Date(note.at);
      return `<article>
        <b>${escapeHTML(label || "Curhat")}</b> <small>${Number.isFinite(+date) ? dateFormat.format(date) + " WIB" : ""}</small>
        <p>${escapeHTML(note.text)}</p>
      </article>`;
    }).join("");
  }
  toggleHistory.onclick = () => showHistory(history.hidden);
  showHistory(false);
  form.onsubmit = e => {
    e.preventDefault();
    if (submit.disabled) return;
    const entry = { pending:share?.getAttribute("aria-pressed")==="true", mood, text: text.value.trim(), at: Date.now() };
    update(s => { s.notes.unshift(entry); record(s, "note"); });
    text.value = mood = "";
    reflectInput();
    showHistory(!history.hidden);
    sound("pop");
    share?.reset();
    result.textContent = storageError || (entry.pending?"Tersimpan dan masuk antrean kirim.":"Catatan tersimpan di perangkat ini.");
  };

  function tickets(justClaimed = "") {
    body.querySelector(".pocket").innerHTML = `${icon("star", 22)} ${state.stars} Bintang Kenangan`;
    const list = body.querySelector(".tickets");
    list.innerHTML = COUPONS.map(coupon => {
      const owned = state.coupons.includes(coupon.id);
      const enough = state.stars >= coupon.cost;
      return `<div class="coupon">
        <div><b>${escapeHTML(coupon.name)}</b>
          <span>${icon("star", 16)} ${coupon.cost} bintang</span></div>
        ${owned ? `<strong tabindex="-1" class="stamp ${coupon.id === justClaimed ? "print-stamp" : ""}">SIAP DITUKAR</strong>` :
          `<button class="${enough ? "primary" : "secondary"}" data-coupon="${coupon.id}" aria-label="Klaim ${escapeHTML(coupon.name)}, ${coupon.cost} bintang" ${enough ? "" : "disabled"}>${enough ? "Klaim" : "Kurang " + (coupon.cost - state.stars)}</button>`}
      </div>`;
    }).join("");
    list.querySelectorAll("[data-coupon]").forEach(button => {
      button.onclick = () => {
        const item = COUPONS.find(c => c.id === button.dataset.coupon);
        if (state.stars < item.cost || state.coupons.includes(item.id)) return;
        update(s => {
          if(s.stars<item.cost||s.coupons.includes(item.id))return;
          s.stars -= item.cost;
          s.coupons.push(item.id);
        });
        sound("stamp");
        tickets(item.id);
        list.querySelector(".print-stamp").focus({ preventScroll: true });
      };
    });
  }
  tickets();
  return off;
}

function showCalendar({ body }) {
  let renderedDay;
  function render() {
    const { days, until, anniversary, monthly } = calendarInfo();
    if (renderedDay === days && days !== 0) return;
    renderedDay = days;
    if (days === null) {
      body.innerHTML = '<p role="alert">Tanggal jadian belum valid. Periksa format YYYY-MM-DD di konfigurasi.</p>';
      return;
    }
    const date = new Date(CONFIG.tanggalJadian + "T00:00:00Z")
      .toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    const greeting = days === 1 ? "Hari pertama kita!" :
      anniversary ? "Selamat hari jadi!" : monthly ? "Hari jadi bulanan kita!" :
      `${until} hari lagi ${days ? "menuju hari jadi bulanan" : "menuju hari pertama kita"}`;
    body.innerHTML = `<div class="date-page">
      <span>${escapeHTML(CONFIG.namaCowok)} ${icon("heart", 19)} ${escapeHTML(CONFIG.namaCewek)}</span>
      <h3>${days ? "Hari ke-" + days : "Menanti hari pertama"}</h3>
      <p>${days ? "Sejak " : "Mulai "}${date}</p>
      ${monthly ? `<div class="balloons" aria-hidden="true"><i></i><i></i></div>` : ""}
    </div>
    <p class="greeting">${greeting}</p>
    ${CONFIG.tanggalJadianContoh ? '<p class="sample-date">Masih pakai tanggal contoh. Ubah <code>tanggalJadian</code> di <code>js/config.js</code> untuk menghitung hari kalian.</p>' : ""}`;
  }
  render();
  return subscribe(render);
}

function showRadio({ body, getPhase }) {
  const notes = mediaList(CONFIG.voiceNotes);
  body.innerHTML = `
    <div class="audio-options">
      <button class="option" data-volume></button>
      <button class="option" data-ambient></button>
    </div>
    <p class="panel-center" data-sound-info role="status"></p>
    <h3>Pesan suara</h3>
    ${!notes.length ? `<div class="blank-media">${icon("radio", 40)} Pesan suara belum tersedia</div>` :
      `<div class="recordings">${notes.map((note, i) => `
        <article>
          <button class="option" data-track="${i}"></button>
          <div>
            <strong>${escapeHTML(note.caption || "Pesan " + (i + 1))}</strong>
            <span role="status">Siap diputar</span>
            <progress max="1" value="0" aria-label="Progres rekaman ${i + 1}"></progress>
          </div>
        </article>`).join("")}</div>`}`;

  const volume = body.querySelector("[data-volume]");
  const ambient = body.querySelector("[data-ambient]");
  const info = body.querySelector("[data-sound-info]");
  const tracks = body.querySelectorAll("[data-track]");
  const supported = Boolean(window.AudioContext || window.webkitAudioContext);
  let active;
  function trackButton(button, action = "Putar") {
    button.innerHTML = icon(action === "Jeda" ? "pause" : "play");
    const label = notes[button.dataset.track].caption || "pesan " + (+button.dataset.track + 1);
    button.setAttribute("aria-label", action + " " + label);
  }
  function reflect() {
    volume.innerHTML = `${icon(state.muted ? "mute" : "sound")} Suara ${state.muted ? "mati" : "aktif"}`;
    volume.setAttribute("aria-pressed", !state.muted);
    ambient.innerHTML = `${icon("radio")} Ambien ${state.ambient ? "aktif" : "mati"}`;
    ambient.setAttribute("aria-pressed", state.ambient);
    ambient.disabled = !supported;
    info.textContent = !supported ? "Suara ambien tidak didukung di browser ini." :
      state.muted ? "Semua suara dibisukan. Aktifkan suara untuk mendengarkan." :
      state.ambient ? "Suasana kamar mengikuti jendela · " + phases.find(([key]) => key === getPhase())[2] :
      "Aktifkan ambien untuk mendengar suasana kamar.";
    if (active) {
      active.muted = state.muted;
      if (state.muted) active.pause();
    }
    tracks.forEach(button => { button.disabled = state.muted; });
  }
  volume.onclick = () => {
    update(s => { s.muted = !s.muted; });
    sound("pop");
  };
  ambient.onclick = () => {
    update(s => {
      s.ambient = !s.ambient;
      if (s.ambient) s.muted = false;
    });
  };
  function stop() {
    const old = active;
    active = null;
    if (!old) return;
    old.pause();
    old.removeAttribute("src");
    old.load();
  }
  function time(t) {
    return Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  }
  tracks.forEach((button, i) => {
    const status = button.parentElement.querySelector("[role=status]");
    const bar = button.parentElement.querySelector("progress");
    let recording;
    trackButton(button);
    button.onclick = async () => {
      if (state.muted) return;
      if (recording && recording === active && !recording.paused) {
        recording.pause();
        return;
      }
      if (!recording || active !== recording) {
        stop();
        tracks.forEach(other => {
          const row = other.parentElement;
          trackButton(other);
          row.querySelector("[role=status]").textContent = "Siap diputar";
          row.querySelector("progress").value = 0;
        });
        recording = new Audio(notes[i].src);
        active = recording;
      }
      const playing = recording;
      const current = () => active === playing;
      const failed = () => {
        if (!current()) return;
        stop();
        status.textContent = "Gagal memutar. Ketuk untuk mencoba lagi.";
        trackButton(button, "Coba lagi");
      };
      const loading = () => {
        if (current()) status.textContent = "Memuat pesan...";
      };
      loading();
      trackButton(button, "Jeda");
      playing.onwaiting = loading;
      playing.onerror = failed;
      playing.onplaying = () => {
        if (!current()) return;
        status.textContent = "Sedang diputar";
        trackButton(button, "Jeda");
      };
      playing.onpause = () => {
        if (!current()) return;
        status.textContent = "Dijeda · " + time(playing.currentTime);
        trackButton(button, "Lanjutkan");
      };
      playing.ontimeupdate = () => {
        if (current() && Number.isFinite(playing.duration) && playing.duration > 0) {
          bar.value = playing.currentTime / playing.duration;
        }
      };
      playing.onended = () => {
        if (!current()) return;
        status.textContent = "Selesai · " + time(playing.currentTime);
        trackButton(button, "Putar ulang");
      };
      try {
        await playing.play();
      } catch (error) {
        if (error.name !== "AbortError") failed();
      }
    };
  });
  reflect();
  const unsubscribe = subscribe(reflect);
  return () => { unsubscribe(); stop(); };
}

function showCloset({ body }) {
  const owned = CATALOG.filter(item => state.owned.includes(item.id));
  const hats = [...HATS, ...owned.filter(item => item.category === "accessory")];
  const walls = [...WALLS, ...owned.filter(item => item.category === "theme")];
  body.innerHTML = `
    <div class="fitting-room"><div class="pet-preview"></div></div>
    <h3>Pakaian di rumah</h3>
    <div class="button-pair"><button class="option" data-outfit="day">Baju santai</button><button class="option" data-outfit="sleep">Piyama</button></div>
    <h3>Aksesori ${mascotName}</h3>
    <div class="hanger">${hats.map(item => `
      <button class="option" data-wear="${item.id}">${item.category ? itemArt(item,54) : doodle(item.id)}${escapeHTML(item.name)}</button>`).join("")}</div>
    <h3>Warna dinding</h3>
    <div class="paints">${walls.map(wall => `
      <button class="option" data-paint="${wall.id}"><span style="background:${wall.color}"></span>${escapeHTML(wall.name)}</button>`).join("")}</div>
    <p class="panel-center">Langsung tersimpan. Ketuk lagi untuk melepas aksesori.</p>
    <button class="option wide" data-panel="shop">${icon("shop")} Lihat koleksi toko</button>`;
  const wardrobe = body.querySelectorAll("[data-wear]");
  const paints = body.querySelectorAll("[data-paint]");
  function reflect() {
    body.querySelector(".pet-preview").innerHTML = mascotSVG({...state,sleeping:false});
    for (const b of body.querySelectorAll("[data-outfit]")){
      b.setAttribute("aria-pressed",b.dataset.outfit===(state.outfit||"day"));
      b.onclick=()=>{update(s=>{s.outfit=b.dataset.outfit;});sound("pop");reflect();};
    }
    body.querySelector(".fitting-room").style.backgroundColor = walls.find(w => w.id === state.wall)?.color || WALLS[0].color;
    wardrobe.forEach(button => button.setAttribute("aria-pressed", state.accessories.includes(button.dataset.wear)));
    paints.forEach(button => button.setAttribute("aria-pressed", state.wall === button.dataset.paint));
    if (storageError) body.querySelector(".panel-center").textContent = storageError;
  }
  wardrobe.forEach(button => {
    button.onclick = () => {
      const id = button.dataset.wear;
      update(s => wearAccessory(s,id));
      sound("pop");
      reflect();
    };
  });
  paints.forEach(button => {
    button.onclick = () => {
      update(s => { s.wall = button.dataset.paint; });
      sound("pop");
      reflect();
    };
  });
  reflect();
}

const views = {
  heart: showTogether,
  bed: showBed, food: showFood, window: showWindow,
  arcade: showArcade, shelf: showShelf, mail: showMail,
  calendar: showCalendar, radio: showRadio, closet: showCloset,
  shop: showShop, journal: showJournal, redeem: showRedeem,
};

export function createPanels({ pet, getPhase }) {
  const panel = document.querySelector("#panel");
  panel.setAttribute("aria-labelledby", "panel-title");
  let dispose;
  function close() {
    if (panel.open) panel.close();
    dispose?.();
    dispose = null;
    panel.replaceChildren();
  }
  function open(id) {
    if (!Object.hasOwn(views, id)) return;
    if (panel.open) close();
    panel.dataset.sheet = id;
    panel.dataset.phase = getPhase();
    panel.innerHTML = `<div class="panel-head">
      ${icon(id, 26)}
      <h2 id="panel-title">${titles[id]}</h2>
      <button class="panel-close" aria-label="Tutup" autofocus>${icon("close", 20)}</button>
    </div><div class="panel-body"></div>`;
    panel.querySelector(".panel-close").onclick = close;
    const body = panel.querySelector(".panel-body");
    const destroy = views[id]({ body, pet, getPhase, close });
    const unsubscribe = subscribe(() => { panel.dataset.phase = getPhase(); });
    dispose = () => { unsubscribe(); destroy?.(); };
    panel.showModal();
  }
  panel.addEventListener("cancel", event => { event.preventDefault(); close(); });
  panel.addEventListener("close", () => { if (!panel.open && dispose) close(); });
  panel.addEventListener("click", event => {
    if (event.target !== panel) return;
    const box = panel.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) close();
  });
  return { open, close };
}
