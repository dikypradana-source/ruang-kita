import { CATALOG, HATS, slotFor } from "../data/catalog.js";
import { update } from "./state.js";
import { record } from "./progression.js";

export const itemById = id => CATALOG.find(item => item.id === id);
export const isWorn = (s, item) => item.category === "theme" ? s.wall === item.id
  : item.category === "accessory" ? s.accessories.includes(item.id)
  : item.category === "furniture" && s.furniture.includes(item.id);

export function wearAccessory(s, id) {
  const slot = slotFor(id);
  if (!slot || !(s.owned.includes(id) || HATS.some(item => item.id === id))) return;
  const remove = s.accessories.includes(id);
  s.accessories = s.accessories.filter(old => slotFor(old) !== slot);
  if (!remove) s.accessories.push(id);
}

function toggle(s, item) {
  const { id, category } = item;
  if (category === "accessory") wearAccessory(s, id);
  if (category === "theme") s.wall = s.wall === id ? "linen" : id;
  if (category === "furniture") {
    if (s.furniture.includes(id)) s.furniture = s.furniture.filter(x => x !== id);
    else {
      s.furniture.push(id);
      record(s, "install");
    }
  }
}

// Pemeriksaan harga, pemotongan saldo dan kepemilikan dalam satu penyimpanan.
export function purchase(id) {
  return update(s => {
    const item = itemById(id);
    if (!item || s.owned.includes(id) || s[item.currency] < item.price) return false;
    s[item.currency] -= item.price;
    if (item.category === "food") s.stock[id] = (s.stock[id] ?? 0) + 1;
    else {
      s.owned.push(id);
      toggle(s, item);
    }
    record(s, "purchase");
    return true;
  });
}

export function toggleOwned(id) {
  return update(s => {
    const item = itemById(id);
    if (!item || !s.owned.includes(id)) return false;
    toggle(s, item);
    return true;
  });
}

export const ROLL_COST = 50;
export const REFUND = 20;
const groups = ["accessory", "theme", "food", "card"];

// Kartu harian tetap sama sampai tengah malam WIB, meski mesin dibuka ulang.
const messages = [
  "Kamu boleh berhenti sebentar. Rehat juga bagian dari merawat diri.",
  "Hal kecil yang kamu lakukan hari ini berarti buat seseorang.",
  "Pelan-pelan juga sampai. Hari ini cukup ambil satu langkah dulu.",
  "Ada ruang buat semua perasaanmu di sini.",
  "Kamu layak disayang di hari yang menyenangkan maupun di hari yang berat.",
  "Satu kesalahan nggak menghapus semua yang sudah kamu usahakan.",
  "Hari ini, coba bicara pada diri sendiri selembut kamu bicara pada orang tersayang.",
];
export function cardMessage(day) {
  return messages[((day % messages.length) + messages.length) % messages.length];
}

// Hadiah disimpan sebelum animasi agar menutup panel tidak menghilangkan kapsul.
export function rollCapsule(payment, random = Math.random) {
  return update(s => {
    if (payment === "tickets" && s.tickets > 0) s.tickets--;
    else if (payment === "coins" && s.coins >= ROLL_COST) s.coins -= ROLL_COST;
    else return null;

    const category = groups[Math.floor(random() * groups.length)];
    const day = s.journal.day;
    let id, duplicate;
    if (category === "card") {
      duplicate = s.cards.includes(day);
      if (!duplicate) s.cards.unshift(day);
    } else {
      const pool = CATALOG.filter(item => item.category === category);
      id = pool[Math.floor(random() * pool.length)].id;
      duplicate = s.owned.includes(id) || s.stock[id] > 0;
      if (!duplicate) {
        if (category === "food") s.stock[id] = 1;
        else s.owned.push(id);
      }
    }
    if (duplicate) s.coins += REFUND;
    record(s, "gacha");
    s.lastPrize = { category, id: id ?? null, day, duplicate };
    return s.lastPrize;
  });
}
