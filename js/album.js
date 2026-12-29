import { CONFIG } from "./config.js";
import { wibParts, subscribe } from "./state.js";
import { icon } from "./room-svg.js";
import { sound } from "./audio.js";

// Bingkai pertama adalah satu bulan setelah tanggal jadian.
// Jika tanggalnya tidak ada (misalnya 31 Februari), gunakan akhir bulan.
export function months(now = Date.now()) {
  const start = new Date(CONFIG.tanggalJadian + "T00:00:00Z");
  if (!Number.isFinite(+start) || start.toISOString().slice(0,10) !== CONFIG.tanggalJadian) return [];
  const { year, month, day } = wibParts(now);
  const today = Date.UTC(year,month-1,day);
  const frames = [];
  const y = start.getUTCFullYear();
  const m = start.getUTCMonth();
  for (let n = 1; ; n++) {
    const last = new Date(Date.UTC(y,m+n+1,0)).getUTCDate();
    const date = new Date(Date.UTC(y,m+n,Math.min(last,start.getUTCDate())));
    const key = date.toISOString().slice(0,7);
    const label = date.toLocaleDateString("id-ID",{month:"short",year:"numeric",timeZone:"UTC"});
    const locked = Number(date) > today;
    frames.push({n, key, label, date, locked});
    if (locked) return frames;
  }
}

// Foto lokal tidak masuk ke payload GAS atau ditulis ulang pada setiap perubahan stat.
const localKey = key => "ruang-kita.album." + key;
function getPhoto(key) {
  try {
    const entry = JSON.parse(localStorage.getItem(localKey(key)));
    if (entry?.src?.startsWith("data:image/jpeg;base64,")) return { ...entry, local:true };
  } catch { /* Konfigurasi tetap bisa dipakai saat penyimpanan perangkat diblokir. */ }
  return CONFIG.fotoBulanan?.[key];
}

