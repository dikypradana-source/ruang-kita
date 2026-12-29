import { state, storageError, subscribe } from "../state.js";
import { cardMessage, itemById, isWorn, toggleOwned, rollCapsule, ROLL_COST, REFUND } from "../inventory.js";
import { wallet, escapeHTML, boost } from "../shop.js";
import { itemArt } from "../item-art.js";
import { icon } from "../room-svg.js";
import { sound } from "../audio.js";

function capsule(x, y, angle, color) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <circle r="16" fill="#fff2d9"/>
    <path d="M-16 0a16 16 0 0 0 32 0Z" fill="${color}"/>
    <path d="M-10-6q2-4 6-5" stroke="white" stroke-width="3"/>
    <rect x="-16" y="-2" width="32" height="4" rx="2" fill="#ffe4bd" stroke-width="1.4"/>
  </g>`;
}

export function machine(size = 205) {
  const pile = [[84,57,-21],[116,57,32],[135,83,-11],[109,94,30],[76,91,-23],[65,72,-35],[98,74,12],[91,109,21],[124,110,-21]];
  return `<svg class="machine" width="${size}" height="${size}" viewBox="0 0 200 200"
    fill="none" stroke="#75412d" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <ellipse cx="100" cy="185" rx="80" ry="10" fill="#9e644936" stroke="none"/>
    <path d="M59 34Q30 80 62 121H138Q170 80 141 34Z" fill="#c2ded0"/>
    <g class="capsule-pile">${pile.map(([x,y,a],i)=>capsule(x,y,a,["#e77860","#ffbd58","#88ad95","#eba3a2"][i%4])).join("")}</g>
    <path d="M56 55Q50 65 52 78M144 57l2 7" stroke="#fffbeb" stroke-width="6"/>
    <path d="M58 23Q55-9 81 18H119Q145-9 142 23" fill="#ef9a73"/>
    <rect x="48" y="19" width="104" height="23" rx="10" fill="#e47b61"/>
    <path d="M59 25h29m25 0h28" stroke="#ffcda3"/>
    <circle cx="100" cy="29" r="16" fill="#ffdb84"/>
    <path d="M100 38Q84 27 93 24Q96 22 100 26Q105 20 110 25Q113 29 100 38Z" fill="#e56b56" stroke-width="2"/>
    <rect x="43" y="116" width="114" height="68" rx="13" fill="#dd755c"/>
    <rect x="39" y="111" width="122" height="13" rx="6" fill="#ffd181"/>
    <rect x="38" y="175" width="124" height="10" rx="5" fill="#f5b875"/>
    <g class="machine-dial">
      <circle cx="76" cy="149" r="20" fill="#fff0be"/>
      <rect x="60" y="143" width="32" height="12" rx="5" fill="#ffbe56" transform="rotate(-26 76 149)"/>
    </g>
    <path d="M107 165v-13a19 19 0 0 1 38 0v13Z" fill="#6d4638"/>
    <g class="capsule-out">${capsule(126,151,15,"#96b68b")}</g>
    <rect x="104" y="160" width="44" height="8" rx="4" fill="#ffb869"/>
  </svg>`;
}

const date = day => new Date(day*86400000).toLocaleDateString("id-ID",{timeZone:"UTC",day:"numeric",month:"long",year:"numeric"});

function prizeCard(prize) {
  const item = itemById(prize.id);
  const card = prize.category === "card" && Number.isSafeInteger(prize.day);
  if (!card && !item) return "";
  const text = card ? cardMessage(prize.day) : (item.category === "food"
    ? boost(item) + ". Cek stok di Meja Jajan."
    : item.description);
  const control = !card && item.category !== "food" ?
    `<button class="secondary" data-wear-prize>${isWorn(state,item)?"Lepas":"Pasang sekarang"}</button>` : "";
  return `<article class="won">
    ${card ? icon("heart",32) : itemArt(item,78)}
    <div><h3>${card ? "Afirmasi " + date(prize.day) : escapeHTML(item.name)}</h3>
    <p>${escapeHTML(text)}</p>
    ${prize.duplicate?`<b>Hadiah kembar. +${REFUND} koin kembali.</b>`:""}${control}</div>
  </article>`;
}

export function startGacha(container, onBack) {
  const root = document.createElement("section");
  root.className = "gacha";
  container.replaceChildren(root);
  let timer, busy = false, mode = "ready", signature;
  function render(force = false) {
    if (busy) return;
    const next = JSON.stringify([state.tickets,state.coins,state.lastPrize,state.wall,state.accessories,state.cards,mode]);
    if (!force && next === signature) return;
    signature = next;
    const reveal = mode === "prize";
    const cards = mode === "cards";
    const canPay = state.coins >= ROLL_COST;
    root.innerHTML = `<h3>Mesin Gacha Kapsul</h3>${wallet(true)}
      ${cards ? `<h4>Kartu afirmasi</h4>
        ${state.cards.map(day=>prizeCard({category:"card",day})).join("")}` :
        reveal ? `<div role="status">${prizeCard(state.lastPrize)}</div>` :
        `<div class="machine-stage">${machine()}</div>
         <p class="capsule-info" role="status">Topi dan aksesori, tema, camilan spesial, atau kartu afirmasi hari ini. Hadiah kembar mengembalikan ${REFUND} koin.</p>
         <div class="pay-options">
           <button data-pay="tickets" class="${state.tickets?"primary":"secondary"}" ${!state.tickets?"disabled":""}>${icon("ticket",21)} 1 tiket gratis</button>
           <button data-pay="coins" class="${state.tickets?"secondary":"primary"}" ${!canPay?"disabled":""}>${icon("coin",21)} ${ROLL_COST} koin</button>
         </div>
         ${!canPay && !state.tickets ? '<p class="gacha-hint">Selesaikan misi harian untuk mendapat tiket, atau kumpulkan koin di arcade.</p>':""}`}
      ${storageError ? '<p role="alert">'+escapeHTML(storageError)+'</p>' : ""}
      <div class="machine-nav">
        ${reveal||cards ? '<button class="primary wide" data-machine>Kembali ke mesin</button>':""}
        ${!reveal && !cards && state.lastPrize ? '<button class="option" data-last>Kapsul terakhir</button>' : ""}
        ${!cards && state.cards.length?`<button class="option" data-cards>Afirmasi (${state.cards.length})</button>`:""}
        <button class="option wide" data-return>${icon("left",17)} Kembali ke arcade</button>
      </div>`;
  }
  function change(next) {
    mode = next;
    render(true);
    root.querySelector("button:enabled")?.focus({preventScroll:true});
    container.scrollTop = 0;
  }
  function spin(payment) {
    busy = true;
    const prize = rollCapsule(payment);
    if (!prize) { busy = false; render(true); return; }
    root.classList.add("spinning");
    root.querySelectorAll("button").forEach(btn=>{ btn.disabled = true; });
    root.querySelector(".capsule-info").textContent = "Kapsulmu sedang berputar...";
    sound("boing");
    timer = setTimeout(()=>{
      busy = false;
      root.classList.remove("spinning");
      change("prize");
      sound(prize.duplicate ? "coin" : "chime");
    }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 40 : 1100);
  }
  root.onclick = e => {
    const button = e.target.closest("button");
    if (!button || button.disabled || busy) return;
    if (button.hasAttribute("data-return")) return onBack();
    if (button.hasAttribute("data-pay")) return spin(button.dataset.pay);
    if (button.hasAttribute("data-last")) return change("prize");
    if (button.hasAttribute("data-cards")) return change("cards");
    if (button.hasAttribute("data-wear-prize")) {
      toggleOwned(state.lastPrize.id);
      sound("pop");
      root.querySelector("[data-wear-prize]")?.focus({preventScroll:true});
      return;
    }
    change("ready");
  };
  render();
  const off = subscribe(()=>render());
  return () => { off(); clearTimeout(timer); root.remove(); };
}
