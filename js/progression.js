import { CONFIG } from "./config.js";

// Semua operasi di sini berjalan dalam satu perubahan state lokal.
const DAY = 86_400_000;
const WIB = 7 * 3_600_000;
const dayNumber = time => Math.floor((Number(time) + WIB) / DAY);
const week = day => Math.floor((day + 3) / 7); // Senin, 00.00 WIB
const games = ["bonk", "catcher", "memory", "gacha"];
const count = value => Number.isSafeInteger(value) && value > 0 ? value : 0;

export const MISSIONS = [
  { id: "pet", goal: 3, icon: "heart", title: "Beri perhatian atau pelukan" },
  { id: "feed", goal: 1, icon: "food", title: "Makan camilan bersama" },
  { id: "play", goal: 1, icon: "arcade", title: "Selesaikan satu gim arcade" },
];
export const CHEST = { coins: 40, tickets: 1 };
export const CHECKINS = [5, 10, 15, 20, 25, 30].map(coins => ({ coins })).concat({ stars: 1 });

export const BADGES = [
  { id: "night", name: "Penjaga Malam", goal: 1, hint: "Tidur bersama pukul 18.00–04.59 WIB." },
  { id: "bonk", name: "Master Bonk", goal: 25, hint: "Kumpulkan 25 pukulan tepat di Bonk Diky." },
  { id: "feed", name: "Sultan Kafe", goal: 10, hint: "Berikan 10 camilan." },
  { id: "install", name: "Arsitek Cinta", goal: 3, hint: "Pasang 3 perabot sekaligus." },
  { id: "gacha", name: "Kolektor Kapsul", goal: 5, hint: "Buka 5 kapsul gacha." },
  { id: "note", name: "Pengirim Rindu", goal: 1, hint: "Simpan satu curhatan di kotak surat." },
  { id: "arcade", name: "Penjelajah Arcade", goal: 3, hint: "Selesaikan 3 gim arcade berbeda." },
  { id: "streak", name: "Teman Setia", goal: 7, hint: "Capai streak check-in 7 hari." },
];

function checkBadges(j) {
  for (const { id, goal } of BADGES) {
    if (j.scores[id] >= goal && !j.badges.includes(id)) j.badges.push(id);
  }
}

export function freezeReady(j) {
  return j.frozenDay === null || week(j.frozenDay) !== week(j.day);
}

export function rollDay(s, now = Date.now()) {
  const today = dayNumber(now);
  if (!s.journal || typeof s.journal !== "object" || Array.isArray(s.journal)) s.journal = {};
  const j = s.journal;
  if (!Number.isInteger(j.day)) j.day = today;
  if (!Number.isInteger(j.lastCheckin)) j.lastCheckin = null;
  if (!Number.isInteger(j.frozenDay)) j.frozenDay = null;
  j.games = games.filter(id => Array.isArray(j.games) && j.games.includes(id));
  if (!Array.isArray(j.badges)) j.badges = [];
  j.streak = count(j.streak);
  j.opened = j.opened === true;
  for (const key of ["daily", "scores"]) {
    if (!j[key] || typeof j[key] !== "object" || Array.isArray(j[key])) j[key] = {};
  }
  for (const m of MISSIONS) j.daily[m.id] = Math.min(m.goal, count(j.daily[m.id]));
  for (const b of BADGES) j.scores[b.id] = count(j.scores[b.id]);

  // Simpan rekor saat migrasi tanpa membawa teks catatan ke jurnal.
  if (s.notes?.length) j.scores.note = Math.max(j.scores.note, 1);
  j.scores.arcade = j.games.length;
  j.scores.install = Math.max(j.scores.install, new Set(s.furniture ?? []).size);
  j.scores.streak = Math.max(j.scores.streak, j.streak);
  checkBadges(j);

  // Memundurkan jam perangkat tidak membuka klaim yang sudah diambil.
  if (today <= j.day) return;
  j.day = today;
  j.daily = { pet: 0, feed: 0, play: 0 };
  j.opened = false;
  if (!j.streak || j.lastCheckin === null || today - j.lastCheckin <= 1) return;

  // Jimat terpakai pada minggu tanggal yang terlewat, termasuk Minggu
  // sebelum Senin. Hari yang dilewati tidak menambah streak atau hadiah.
  const missed = today - 1;
  if (today - j.lastCheckin === 2 && (j.frozenDay === null || week(j.frozenDay) !== week(missed))) {
    j.frozenDay = missed;
  } else {
    j.streak = 0;
  }
}

export function record(s, event, amount = 1, now = Date.now()) {
  if (!s.journal) rollDay(s, now);
  const j = s.journal;
  const n = count(amount);
  if (event === "pet") j.daily.pet = Math.min(3, j.daily.pet + n);
  if (event === "feed") j.daily.feed = 1;
  if (games.includes(event)) {
    j.daily.play = 1;
    if (!j.games.includes(event)) j.games.push(event);
    j.scores.arcade = j.games.length;
  }
  if (["feed", "bonk", "note", "gacha", "purchase"].includes(event)) {
    j.scores[event] = count(j.scores[event]) + n;
  }
  if (event === "install") j.scores.install = Math.max(j.scores.install, new Set(s.furniture).size);
  if (event === "sleep") {
    const hour = new Date(Number(now) + WIB).getUTCHours();
    if (hour >= 18 || hour < 5) j.scores.night = 1;
  }
  checkBadges(j);
}

export function chestReady(j) {
  return !j.opened && MISSIONS.every(m => j.daily[m.id] >= m.goal);
}

export function dailyReady(s) {
  return s.journal.lastCheckin !== s.journal.day || chestReady(s.journal);
}

function grant(s, gift) {
  for (const key of ["coins", "stars", "tickets"]) s[key] = count(s[key]) + count(gift[key]);
}

export function claimChest(s) {
  if (!chestReady(s.journal)) return null;
  s.journal.opened = true;
  grant(s, CHEST);
  return CHEST;
}

export function claimCheckin(s) {
  const j = s.journal;
  if (j.lastCheckin === j.day) return null;
  const gift = CHECKINS[j.streak % CHECKINS.length];
  j.lastCheckin = j.day;
  j.streak++;
  j.scores.streak = Math.max(j.scores.streak, j.streak);
  checkBadges(j);
  grant(s, gift);
  return gift;
}

export function redeem(s, input, codes = CONFIG.redeemCodes) {
  const code = String(input ?? "").trim().toUpperCase();
  if (!code) return { error: "Masukkan kode dulu, ya." };

  if (!Object.hasOwn(codes, code)) return { error: "Kode belum cocok. Coba periksa ejaannya." };
  if (s.redeemed.includes(code)) return { error: "Kode ini sudah ditukar. Suratnya bisa dibaca lagi di bawah." };
  s.redeemed.push(code);
  grant(s, codes[code]);
  return { code };
}
