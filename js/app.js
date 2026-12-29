import { names, other } from "./walk.js";
import { burst } from "./effects.js";
import { CONFIG } from "./config.js";
import { WALLS, CATALOG } from "../data/catalog.js";
import { dailyReady } from "./progression.js";
import { watchBadges } from "./journal.js";
import { state, storageError, update, subscribe, tick, xpGoal, calendarInfo, wibParts, phaseNow } from "./state.js";
import { sound, unlockAudio, setAudio } from "./audio.js";
import { icon, roomSVG, sticker, bindWindowGlass, dressRoom } from "./room-svg.js";
import { mountMascot, stageName } from "./mascot.js";
import { createPanels } from "./ui-panels.js";

const byId = id => document.getElementById(id);
const root = document.documentElement;
const scene = byId("scene");
const directory = byId("directory");
const getPhase = () => state.preview === "auto" ? phaseNow() : state.preview;
const sky = {
  morning: ["sun","Pagi"], sunset: ["sunset","Sore"],
  night: ["moon","Malam"], rain: ["rain","Hujan"],
};
const controls = [
  // ID, nama pendek, nama lengkap, x, y, lebar dan tinggi di koordinat SVG.
  ["window","Jendela","Jendela cuaca WIB",46,48,139,120],
  ["shelf","Kenangan","Pigura dan rak kenangan",239,51,104,44],
  ["calendar","Kalender","Kalender kita",234,96,48,53],
  ["radio","Radio","Radio dan kotak suara",283,110,62,69],
  ["closet","Lemari","Lemari pakaian",346,79,89,140],
  ["bed","Sofa","Sofa bantal",24,171,145,73],
  ["arcade","Arcade","Mesin arcade",332,222,74,113],
  ["mail","Surat","Kotak surat dan dompet kupon",3,320,78,98],
  ["food","Jajan","Meja jajan dan kulkas",267,368,163,84],
];
const quick = [
  ["food","Jajan"], ["bed","Tidur"], ["arcade","Arcade"], ["mail","Surat"], ["more","Lainnya"],
];
const meters = [
  ["lapar","Lapar","#ee9b56"], ["energi","Energi","#faca55"],
  ["mood","Mood","#92be89"], ["sayang","Sayang","#e97664"],
];

function greenery(){
  const branch = `<g stroke="currentColor" fill="currentColor" stroke-linecap="round">
    <path d="M-6 338Q8 175 188 63" stroke-width="4" fill="none"/>
    <path d="M142 94Q142 21 242 24Q225 81 142 94Z"/>
    <path d="M47 196Q-3 163 21 77Q68 109 47 196ZM55 187Q110 141 178 161Q152 209 55 187ZM104 128Q67 65 106 21Q138 71 104 128ZM119 114Q172 72 225 113Q159 139 119 114ZM18 256Q47 209 124 233Q82 278 18 256Z"/>
    <path d="M121 352Q197 233 312 260M-28 345Q99 233 214 232" stroke-width="3" fill="none"/>
    <path d="M226 270Q270 209 342 230Q317 267 226 270ZM172 296Q238 271 273 310Q225 339 172 296ZM167 299Q159 259 213 217Q241 270 167 299ZM75 285Q116 263 162 280Q143 308 75 285Z"/>
  </g>`;
  for (const side of ["near","far"]) {
    document.body.insertAdjacentHTML("afterbegin",`<svg class="foliage ${side}" viewBox="0 0 355 346" aria-hidden="true">${branch}</svg>`);
  }
}

