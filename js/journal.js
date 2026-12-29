import { CONFIG } from "./config.js";
import { state, subscribe, update, storageError } from "./state.js";
import { sound } from "./audio.js";
import { burst } from "./effects.js";
import { icon } from "./room-svg.js";
import {
  BADGES, CHECKINS, CHEST, MISSIONS, chestReady, claimCheckin, claimChest, freezeReady, redeem,
} from "./progression.js";

const tabs = [["missions", "Misi"], ["checkin", "Check-in"], ["badges", "Lencana"]];
const medalIcons = {
  night: "moon", bonk: "arcade", feed: "food", install: "window",
  gacha: "star", note: "mail", arcade: "energi", streak: "heart",
};
const rewards = [
  ["coins", "coin", "Koin Emas"], ["stars", "star", "Bintang Kenangan"],
  ["tickets", "ticket", "Tiket Gacha"],
];

function giftLabel(gift) {
  return rewards.filter(([key]) => Number(gift[key]) > 0)
    .map(([key, id, name]) => `<span>${icon(id, 21)} +${Number(gift[key])} ${name}</span>`).join("");
}

function medal(badge) {
  return `<span class="merit-art">
    <svg aria-hidden="true" viewBox="0 0 54 62" width="54" height="62" stroke="#724633" stroke-width="1.8" stroke-linejoin="round">
      <path d="m13 32-6 26 10-4 7 7 5-23M40 32l6 26-10-4-7 7-5-23" fill="#dc7259"/>
      <path d="m19 44-2 8m17-8 2 8" stroke="#ffc896" stroke-width="3"/>
      <circle cx="27" cy="25" r="23" fill="#faba5d"/>
      <circle cx="27" cy="24" r="19" fill="#fff1b7"/>
      <circle cx="27" cy="24" r="16" fill="none" stroke="#d69951" stroke-dasharray="2 3" stroke-width="1.3"/>
    </svg>${icon(medalIcons[badge.id], 22)}
  </span>`;
}

function treasure(open) {
  return `<svg aria-hidden="true" class="journal-chest" viewBox="0 0 152 120" width="128" height="100" fill="none" stroke="#6e412b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="74" cy="105" rx="63" ry="9" fill="#8e553433" stroke="none"/>
    <path d="M23 58h104v36q0 8-8 8H31q-8 0-8-8Z" fill="#ad623d"/>
    <path d="M28 69h94v25H28Z" fill="#db8758"/>
    <path d="M36 81h80m-60 9q-4-3-11-1m43-14h9" stroke="#af5c3a"/>
    <path d="M26 61h13v39H26Zm85 0h13v39h-13Z" fill="#ffe29b"/>
    <g transform="${open ? "translate(0 -15) rotate(-8 34 43)" : "translate(0 0)"}">
      <path d="M21 61V50q0-23 24-23h60q24 0 24 23v11Z" fill="#de7656"/>
      <path d="M26 42h99m-88-7h34" stroke="#ffab7c"/>
      <path d="M24 57V45q0-20 22-18-9 4-9 19v10Zm87-1V46q0-15-9-19 23-2 23 18v12Z" fill="#ffd879"/>
    </g>
    ${open ? `<path d="M22 58h108L125 41 23 49Z" fill="#744931"/>
      <g fill="#f8c456"><circle cx="38" cy="50" r="13"/><circle cx="59" cy="48" r="14"/><circle cx="108" cy="44" r="15"/></g>
      <path d="M72 34 101 20l5 9q-7 5 4 9l4 8-29 15-4-8q7-6-5-10Z" fill="#a4caa1"/>
      <path d="m86 38 10-5m-7 10 10-5" stroke="#506a50"/>
      <path d="M58 4v12m-6-6h12M15 17v9m-5-4h10" stroke="#a35838"/>` : ""}
    <rect x="19" y="55" width="112" height="12" rx="4" fill="#ffcf65"/>
    <rect x="62" y="52" width="26" height="27" rx="5" fill="#ffdf8b"/>
    <path d="M75 72c-15-9-5-16 0-10 5-6 15 1 0 10Z" fill="#dc7354" stroke-width="2"/>
    <path d="M32 75v1m85-1v1M32 93v1m85-1v1" stroke-width="4"/>
    <g transform="rotate(14 126 85)">
      <circle cx="126" cy="90" r="15" fill="#ffca5a"/>
      <circle cx="126" cy="90" r="11" fill="#ffe4a1" stroke="#c27a3c" stroke-width="2"/>
      <path d="M126 85v10" stroke-width="4"/>
    </g>
  </svg>`;
}

