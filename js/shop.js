import { CATALOG } from "../data/catalog.js";
import { CONFIG } from "./config.js";
import { state, subscribe, storageError } from "./state.js";
import { icon } from "./room-svg.js";
import { sound } from "./audio.js";
import { itemArt } from "./item-art.js";
import { isWorn, itemById, purchase, toggleOwned } from "./inventory.js";

const departments = [
  ["food", "Jajan", "Makanan & Minuman", "food"],
  ["furniture", "Furnitur", "Furnitur Kamar", "bed"],
  ["accessory", "Aksesori", "Aksesori Berdua", "heart"],
  ["theme", "Tema", "Tema Dinding & Lantai", "window"],
];
const eater = () => state.selected === "diky" ? CONFIG.namaCowok : CONFIG.namaCewek;

export const escapeHTML = value => String(value ?? "").replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
export const boost = item => ({ lapar:"Kenyang", energi:"Energi", sayang:"Sayang", mood:"Mood" })[item.stat] + " +" + item.amount + "%";

export function wallet(withTickets = false) {
  return `<div class="balances">
    <span>${icon("coin",19)} ${state.coins} koin</span>
    <span>${withTickets ? icon("ticket",20) + " " + state.tickets + " tiket" : icon("star",19) + " " + state.stars + " bintang"}</span>
  </div>`;
}

function listing(item) {
  const { id, currency, price } = item;
  const food = item.category === "food";
  const owned = state.owned.includes(id);
  const count = state.stock[id] || 0;
  const active = isWorn(state, item);
  const unit = currency === "coins" ? "koin" : "bintang";
  const affordable = state[currency] >= price;
  const action = owned ? (active ? "Lepas" : "Pasang") : (affordable ? "Beli" : "Kurang");
  const value = affordable ? price : price - state[currency];
  const desc = food ? boost(item) + (count ? " · Stok " + count : "") : item.description;
  return `<article class="listing${active?" equipped":""}">
    <div class="artwork">${itemArt(item,68)}${active ? '<span>'+icon("check",16)+' Terpasang</span>' : ""}</div>
    <strong>${escapeHTML(item.name)}</strong>
    <small>${escapeHTML(desc)}</small>
    ${!owned && !affordable?`<small>Harga ${price} ${unit}</small>`:""}
    <button data-${owned?"equip":"buy"}="${id}" class="${owned ? "secondary" : "primary"}"
      aria-label="${action} ${escapeHTML(item.name)}${owned ? "" : ", " + value + " " + unit}"
      ${owned || affordable ? "" : "disabled"}>
      ${action} ${owned ? "" : icon(currency === "coins"?"coin":"star",18)+" "+value}
    </button>
    ${food && count?`<button class="option" data-taste="${id}" aria-label="Berikan ${escapeHTML(item.name)} ke ${escapeHTML(eater())}">Untuk ${escapeHTML(eater())}</button>`:""}
  </article>`;
}

export function showShop({ body, pet, close }) {
  let section = "food";
  body.innerHTML = `<div class="shop-head">
    <div class="shop-wallet"></div>
    <div class="shop-tabs" role="tablist" aria-label="Kategori toko">
      ${departments.map(([id,name,title,art])=>`<button role="tab" id="s-${id}" aria-label="${escapeHTML(title)}"
        data-category="${id}" aria-controls="goods">${icon(art,22)}${name}</button>`).join("")}
    </div>
  </div>
  <div id="goods" role="tabpanel"><h3></h3><div class="stock-list"></div></div>
  <p class="shop-result" role="status" hidden></p>`;
  const tabs = [...body.querySelectorAll("[data-category]")];
  const result = body.querySelector(".shop-result");
  let digest, timer;
  function tell(message) {
    clearTimeout(timer);
    result.hidden = false;
    result.textContent = storageError || message;
    timer = setTimeout(() => { result.hidden = true; }, 2600);
  }
  function render() {
    const next = JSON.stringify([section,state.selected,state.coins,state.stars,state.owned,state.stock,state.furniture,state.accessories,state.wall]);
    if (next === digest) return;
    digest = next;
    const y = body.scrollTop;
    const refocus = body.contains(document.activeElement) && document.activeElement.closest(".listing")?.querySelector("button");
    const id = refocus && (refocus.dataset.equip || refocus.dataset.buy);
    body.querySelector(".shop-wallet").innerHTML = wallet();
    tabs.forEach(tab => {
      const selected = tab.dataset.category === section;
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute("aria-selected", selected);
    });
    body.querySelector("#goods").setAttribute("aria-labelledby","s-" + section);
    body.querySelector("h3").textContent = departments.find(([id])=>id===section)[2];
    body.querySelector(".stock-list").innerHTML = CATALOG.filter(item=>item.category===section).map(listing).join("");
    if (id) {
      const btn = body.querySelector(`[data-buy="${id}"], [data-equip="${id}"]`);
      (btn && !btn.disabled ? btn : tabs.find(tab => tab.tabIndex === 0)).focus({preventScroll:true});
    }
    body.scrollTop = y;
  }
  function select(tab) {
    section = tab.dataset.category;
    result.hidden = true;
    render();
    body.scrollTop = 0;
    tab.focus({preventScroll:true});
    sound("pop");
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => select(tab);
    tab.onkeydown = e => {
      const positions = { ArrowLeft:(i+3)%4, ArrowRight:(i+1)%4, Home:0, End:3 };
      if (Object.hasOwn(positions,e.key)) {
        e.preventDefault();
        select(tabs[positions[e.key]]);
      }
    };
  });
  body.querySelector(".stock-list").onclick = e => {
    const btn = e.target.closest("button");
    if (!btn || btn.disabled) return;
    const { equip, buy, taste } = btn.dataset;
    const item = itemById(equip || buy || taste);
    if (!item) return;
    if (taste) {
      if (state.people[state.selected].sleeping) return tell(eater() + " masih tidur. Bangunkan dulu, ya.");
      if (pet.feed(item, state.selected)) close();
      else tell("Camilan sudah habis.");
      return;
    }
    const ok = buy ? purchase(buy) : toggleOwned(equip);
    if (!ok) return tell("Saldo atau koleksimu berubah. Coba lagi.");
    sound(buy ? "coin" : "pop");
    tell(item.name + (item.category==="food" ? " masuk ke Meja Jajan." :
      isWorn(state,item) ? " terpasang." : " dilepas."));
  };
  render();
  const off = subscribe(render);
  return () => { clearTimeout(timer); off(); };
}
