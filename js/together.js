import { CONFIG } from "./config.js";
import { state, subscribe, update, reward } from "./state.js";
import { record } from "./progression.js";
import { sound } from "./audio.js";
import { burst } from "./effects.js";
import { mascotSVG, blinking } from "./mascot.js";
import { icon } from "./room-svg.js";
import { escapeHTML } from "./shop.js";

const actions = [
  ["hug","Peluk","heart"],["snuggle","Manja","mood"],["pat","Puk-puk","hand"],
  ["bath","Mandi","bath"],["sleep","Sekasur","bed"],["private","Malam intim","moon"],
];
const gestures = {
  hand:'<path d="M5 14V7a1.5 1.5 0 0 1 3 0v4-7a1.5 1.5 0 0 1 3 0v7-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v9l2-3a2 2 0 0 1 3 2l-4 7q-1 2-4 2H9q-2 0-4-3l-3-6q0-3 3-1z"/>',
  bath:'<path d="M2 12h20l-2 5q-1 2-4 2H8q-3 0-4-2ZM6 12V5q1-5 5-2l1 1M9 7l5-5M6 21l1-2m11 2-1-2"/><circle cx="17" cy="8" r="1.5"/>',
};
function art(id){
  if(!gestures[id])return icon(id,23);
  return `<svg class="icon" width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${gestures[id]}</svg>`;
}

function backdrop(){
  return `<svg class="alcove" viewBox="0 0 348 208" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="alcove-light" x2=".6" y2="1">
        <stop stop-color="var(--wall-high)"/><stop offset="1" stop-color="var(--wall-low)"/>
      </linearGradient>
      <linearGradient id="alcove-sky" x2="0" y2="1">
        <stop stop-color="var(--sky-high)"/><stop offset="1" stop-color="var(--sky-low)"/>
      </linearGradient>
      <pattern id="tiles" width="36" height="36" patternUnits="userSpaceOnUse">
        <rect width="36" height="36" rx="3" stroke="#fff7dc" fill="#83ad9b" fill-opacity=".43"/>
        <path d="M3 30V3H30" stroke="#fff8e6" fill="none" opacity=".56"/>
      </pattern>
    </defs>
    <rect width="348" height="208" fill="url(#alcove-light)"/>
    <g stroke="#895337" stroke-width="2">
      <path d="M0 156H348V208H0Z" fill="#c98f65"/>
      <path d="M0 170H348M0 187H348M0 206H348M25 208L101 157M320 208L240 157" opacity=".55"/>
      <rect x="25" y="-13" width="113" height="131" rx="5" fill="#d39a67"/>
      <rect x="33" y="-8" width="97" height="117" fill="url(#alcove-sky)"/>
      <circle cx="91" cy="29" r="15" fill="#ffe9a7" stroke="none"/>
      <path d="M34 96Q62 49 129 80V110H34Z" fill="#90aa78" stroke="none"/>
      <path d="M65 0V109M33 57H130" stroke-width="6"/>
      <path fill="#fff1c5" d="M0 0H54Q52 52 26 72Q41 111 48 153H0Z"/>
      <path fill="none" stroke="#e5b78a" stroke-width="4" d="M33 0Q34 43 15 74L29 143"/>
      <path d="M0 70l29-3v9L0 82Z" fill="#d96b52"/>
      <rect x="240" y="20" width="59" height="50" rx="3" fill="#c58d62"/>
      <rect x="245" y="25" width="49" height="40" fill="#fff5d9"/>
      <path d="M268 57Q242 37 262 36L269 40Q282 30 284 41Q284 49 268 57Z" fill="#df7b62"/>
      <path d="M283 164V122H348V164Z" fill="#aa6945"/>
      <path d="M274 113H348V124H274Z" fill="#efb174"/>
      <path d="M315 78V108M303 111H327" stroke-width="6"/>
      <path d="M303 57H327L340 87H290Z" fill="#ffd388"/>
      <path d="M317 61L321 83" stroke="#fff1b8" stroke-width="4"/>
      <g class="tiles">
        <rect width="348" height="162" fill="url(#alcove-light)"/>
        <rect width="348" height="162" stroke="none" fill="url(#tiles)"/>
        <circle cx="266" cy="32" r="49" stroke-width="7" fill="url(#alcove-sky)"/>
        <path d="M231 47L275 4M245 52L271 26" stroke="#fff7da" opacity=".68" stroke-width="6"/>
        <path fill="none" d="M23 163V41Q24 18 47 20Q62 21 63 33" stroke-width="8"/>
        <path fill="#fbc683" d="M46 47Q63 16 81 47Z"/>
        <path d="M48 52L42 65M57 53L54 64M66 53L71 71M76 53L85 66" stroke="#fffde1" stroke-width="3"/>
        <rect x="272" y="126" width="75" height="12" fill="#cd8856" rx="4"/>
        <path fill="#ecaa81" d="M280 125V101L285 98V90H293V98L299 101V125Z"/>
        <path fill="#7a9873" d="M305 125V95L311 90V81H319V90L325 95V125Z"/>
        <path d="M283 113H296M309 111H322" stroke="#ffefc9" stroke-width="8"/>
      </g>
    </g>
  </svg>`;
}