function gauge(value, goal) {
  return `<div class="journey-bar">
    <span aria-hidden="true"><i style="width:${100 * value / goal}%"></i></span>
    <b>${value}/${goal}</b>
  </div>`;
}

function missionPage(j) {
  const ready = chestReady(j);
  return `<section class="daily-gift">
      ${treasure(j.opened)}
      <div><h3>Peti Harian</h3><div class="journal-gifts">${giftLabel(CHEST)}</div></div>
    </section>
    <ul class="quest-list">${MISSIONS.map(m => {
      const value = j.daily[m.id];
      return `<li>
        <span class="quest-art">${icon(m.icon, 22)}</span>
        <div><strong data-goal="${m.id}"></strong>${gauge(value, m.goal)}</div>
        ${value === m.goal ? icon("check", 20) : ""}
      </li>`;
    }).join("")}</ul>
    <button class="primary wide" data-claim="chest" ${ready ? "" : "disabled"}>
      ${j.opened ? "Peti sudah dibuka" : ready ? "Buka Peti Harian" : "Selesaikan ketiga misi"}
    </button>
    <p class="journal-tip">Misi baru setiap pukul 00.00 WIB.</p>`;
}

function checkinPage(j) {
  const done = j.lastCheckin === j.day;
  const completed = done ? (j.streak - 1) % 7 + 1 : j.streak % 7;
  const protectedToday = j.frozenDay === j.day - 1;
  return `<h3 class="journal-title">${j.streak ? `Streak ${j.streak} hari` : "Hari pertama kita"}</h3>
    <p class="journal-tip">Setiap tujuh kali check-in, kamu dapat satu Bintang Kenangan.</p>
    <ol class="weekly-stamps">
      ${CHECKINS.map((gift, i) => {
        const checked = i < completed;
        const active = !done && i === completed;
        return `<li class="${checked ? "checked" : active ? "active" : ""}" ${active ? 'aria-current="step"' : ""}>
          <span>Hari ${i+1}</span>
          <b>${icon(gift.stars ? "star" : "coin", 23)}${gift.stars ?? gift.coins}
            <span class="sr-only">${gift.stars ? "bintang" : "koin"}</span>
          </b>
          ${checked ? `<span class="stamp-check">${icon("check", 14)}<span class="sr-only">Diambil</span></span>` : ""}
        </li>`;
      }).join("")}
    </ol>
    <button class="primary wide" data-claim="checkin" ${done ? "disabled" : ""}>
      ${done ? "Sudah check-in hari ini" : `Check-in hari ke-${completed+1}`}
    </button>
    <div class="frozen-charm">
      <svg width="39" height="48" viewBox="0 0 40 50" stroke="#456555" stroke-width="2.1" fill="none" aria-hidden="true" stroke-linecap="round">
        <path d="M20 11Q6 0 15 2q5 2 5 9 1-9 7-9 5 3-7 9Z"/>
        <path fill="#c6e1c4" stroke-linejoin="round" d="M5 20 20 10l15 10v23q-15 8-30 0Z"/>
        <path d="M20 19v21m-9-16 18 11m-18 0 18-11M17 21l3 3 3-3m-6 17 3-3 3 3"/>
      </svg>
      <div><strong>Jimat Beku Streak · ${freezeReady(j) ? "1 tersedia" : "Terpakai"}</strong>
        <p>${protectedToday ? "Jimat menyelamatkan streak kemarin. " : ""}Jimat otomatis menjaga streak jika kamu melewatkan satu hari. Diisi ulang tiap Senin WIB.</p>
      </div>
    </div>`;
}

function badgePage(j) {
  return `<h3 class="journal-title">${j.badges.length} dari ${BADGES.length} lencana terbuka</h3>
    <ul class="quest-list badge-page">${BADGES.map(b => {
      const done = j.badges.includes(b.id);
      return `<li data-medal="${b.id}" class="${done ? "awarded" : "locked"}">
        ${medal(b)}
        <div>
          <strong>${b.name}</strong>
          <small></small>
          ${gauge(Math.min(j.scores[b.id], b.goal), b.goal)}
        </div>
        ${icon(done ? "check" : "lock", 19)}
        <span class="sr-only">${done ? "Terbuka" : "Terkunci"}</span>
      </li>`;
    }).join("")}</ul>`;
}