function layout() {
  greenery();
  byId("house").innerHTML = sticker("home");
  byId("room-title").textContent = CONFIG.namaKamar;

  for(const [id,symbol] of [["coins","coin"],["stars","star"]]) {
    byId(id).parentElement.insertAdjacentHTML("afterbegin",icon(symbol));
  }

  byId("drawing").innerHTML = roomSVG(wibParts().day);
  byId("hint").innerHTML = icon("hint",22);
  byId("hint").title = "Tampilkan petunjuk";

  byId("hotspots").innerHTML = controls.map(([id,,label,x,y,w,h]) =>
    `<button class="spot" data-panel="${id}" aria-haspopup="dialog" aria-label="${label}" title="${label}"
       style="--x:${x/4.4}%;--y:${y/4.78}%;--w:${w/4.4}%;--h:${h/4.78}%">
      <span>${icon(id,20)}</span></button>`).join("");
  for(const [id,name,x,y,glyph,message] of [
    ["si-bantal","Si Bantal",62,224,"heart","Si Bantal minta dipeluk juga!"],
    ["hakim-alarm","Hakim Alarm",416,284,"sun","Hakim Alarm memutuskan, tambah lima menit!"],
  ]){
    const b=document.createElement("button");
    b.type="button";
    b.className="spot prop";
    b.dataset.prop=id;
    b.style.cssText=`--x:${x/4.4}%;--y:${y/4.78}%`;
    b.title=name;
    b.setAttribute("aria-label",name);
    b.innerHTML=`<span>${icon(glyph,20)}</span>`;
    b.onclick=()=>{
      const pillow=id==="si-bantal";
      const prop=byId(id);
      prop.getAnimations().forEach(a=>a.cancel());
      if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
        prop.animate(pillow?[{transform:"none"},{transform:"scale(1.1,.85)"},{transform:"translateY(-6px)"},{transform:"none"}]:
          [-8,9,-8,8,-6,0].map(deg=>({transform:`rotate(${deg}deg)`})),{duration:490,easing:pillow?"cubic-bezier(.34,1.56,.64,1)":"linear"});
      }
      burst(pillow?"heart":"star",b);
      sound(pillow?"boing":"chime");
      toast(message);
    };
    byId("hotspots").append(b);
  }
  for (const id of Object.keys(names)) {
    const card=document.createElement("button");
    card.type="button";
    card.dataset.choose=id;
    card.innerHTML=`<span class="nameplate"><b></b><small></small></span>
      ${meters.map(([key,label,color])=>`<span class="metric" data-stat="${key}" style="--fill:${color}">
        <span>${label}</span><strong></strong><span class="meter" aria-hidden="true"><i></i></span>
      </span>`).join("")}`;
    card.querySelector("b").textContent=names[id];
    card.title="Pilih "+names[id]+" untuk merawat "+names[other(id)];
    card.querySelector('[data-stat="lapar"]').title="Makin penuh, makin kenyang";
    card.onclick=()=>{ pet.select(id); sound("pop"); };
    byId("stats").append(card);
  }
  const symbols = {
    hug: icon("heart",20), snuggle: icon("mood",20),
    pat: '<svg class="icon" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 14V7a1.5 1.5 0 0 1 3 0v4-7a1.5 1.5 0 0 1 3 0v7-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v9l2-3a2 2 0 1 1 3 2l-4 7q-1 2-4 2H9q-3 0-4-3l-3-6q0-3 3-1z"/></svg>'
  };
  for (const btn of document.querySelectorAll("[data-direct]")) {
    btn.insertAdjacentHTML("afterbegin",symbols[btn.dataset.direct]);
    btn.onclick=()=>pet.together(btn.dataset.direct);
  }
  byId("together").insertAdjacentHTML("beforeend",icon("right",16));
  byId("dock").innerHTML = quick.map(([id,label]) =>
    `<button data-panel="${id}" aria-haspopup="dialog">${sticker(id)}<span>${label}</span></button>`).join("");
  directory.querySelector(".round").innerHTML = icon("close",21);
  const actions = [["heart","Berdua"],["shop","Toko"],["journal","Harian"],["redeem","Kode rahasia"],...controls];
  byId("all-actions").innerHTML = actions.map(([id,label]) =>
    `<button data-panel="${id}" aria-haspopup="dialog">${icon(id,26)}${label}</button>`).join("");
  for(const button of document.querySelectorAll(".room-shortcuts button")){
    button.insertAdjacentHTML("afterbegin", icon(button.dataset.panel,20));
  }
  byId("pet-help").textContent = "Pilih nama untuk merawat pasangan. Ketuk Peluk, Manja, atau Puk-puk untuk mendekat. Usap untuk memberi perhatian. Tahan lalu geser untuk mengangkat. Gunakan panah atas atau bawah saat pasangan dipilih. Panah kiri dan kanan untuk pindah ruang. Setiap naik level, kamu dapat 2 Bintang Kenangan.";
}