export function showTogether({body,pet,close}){
  let giver=state.selected, pose="idle", intimacy=false;
  const names={diky:CONFIG.namaCowok,ndut:CONFIG.namaCewek};
  const sleeper=()=>Object.keys(names).find(id=>state.people[id].sleeping);
  body.innerHTML=`<div class="moment">${backdrop()}<div class="pair-view"></div>
    <div class="nightfall" hidden>${icon("moon",42)}<strong>Selamat malam, Sayang.</strong></div></div>
    <p class="pair-caption" role="status"></p>
    <div class="button-pair partners" role="group" aria-label="Siapa yang memulai?">
    ${Object.entries(names).map(([id,name])=>`<button class="option" data-giver="${id}">Jadi ${escapeHTML(name)}</button>`).join("")}</div>
    <div class="pair-actions">${actions.map(([id,label,key])=>`<button class="option" data-care="${id}">${art(key)}${label}</button>`).join("")}</div>
    <button class="primary wide" data-enter hidden>Lepas baju dan masuk bak</button>
    <button class="primary wide" data-finish hidden></button>`;
  const stage=body.querySelector(".pair-view");
  const caption=body.querySelector(".pair-caption");
  const finish=body.querySelector("[data-finish]");
  const enter=body.querySelector("[data-enter]");
  const night=body.querySelector(".nightfall");
  const stop=blinking(stage);

  function show(text){
    const resting=sleeper();
    const bath=pose==="bath", ready=pose==="ready";
    enter.hidden=!ready;
    stage.closest(".moment").classList.toggle("bathroom",bath||ready);
    caption.textContent=text;
    night.hidden=!intimacy;
    stage.innerHTML=resting&&!state.sleeping
      ?mascotSVG({...state,sleeping:true},"solo",resting):mascotSVG(state,pose,giver);
    for (const b of body.querySelectorAll("[data-giver]"))b.setAttribute("aria-pressed",b.dataset.giver===giver);
    for (const b of body.querySelectorAll("[data-care]"))b.setAttribute("aria-pressed",b.dataset.care===pose);
    finish.hidden=!(resting||bath||ready);
    finish.classList.toggle("secondary",ready);
    finish.textContent=ready?"Kembali":bath?"Selesai mandi dan berpakaian":intimacy?"Kembali ke kamar":
      resting&&!state.sleeping?"Bangunkan "+names[resting]:"Bangun bersama";
    body.querySelector(".partners").hidden=body.querySelector(".pair-actions").hidden=!finish.hidden;
  }
  function start(){
    const partner=names[giver==="diky"?"ndut":"diky"];
    show(state.sleeping?"Satu selimut, dua kepala. Energi terisi sambil tidur.":
      sleeper()?names[sleeper()]+" masih tidur. Bangunkan dulu, ya.":`${names[giver]}, mau kasih perhatian apa ke ${partner}?`);
  }
  function choose(action){
    if(sleeper())return;
    if(action==="bath"){
      pose="ready";
      show("Airnya sudah hangat. Mau mandi bareng?");
      enter.focus({preventScroll:true});
      return;
    }
    if(action==="sleep"||action==="private"){
      intimacy=action==="private";
      pose="idle";
      update(s=>{s.sleeping=true;record(s,"sleep");});
      sound("chime");
      show(intimacy?"Lampu padam. Waktu untuk kita berdua.":"Tidur berdua sampai kamu membangunkan mereka.");
      finish.focus({preventScroll:true});
      return;
    }
    close();
    pet.together(action,giver);
  }
  enter.onclick=()=>{
    if(pose!=="ready"||sleeper())return;
    pose="bath";
    reward({xp:3,target:"both",stats:{mood:5,sayang:2},event:"pet"});
    sound("water");
    show("“Kamu yang bikin busanya sebanyak ini?”");
    finish.focus({preventScroll:true});
    burst("foam",stage);
  };
  for (const b of body.querySelectorAll("[data-care]"))b.onclick=()=>choose(b.dataset.care);
  for (const b of body.querySelectorAll("[data-giver]"))b.onclick=()=>{
    giver=b.dataset.giver;pose="idle";
    update(s=>{s.selected=giver;});
    start();
  };
  finish.onclick=()=>{
    if(intimacy)return close();
    const bath=pose==="bath"||pose==="ready";
    pose="idle";
    if(!bath)update(s=>{s.sleeping=false;});
    start();
    body.querySelector('[data-care="'+(bath?"bath":"sleep")+'"]').focus();
    sound("pop");
  };
  const sleepState=()=>state.sleeping?"both":sleeper();
  let last=sleepState();
  const off=subscribe(()=>{
    if(last===sleepState())return;
    last=sleepState();
    if(!last)intimacy=false;
    pose="idle";
    start();
  });
  start();
  return ()=>{stop();off();};
}
