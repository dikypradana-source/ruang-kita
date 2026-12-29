import { CONFIG } from "./config.js";
import { rollDay, record } from "./progression.js";

import {token,request} from "./cloud.js";
const STORAGE_KEY = "ruang-kita.pet-berdua.v1";
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const listeners = new Set();
const initialStats = { lapar: 82, energi: 72, mood: 91, sayang: 68 };
const residents = ["diky", "ndut"];
const clamp = value => Math.min(100, Math.max(0, value));
const natural = (value, fallback) => Number.isSafeInteger(value) && value >= 0 ? value : fallback;

export let storageError = "";
let preserveOriginal = false;
let lastRaw;

function readStats(values, fallback = initialStats) {
  const stats = {};
  for (const key in initialStats) {
    const value = values?.[key];
    stats[key] = Number.isFinite(value) ? clamp(value) : fallback[key];
  }
  return stats;
}

function readPeople(saved = {}) {
  // Simpanan lama memberi titik awal yang sama, tanpa berbagi objek stat.
  const shared = readStats(saved.stats);
  return Object.fromEntries(residents.map(id => {
    const person = saved.people?.[id];
    return [id, {
      stats: readStats(person?.stats, shared),
      sleeping: typeof person?.sleeping === "boolean" ? person.sleeping : saved.sleeping === true,
    }];
  }));
}

function readLocal(raw) {
  const base = {
    garden:{stage:0,watered:0}, letters:{}, version: 2, lastSavedAt: Date.now(),
    selected: "diky", people: readPeople(),
    level: 1, xp: 0, coins: 0, stars: 5, wall: "linen", accessories: [],
    muted: false, ambient: false, preview: "auto", notes: [], coupons: [],
    tickets: 0, owned: [], furniture: [], stock: {}, redeemed: [], cards: [], lastPrize: null,
  };
  try {
    if (raw === undefined) raw = localStorage.getItem(STORAGE_KEY);
    lastRaw = raw;
  } catch {
    storageError = "Penyimpanan lokal tidak tersedia. Perubahan hanya berlaku di sesi ini.";
    return base;
  }
  if (raw === null) return base;
  try {
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== "object" || Array.isArray(saved) || saved.version > 2) {
      throw new Error("Format simpanan tidak didukung");
    }
    // Pertahankan kunci lama. Progres Gelombang 1 mendapat kolom baru lewat nilai bawaan.
    const next = { ...base, ...saved, version: 2, people: readPeople(saved) };
    if (!residents.includes(next.selected)) next.selected = base.selected;
    // Jangan panggil setter pasangan saat menerapkan perubahan dari tab lain.
    delete next.stats;
    delete next.sleeping;
    for (const key of ["lastSavedAt", "coins", "stars", "xp", "level", "tickets"]) {
      next[key] = natural(saved[key], base[key]);
    }
    next.level = Math.max(1, next.level);
    for (const key of ["accessories", "coupons", "notes", "owned", "furniture", "redeemed", "cards"]) {
      if (!Array.isArray(next[key])) next[key] = [];
    }
    next.stock = Object.fromEntries(Object.entries(next.stock ?? {}).filter(([,n]) => natural(n, 0) > 0));
    next.notes = next.notes.filter(note => note && typeof note.text === "string");
    if (!["auto", "morning", "sunset", "night", "rain"].includes(next.preview)) next.preview = "auto";
    return next;
  } catch {
    // Jangan menimpa progres yang belum dapat dibaca.
    preserveOriginal = true;
    storageError = "Simpanan lama tidak terbaca. Perubahan sesi ini belum disimpan.";
    return base;
  }
}

export const state = readLocal();
// API lama tetap terbaca di simpanan lokal dan saat menyebarkan state ke panel.
// Satu-satunya sumber nilai saat bermain adalah state.people.
Object.defineProperties(state, {
  stats: {
    enumerable: true,
    get() { return this.people[this.selected].stats; },
    set(values) { this.people[this.selected].stats = readStats(values, this.stats); },
  },
  sleeping: {
    enumerable: true,
    get() { return residents.every(id => this.people[id].sleeping); },
    set(value) { for (const id of residents) this.people[id].sleeping = Boolean(value); },
  },
});

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function persist() {
  if (preserveOriginal) return;
  try {
    const raw = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, raw);
    lastRaw = raw;
    storageError = "";
    scheduleSync();
  } catch {
    storageError = "Perubahan belum tersimpan. Periksa izin atau ruang penyimpanan browser.";
  }
}

// Baca perubahan tab lain sebelum memotong saldo atau menukar hadiah.
function refreshLocal() {
  if (preserveOriginal || storageError) return false;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw || raw === lastRaw) return false;
    const newer = readLocal(raw);
    if (preserveOriginal) return false;
    Object.assign(state, newer);
    rollDay(state);
    return true;
  } catch {
    return false;
  }
}

globalThis.addEventListener?.("storage", event => {
  if (event.key === STORAGE_KEY && refreshLocal()) {
    for (const fn of listeners) fn(state);
  }
});

function progress(now) {
  // Terapkan selisih waktu sebelum mengubah status tidur, termasuk setelah tab ditutup.
  const hours = Math.max(0, now - state.lastSavedAt) / HOUR;
  state.lastSavedAt = now;
  for (const id of residents) {
    const { stats, sleeping } = state.people[id];
    stats.lapar = clamp(stats.lapar - hours * (sleeping ? 2 : 5));
    stats.energi = clamp(stats.energi + hours * (sleeping ? 25 : -4));
    stats.mood = clamp(stats.mood - hours * (sleeping ? 1 : 3));
    stats.sayang = clamp(stats.sayang - hours);
  }
  // Stat nol hanya berarti butuh perhatian. Level, barang, dan pasangan tetap ada.
}