export function showJournal({ body }) {
  const pages = { missions: missionPage, checkin: checkinPage, badges: badgePage };
  body.innerHTML = `<div class="journal-tabs" role="tablist" aria-label="Jurnal">
      ${tabs.map(([id, title]) => `<button class="option" role="tab" id="tab-${id}"
        data-journal="${id}" aria-controls="journal-page">${title}</button>`).join("")}
    </div>
    <div id="journal-page" role="tabpanel"></div>
    <div class="journal-feedback" role="status" tabindex="-1"></div>`;
  const page = body.querySelector("#journal-page");
  const buttons = [...body.querySelectorAll("[data-journal]")];
  const feedback = body.querySelector(".journal-feedback");
  let tab = "missions";
  let displayed = "";
  function reflect() {
    const j = state.journal;
    const signature = tab + JSON.stringify(j);
    if (signature === displayed) return;
    displayed = signature;
    feedback.replaceChildren();
    buttons.forEach(btn => {
      const name = btn.dataset.journal;
      const selected = tab === name;
      const pending = name === "checkin" ? j.lastCheckin !== j.day : name === "missions" && chestReady(j);
      btn.tabIndex = selected ? 0 : -1;
      btn.setAttribute("aria-selected", selected);
      btn.classList.toggle("claimable", pending);
      btn.setAttribute("aria-label", btn.textContent + (pending ? ", hadiah tersedia" : ""));
    });
    page.setAttribute("aria-labelledby", "tab-" + tab);
    page.innerHTML = pages[tab](j);
    for (const mission of MISSIONS) {
      const title = page.querySelector('[data-goal="' + mission.id + '"]');
      if (title) title.textContent = mission.title;
    }
    for (const badge of BADGES) {
      const hint = page.querySelector('[data-medal="' + badge.id + '"] small');
      if (hint) hint.textContent = badge.hint;
    }
    const action = page.querySelector("[data-claim]");
    if (!action) return;
    action.onclick = () => {
      let gift;
      update(s => { gift = tab === "missions" ? claimChest(s) : claimCheckin(s); });
      if (!gift) {
        feedback.textContent = "Hadiah ini belum tersedia atau sudah diambil.";
      } else {
        feedback.innerHTML = `<div class="journal-gifts">${giftLabel(gift)}</div>`;
        if (storageError) feedback.append(storageError);
        sound("coin");
      }
      feedback.focus({ preventScroll: true });
      feedback.scrollIntoView({ block: "nearest" });
    };
  }
  function switchTo(i) {
    tab = tabs[i][0];
    reflect();
    body.scrollTop = 0;
    buttons[i].focus({ preventScroll: true });
  }
  buttons.forEach((btn,i) => {
    btn.onclick = () => switchTo(i);
    btn.onkeydown = event => {
      const idx = { ArrowLeft: (i+2)%3, ArrowRight: (i+1)%3, Home: 0, End: 2 }[event.key];
      if (!Number.isInteger(idx)) return;
      event.preventDefault();
      switchTo(idx);
    };
  });
  reflect();
  return subscribe(reflect);
}

function envelope(open) {
  return `<svg class="secret-envelope" viewBox="0 0 144 118" width="144" height="118" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"
    fill="none" stroke="#774731" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="73" cy="105" rx="66" ry="8" stroke="none" fill="#8e553433"/>
    <g transform="rotate(-6 72 75)">
      <path d="M17 48 68 12q4-3 8 0l51 36v47H17Z" fill="#e5a467"/>
      <rect x="31" y="${open ? "8" : "29"}" rx="5" width="82" height="64" fill="#fff8dd"/>
      <path d="M44 39h53M44 48h47M44 57h30" stroke="#bd8f66" stroke-width="2"/>
      ${open ? '<path d="M72 32Q51 18 64 16q5-1 8 5 4-8 11-4 6 6-11 15Z" fill="#e27a63"/>' : ""}
      <path d="M17 44 72 78l55-34v54q0 5-5 5H22q-5 0-5-5Z" fill="#f3be75"/>
      <path d="m18 100 47-34q7-5 14 0l47 34Z" fill="#ffda96"/>
      <circle cx="72" cy="71" r="15" fill="#da6e55"/>
      <path d="M72 79c-18-13-4-20 0-12 5-8 18-1 0 12Z" fill="#fff2ba"/>
    </g>
    <path d="M18 14v15M10 22h16M119 11v13m-6-7h12" stroke="#b26947"/>
  </svg>`;
}