let toastTimer;
function toast(text) {
  const bubble = byId("toast");
  bubble.textContent = text;
  bubble.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>{ bubble.hidden = true; },3000);
}

function decorate(show) {
  const area = byId("celebrate");
  if(!show) { area.replaceChildren(); return; }
  if(area.childElementCount) return;
  area.innerHTML = `<svg viewBox="0 0 440 478" width="100%" height="100%">
    ${[37,391].map((x,i)=>`<g transform="translate(${x} ${i?75:122})" stroke="#864f32" stroke-width="1.8">
      <path fill="none" d="M0 23q10 15 1 31t5 29"/>
      <path d="M0 23C-28 4-24-22 0-22S27 6 0 23Z" fill="${i?"#ffc861":"#f28d75"}"/>
      <path d="M-12-4q1-8 7-9" stroke="#fffde4" fill="none" stroke-width="4" stroke-linecap="round"/>
    </g>`).join("")}
    ${Array.from({length:30},(_,i)=>`<path d="M${i*53%437} ${i*73%360+24}l${i%2?3:-3} 7" stroke="${["#ffdf83","#ef8061","#fffacc","#7c9a82"][i%4]}" stroke-width="4"/>`).join("")}
  </svg>`;
}
let lastClock;
function clock(){
  const {hour,minute,day} = wibParts();
  const time = [hour,minute].map(n=>String(n).padStart(2,"0")).join(".");
  const phase = getPhase();
  const key = [time,day,phase,state.preview,CONFIG.tanggalJadian].join();
  if(key===lastClock) return;
  lastClock=key;
  const [glyph,label]=sky[phase];
  root.dataset.phase = phase;
  byId("weather").innerHTML = `${icon(glyph,21)}${time} WIB${state.preview==="auto"?"":`<span class="preview-name">${label}</span>`}`;
  byId("weather").setAttribute("aria-label",`Cuaca, ${time} WIB. ${state.preview==="auto"?"Otomatis":"Pratinjau "+label}`);
  byId("calendar-day").textContent = day;
  byId("couple").textContent = calendarInfo().days && !CONFIG.tanggalJadianContoh ? "Hari ke-" + calendarInfo().days : "Rumah berdua";
  decorate(calendarInfo().monthly);
  setAudio({phase});
}

function careDirection() {
  const from = scene.dataset.initiator || state.selected;
  const sleeping = Object.values(state.people).some(person=>person.sleeping);
  const description = sleeping ? "Bangunkan dulu, ya"
    : scene.dataset.care === "approach" ? "Saling mendekat"
    : names[from]+" merawat "+names[other(from)];
  const label = byId("direction");
  if (label.textContent !== description) label.textContent = description;
}
scene.addEventListener("carechange",careDirection);

let level = state.level;
function render(){
  clock();
  scene.classList.toggle("unread",!!state.reply && state.reply.id!==state.readReply);
  const wall = WALLS.find(w=>w.id===state.wall) || CATALOG.find(w=>w.category==="theme" && w.id===state.wall);
  root.style.setProperty("--paint", wall?.color || WALLS[0].color);
  dressRoom(state);
  const ready = dailyReady(state);
  for(const button of document.querySelectorAll('button[data-panel="journal"]')){
    button.classList.toggle("has-reward",ready);
    button.setAttribute("aria-label", ready ? "Harian, ada hadiah yang bisa diambil" : "Harian dan album lencana");
  }
  byId("storage").textContent = storageError;
  byId("storage").hidden = !storageError;
  scene.classList.toggle("sleeping",state.sleeping);
  const asleep=Object.keys(names).filter(id=>state.people[id].sleeping);
  for (const btn of document.querySelectorAll("[data-direct]")) btn.disabled=!!asleep.length;
  const from=state.selected;
  careDirection();
  document.querySelector('#dock [data-panel="bed"] span').textContent = asleep.length ? "Bangun" : "Tidur";
  byId("mute").innerHTML = icon(state.muted?"mute":"sound",21);
  byId("mute").title = state.muted?"Nyalakan suara":"Bisukan suara";
  byId("mute").setAttribute("aria-label",byId("mute").title);
  byId("mute").setAttribute("aria-pressed",state.muted);
  setAudio({phase:getPhase(), muted:state.muted, ambient:state.ambient});
  for(const key of ["coins","stars"]){
    const value=state[key];
    byId(key).textContent = value>9999 ? new Intl.NumberFormat("id-ID",{notation:"compact"}).format(value) : value;
    byId(key).parentElement.title = value + (key==="coins"?" Koin Emas":" Bintang Kenangan");
  }
  byId("level").textContent = "Lv. " + state.level;
  byId("stage").textContent = stageName(state.level);
  byId("xp").textContent = `${state.xp}/${xpGoal(state.level)} XP`;
  for (const card of document.querySelectorAll("[data-choose]")) {
    const id=card.dataset.choose;
    const person=state.people[id];
    card.setAttribute("aria-pressed",id===from);
    card.querySelector("small").textContent=person.sleeping?"Tidur":id===from?"Dipilih":"Pilih";
    for(const [key] of meters) {
      const meter=card.querySelector(`[data-stat="${key}"]`);
      const value=Math.round(person.stats[key])+"%";
      meter.querySelector("strong").textContent=value;
      meter.querySelector("i").style.width=value;
    }
  }
  if (level!==state.level) {
    toast(`Level ${state.level}! +${(state.level-level)*2} Bintang Kenangan`);
    burst("star",byId("level"));
    sound("chime");
    level=state.level;
  }
}

import { mountTerrace } from "./terrace.js";
import { catalog } from "./cloud.js";
layout();
mountTerrace(scene,toast);
catalog().then(render);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>toast("Mode offline belum tersedia."));
bindWindowGlass(document.querySelector('.spot[data-panel="window"]'),getPhase);
const pet = mountMascot(byId("pet"),byId("speech"),getPhase);
const panels = createPanels({pet,getPhase});
render();
subscribe(render);
watchBadges();
byId("app").hidden = false;
byId("loading").remove();
for (const name of ["pointerdown","keydown"]) {
  document.addEventListener(name,unlockAudio,{capture:true});
}
byId("mute").onclick = () => {
  update(s=>{s.muted=!s.muted;});
  sound("pop");
};
byId("hint").onclick = event => {
  const show=scene.classList.toggle("show-spots");
  event.currentTarget.setAttribute("aria-pressed",show);
  sound("pop");
};
directory.querySelector(".round").onclick = ()=>directory.close();
document.addEventListener("click",event=>{
  const target=event.target.closest("button[data-panel]");
  if(!target) return;
  sound("pop");
  if(directory.open) directory.close();
  if(target.dataset.panel==="more") directory.showModal();
  else panels.open(target.dataset.panel);
});
document.addEventListener("visibilitychange",()=>{
  if(!document.hidden) tick();
  else setAudio({phase:getPhase()});
});
window.addEventListener("pageshow",event=>{if(event.persisted) tick();});
setInterval(()=>{ if(!document.hidden) tick(); },30000);
setInterval(()=>{
  if (document.hidden) return;
  if (Math.floor((Date.now() + 7 * 3600000) / 86400000) > state.journal.day) tick();
  else clock();
},1000);