async function thumbnail(file) {
  if (!["image/jpeg","image/webp","image/png"].includes(file.type) || file.size > 15*1024*1024) {
    throw new Error("Pilih foto JPG, PNG, atau WebP hingga 15 MB.");
  }
  const image = new Image();
  const url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    const ratio = Math.min(1, 900 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff9ed";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    return canvas.toDataURL("image/jpeg", .76);
  } catch {
    throw new Error("Foto belum bisa dibaca. Coba pilih foto lain.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function mountAlbum(body) {
  const root = document.createElement("section");
  root.className = "album";
  body.append(root);
  let stamp, selected, end, frames, cancelled = false;

  function showEditor(month, prior) {
    const box = root.querySelector(".month-view");
    box.innerHTML = `<form class="album-form">
      <label for="local-picture">Foto ${month.label}</label>
      <input id="local-picture" type="file" accept="image/jpeg,image/png,image/webp" required>
      <label for="local-caption">Cerita singkat</label>
      <textarea id="local-caption" maxlength="180" rows="2"></textarea>
      <small>Salinan kecil hanya tersimpan di browser ini. Siapa pun yang memakai browser ini dapat melihatnya.</small>
      <div role="status"></div>
      <div class="button-pair"><button type="button" class="secondary">Batal</button>
      <button class="primary">${prior?.local?"Ganti foto":"Simpan foto"}</button></div>
    </form>`;
    const form = box.querySelector("form");
    const message = form.querySelector("[role=status]");
    const file = form.querySelector("input");
    const input = form.querySelector("textarea");
    input.value = prior?.caption || "";
    form.querySelector(".secondary").onclick = () => showMonth(month);
    form.onsubmit = async e => {
      e.preventDefault();
      if (!file.files.length) return;
      form.querySelector(".primary").disabled = true;
      message.textContent = "Menyiapkan foto...";
      try {
        const src = await thumbnail(file.files[0]);
        if (!form.isConnected || cancelled) return;
        try {
          localStorage.setItem(localKey(month.key), JSON.stringify({src,caption:input.value.trim()}));
        } catch {
          throw new Error("Foto belum tersimpan. Periksa ruang dan izin penyimpanan browser.");
        }
        sound("stamp");
        render(true);
        root.querySelector(".month-view").scrollIntoView({block:"nearest"});
      } catch (error) {
        message.textContent = error.message;
        form.querySelector(".primary").disabled = false;
      }
    };
    file.focus();
  }

  function showMonth(month) {
    selected = month.key;
    const box = root.querySelector(".month-view");
    const photo = getPhoto(selected);
    root.querySelectorAll("[data-month]").forEach(b => b.setAttribute("aria-pressed", b.dataset.month === selected));
    box.innerHTML = `<strong>Bulan ke-${month.n} · ${month.label}</strong>
      <div class="frame-content" aria-live="polite"></div>
      <button class="secondary wide" data-add-photo>${photo?.local ? "Ganti foto lokal" : "Pilih foto dari perangkat"}</button>`;
    box.querySelector("[data-add-photo]").onclick = () => showEditor(month, photo);
    const content = box.querySelector(".frame-content");
    if (!photo?.src) {
      content.innerHTML = `${icon("shelf",29)} Foto bulan ini belum tersedia.`;
      return;
    }
    content.textContent = "Memuat foto...";
    const image = new Image();
    image.alt = photo.caption || "Kenangan " + month.label;
    image.onload = () => {
      if (!content.isConnected) return;
      const zoom = document.createElement("button");
      zoom.className = "photo-toggle";
      zoom.setAttribute("aria-pressed","false");
      const label = document.createElement("span");
      label.textContent = "Perbesar foto";
      zoom.append(image,label);
      zoom.onclick = () => {
        const large = zoom.classList.toggle("zoom");
        label.textContent = large ? "Perkecil foto" : "Perbesar foto";
        zoom.setAttribute("aria-pressed",large);
        zoom.scrollIntoView({block:"nearest"});
      };
      const story = document.createElement("p");
      story.textContent = photo.caption || "";
      content.replaceChildren(zoom,story);
    };
    image.onerror = () => {
      content.textContent = "Foto gagal dimuat.";
      const retry = document.createElement("button");
      retry.className = "secondary";
      retry.textContent = "Coba lagi";
      retry.onclick = () => showMonth(month);
      content.append(retry);
    };
    image.src = photo.src;
  }

  function render(force = false) {
    const {year,month,day} = wibParts();
    const signature = [year,month,day,CONFIG.tanggalJadian].join("/");
    if (stamp === signature && !force) return;
    if (stamp !== signature) {
      frames = months();
      end = frames.length - 1;
      selected = frames[end-1]?.key;
      stamp = signature;
    }
    if (!frames.length) {
      root.innerHTML = "<h3>Album bulanan</h3><p>Periksa tanggal jadian di konfigurasi.</p>";
      return;
    }
    const next = frames.at(-1);
    const available = frames.slice(Math.max(0,end-3),end);
    const opens = next.date.toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
    root.innerHTML = `<h3>Album foto bulanan</h3>
      <div class="next-frame">${icon("lock",18)} Bingkai ke-${next.n} terbuka ${opens}</div>
      ${CONFIG.tanggalJadianContoh ? "<small>Mengikuti tanggal jadian contoh.</small>" : ""}
      ${available.length?`<div class="month-strip">
        <button class="option" aria-label="Bulan sebelumnya" data-older ${end<=3?"disabled":""}>${icon("left",16)}</button>
        ${available.map(f=>`<button class="option" data-month="${f.key}">${icon(getPhoto(f.key)?.src?"shelf":"heart",19)}${f.label}</button>`).join("")}
        <button class="option" aria-label="Bulan berikutnya" data-newer ${end>=frames.length-1?"disabled":""}>${icon("right",16)}</button>
      </div><div class="month-view"></div>`:""}`;
    if (!available.length) return;
    root.querySelectorAll("[data-month]").forEach((b,i) => { b.onclick = () => showMonth(available[i]); });
    function step(delta) {
      end = Math.min(frames.length-1, Math.max(3,end+delta));
      selected = frames[end-1].key;
      render(true);
      root.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    }
    root.querySelector("[data-older]").onclick = () => step(-3);
    root.querySelector("[data-newer]").onclick = () => step(3);
    showMonth(available.find(f=>f.key===selected) || available.at(-1));
  }
  render();
  const off = subscribe(()=>render());
  return () => { cancelled = true; off(); };
}