import {token,request} from "./cloud.js";
export function showRedeem({ body }) {
  function letter(code, fresh) {
    const gift = state.letters[code] || CONFIG.redeemCodes[code];
    body.innerHTML = `<article class="secret-letter" aria-labelledby="letter-title" tabindex="-1">
      ${envelope(true)}<h3 id="letter-title"></h3><p class="letter-message"></p>
      <strong>${fresh ? "Hadiah untukmu" : "Sudah kamu terima"}</strong>
      <div class="journal-gifts">${giftLabel(gift)}</div>
    </article>
    <button class="secondary wide" data-letter-back>Kembali ke kode rahasia</button>`;
    const card = body.querySelector("article");
    card.querySelector("h3").textContent = gift.title;
    card.querySelector("p").textContent = gift.message;
    if (storageError) card.append(storageError);
    body.scrollTop = 0;
    card.focus({ preventScroll: true });
    if (fresh) burst("confetti", card);
    body.querySelector("[data-letter-back]").onclick = () => {
      menu();
      body.querySelector("input").focus();
    };
  }

  function menu() {
    body.innerHTML = `<form class="secret-form">
        ${envelope(false)}
        <label for="secret-input">Kode rahasia</label>
        <input id="secret-input" name="code" placeholder="Masukkan kode" maxlength="64" autocomplete="off"
          autocapitalize="characters" spellcheck="false" aria-describedby="secret-result">
        <p id="secret-result" role="status"></p>
        <button class="primary wide">Tukar kode</button>
      </form>
      <div class="secret-history"></div>`;
    const history = body.querySelector(".secret-history");
    function library() {
      const letters = state.redeemed.filter(code => Object.hasOwn(CONFIG.redeemCodes, code)||Object.hasOwn(state.letters,code));
      history.innerHTML = letters.length ? "<h3>Surat yang sudah dibuka</h3>" : "";
      for (const code of letters) {
        const read = document.createElement("button");
        read.className = "option";
        read.innerHTML = icon("mail", 22);
        read.append((state.letters[code]||CONFIG.redeemCodes[code]).title);
        read.onclick = () => letter(code, false);
        history.append(read);
      }
    }
    const form = body.querySelector("form");
    const input = form.querySelector("input");
    const feedback = form.querySelector("#secret-result");
    input.oninput = () => {
      feedback.textContent = "";
      input.removeAttribute("aria-invalid");
    };
    form.onsubmit = async e => {
      e.preventDefault();
      if(input.disabled)return;
      const code=input.value.trim().toUpperCase();
      let result;
      if(token() && code && !state.redeemed.includes(code)){
        input.disabled=true;
        feedback.textContent="Memeriksa kode...";
        try{
          const id=update(s=>s.claimId??=crypto.randomUUID());
          const {gift}=await request({action:"redeem",code,id});
          update(s=>{
            result=redeem(s,code,{[code]:gift});
            s.letters[code]=gift;
          });
        }catch{
          result={error:"Periksa kode dan koneksi. Kode mungkin sudah dipakai."};
        }
        input.disabled=false;
        if(!body.isConnected)return;
      }else update(s => { result = redeem(s,code); });
      if (result.error) {
        feedback.textContent = result.error;
        input.setAttribute("aria-invalid", true);
        input.focus();
        library();
        return;
      }
      sound("chime");
      letter(result.code, true);
    };
    library();
  }
  menu();
  return () => body.replaceChildren();
}

// Toast mengikuti dialog teratas agar tetap terbaca ketika panel dibuka atau ditutup.
export function watchBadges() {
  const known = new Set(state.journal.badges);
  const pending = [];
  const toast = document.createElement("div");
  toast.className = "medal-toast";
  toast.setAttribute("role", "status");
  let timer;
  const place = () => {
    const host = document.querySelector("dialog[open]") || document.body;
    if (toast.parentElement !== host) host.append(toast);
  };
  const observer = new MutationObserver(place);
  function showNext() {
    observer.disconnect();
    toast.remove();
    timer = null;
    const badge = pending.shift();
    if (!badge) return;
    place();
    for (const dialog of document.querySelectorAll("dialog")) {
      observer.observe(dialog, { attributes: true, attributeFilter: ["open"], childList: true });
    }
    toast.innerHTML = `${medal(badge)}<div>Lencana terbuka<strong>${badge.name}</strong></div>`;
    sound("chime");
    timer = setTimeout(showNext, 2800);
  }
  const stop = subscribe(s => {
    for (const badge of BADGES) {
      if (known.has(badge.id) || !s.journal.badges.includes(badge.id)) continue;
      known.add(badge.id);
      pending.push(badge);
    }
    if (!timer && pending.length) showNext();
  });
  return () => {
    clearTimeout(timer);
    observer.disconnect();
    toast.remove();
    stop();
  };
}