export function update(fn) {
  refreshLocal();
  const now = Date.now();
  progress(now);
  rollDay(state, now);
  const result = fn?.(state);
  for (const id of residents) {
    const { stats } = state.people[id];
    for (const key in initialStats) stats[key] = clamp(stats[key]);
  }
  persist();
  for (const fn of listeners) fn(state);
  return result;
}

export function tick() {
  update();
}

export function xpGoal(level) {
  return 60 + 10 * (level - 1);
}

// Satu aksi memberi XP dan progres misi sekali, meski keduanya menerima manfaat.
export function reward({
  xp = 0, coins = 0, stars = 0, target, stats = {}, partnerStats = {}, event, amount, consume,
} = {}) {
  return update(s => {
    const recipient = target ?? s.selected;
    if (recipient !== "both" && !residents.includes(recipient)) return false;
    if (consume) {
      const resting = recipient === "both"
        ? residents.some(id => s.people[id].sleeping)
        : s.people[recipient].sleeping;
      if (!natural(s.stock[consume], 0) || resting) return false;
      if (--s.stock[consume] === 0) delete s.stock[consume];
    }
    s.xp += natural(xp, 0);
    s.coins += natural(coins, 0);
    s.stars += natural(stars, 0);
    for (const id of residents) {
      const gains = recipient === "both" || id === recipient ? stats : partnerStats;
      for (const key in initialStats) {
        if (Number.isFinite(gains[key])) s.people[id].stats[key] += gains[key];
      }
    }
    while (s.xp >= xpGoal(s.level)) {
      s.xp -= xpGoal(s.level);
      s.level += 1;
      s.stars += 2;
    }
    if (event) record(s, event, amount);
    return true;
  });
}

// WIB tidak mengenal perubahan musim. Hitung tanggal sipil lewat UTC agar
// tanggal kalender tetap sama walaupun perangkat sedang berada di zona lain.
export function wibParts(now = Date.now()) {
  const date = new Date(Number(now) + 7 * HOUR);
  return {
    year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(),
    hour: date.getUTCHours(), minute: date.getUTCMinutes(),
  };
}

export function phaseNow(now = Date.now()) {
  const { hour } = wibParts(now);
  if (hour < 5 || hour >= 18) return "night";
  return hour >= 16 ? "sunset" : "morning";
}

export function calendarInfo(now = Date.now()) {
  const { year, month, day } = wibParts(now);
  const today = Date.UTC(year, month - 1, day);
  const start = new Date(CONFIG.tanggalJadian + "T00:00:00Z");
  if (!Number.isFinite(+start) || start.toISOString().slice(0, 10) !== CONFIG.tanggalJadian) {
    return { days: null, until: null, anniversary: false, monthly: false };
  }
  if (today < start) {
    return { days: 0, until: (start - today) / DAY, anniversary: false, monthly: false };
  }
  // Untuk tanggal 29–31, gunakan hari terakhir jika bulan tujuan lebih pendek.
  const inMonth = index => {
    const last = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();
    return Date.UTC(year, index, Math.min(start.getUTCDate(), last));
  };
  let next = inMonth(month - 1);
  if (next < today) next = inMonth(month);
  const monthly = today === next;
  return {
    days: 1 + (today - start) / DAY,
    until: (next - today) / DAY,
    anniversary: monthly && month === start.getUTCMonth() + 1,
    monthly,
  };
}

let timer;
let pending;
let lastSent;
let retryMs = 5000;

function scheduleSync(delay = 1000) {
  if (!token() || timer || pending || storageError) return;
  timer = setTimeout(syncToBackend, delay);
}

// Daftar eksplisit ini menjaga curhatan, draf, dan media tetap di perangkat.
function publicSnapshot() {
  const { version, lastSavedAt, stats, sleeping, level, xp, coins, stars, wall, accessories, coupons } = state;
  const { owned, furniture, stock, tickets, journal, redeemed, cards, lastPrize } = state;
  return JSON.stringify({ garden:state.garden, outfit:state.outfit, version, lastSavedAt, stats, sleeping,
    selected:state.selected, people:state.people, level, xp, coins, stars,
    wall, accessories, coupons, owned, furniture, stock, tickets, journal, redeemed, cards, lastPrize });
}

export async function syncToBackend() {
  clearTimeout(timer);
  timer = undefined;
  if (!CONFIG.gasEndpoint || storageError) return false;
  if (pending) return pending;
  const secret=token();
  if(!secret)return false;
  const note=state.notes.slice().reverse().find(n=>n.pending);
  const body = publicSnapshot();
  if (!note && lastSent === body) return true;
  pending = (async()=>{
    try{
      const result=await request({action:"sync",snapshot:JSON.parse(body),note,read:state.readReply},secret);
      if(token()!==secret)return false;
      const changed=(result.reply && result.reply.id!==state.reply?.id) ||
        (result.daily||"")!==(state.dailyMessage||"");
      if(note||changed)update(s=>{
        const saved=note&&s.notes.find(n=>n.at===note.at);
        if(saved)saved.pending=false;
        if(result.reply)s.reply=result.reply;
        s.dailyMessage=result.daily||"";
      });
      lastSent=body;
      return true;
    }catch{return false;}
  })();
  const sent = await pending;
  pending = undefined;
  if (!sent) {
    scheduleSync(retryMs);
    retryMs = Math.min(300_000, retryMs * 2);
  } else {
    retryMs = 5000;
    if (body !== publicSnapshot() || state.notes.some(n=>n.pending)) scheduleSync();
  }
  return sent;
}

tick();
