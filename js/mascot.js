import { mountWalk, names, other } from "./walk.js";
import { CONFIG } from "./config.js";
import { state, subscribe, reward, update, calendarInfo, wibParts } from "./state.js";
import { sound } from "./audio.js";
import { coupleSVG } from "./couple-art.js";
import { burst } from "./effects.js";

const stages = ["Pengantin Baru", "Makin Mesra", "Sehati", "Belahan Jiwa"];
const stage = level => level >= 13 ? 3 : level >= 8 ? 2 : level >= 4 ? 1 : 0;
export const stageName = level => stages[stage(level)];
export const mascotSVG = coupleSVG;

// Penjadwalan terpisah agar kedipan pasangan tidak serempak.
export function blinking(root) {
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  const clocks=new Map();
  function schedule(name) {
    if(media.matches || document.hidden)return;
    clocks.set(name,setTimeout(()=>{
      const eyes=root.querySelector("."+name+" .m-eyes");
      if(eyes && eyes.getClientRects().length){
        eyes.animate([{transform:"scaleY(1)"},{transform:"scaleY(.04)"},{transform:"scaleY(1)"}],180);
      }
      schedule(name);
    },2400+Math.random()*4600));
  }
  function stop(){
    clocks.forEach(clearTimeout);
    clocks.clear();
    root.querySelectorAll(".m-eyes").forEach(el=>el.getAnimations().forEach(anim=>anim.cancel()));
  }
  function reset(){stop();schedule("ndut");schedule("diky");}
  document.addEventListener("visibilitychange",reset);
  media.addEventListener("change",reset);
  reset();
  return ()=>{
    stop();
    media.removeEventListener("change",reset);
    document.removeEventListener("visibilitychange",reset);
  };
}

const weather = {
  morning: "Hangatnya sinar matahari!",
  sunset: "Langitnya warna pipiku.",
  night: "Ada bintang di jendela!",
  rain: "Hujan! Gambar hati di kaca, yuk?",
};

function greeting(phase, turn) {
  const { anniversary, monthly } = calendarInfo();
  const [lowest, value] = Object.entries(state.stats).sort((a, b) => a[1] - b[1])[0];
  const needs = {
    lapar: "Perutku bunyi. Jajan, yuk?",
    energi: "Mataku berat. Boleh bobo?",
    mood: "Mau main bareng sebentar?",
    sayang: "Peluk sebentar, yuk.",
  };
  const time = wibParts().hour;
  const hello = time < 5 ? "Masih melek?" : time < 11 ? "Pagi" : time < 16 ? "Siang" : time < 18 ? "Sore" : "Malam";
  const lines = [
    anniversary ? "Selamat hari jadi, Sayang!" : monthly ? "Hari spesial kalian!" : null,
    value < 40 ? needs[lowest] : null,
    phase === "rain" || state.preview !== "auto" ? weather[phase] : null,
    time < 5 ? hello : `${hello}, ${names[other(state.selected)]}!`,
    state.dailyMessage || CONFIG.pesanAdminHarian,
    phase !== "rain" && state.preview === "auto" ? weather[phase] : null,
    needs[lowest],
    "Sini, duduk dekat aku.",
  ].filter(Boolean);
  return lines[turn % lines.length];
}

export function mountMascot(button, bubble, getPhase) {
  blinking(button);
  const scene = button.closest("#scene");
  const walk = mountWalk(scene, contact);
  const actor = id => walk.actors.find(a=>a.id===id).el;
  let turn=0, taps=0, resetTaps, hideSpeech, lastView;
  let lastPhase = getPhase();
  const timers = new WeakMap();
  function say(text, duration = 3500) {
    clearTimeout(hideSpeech);
    bubble.textContent = text;
    bubble.hidden = !text;
    if (text) hideSpeech = setTimeout(() => { bubble.hidden = true; }, duration);
  }

  function act(button,action,duration) {
    clearTimeout(timers.get(button));
    button.dataset.action = action;
    if (duration) timers.set(button, setTimeout(()=>delete button.dataset.action,duration));
  }

  function refresh() {
    walk.refresh();
    const phase = getPhase();
    if (phase !== lastPhase && !state.sleeping) say(weather[phase]);
    lastPhase = phase;
    const resting = Object.keys(names).filter(id=>state.people[id].sleeping);
    const key = [stage(state.level), ...resting, state.outfit, ...state.accessories].join("|");
    if (key === lastView) return;
    if (!lastView) say(state.sleeping ? "Zzz..." : greeting(phase,turn++),2300);
    lastView = key;
    taps = 0;
    button.hidden = !resting.length;
    button.innerHTML = resting.length ? mascotSVG({...state,sleeping:true},state.sleeping?"idle":"solo",resting[0]) : "";
    button.setAttribute("aria-label","Colek "+resting.map(id=>names[id]).join(" dan ")+" yang sedang tidur");
    scene.classList.toggle("resting",!!resting.length);
  }
  button.addEventListener("click",()=>{
      clearTimeout(resetTaps);
      if (++taps >= 3) {
        taps = 0;
        act(button,"grumble", 2100);
        sound("boing");
        say("Hmpf! Lima menit lagi!", 2100);
      } else {
        say(taps === 1 ? "Mmm..." : "Masih ngantuk...", 1450);
        resetTaps = setTimeout(() => { taps = 0; }, 3000);
      }
  });

  function select(id) {
    if (state.selected !== id) update(s=>{s.selected=id;});
  }
  function contact(action,from,automatic) {
    const to=other(from);
    const benefits = {
      hug: {sayang:10,mood:5},
      snuggle: {sayang:6,mood:9},
      pat: {sayang:5,mood:4,energi:6}
    };
    reward({event:automatic?undefined:"pet",xp:automatic?0:4,target:to,
      stats:automatic?{mood:3,sayang:3}:benefits[action],partnerStats:{sayang:3,mood:2}});
    const lines = {hug:"Aku peluk, ya.", snuggle:"Sini, deket aku.", pat:"Capek, ya? Aku di sini."};
    sound(action==="pat"?"pat":"pop");
    burst("heart",actor(to));
    say(names[from]+" bilang, “"+lines[action]+"”",2800);
  }
  function together(action,from=state.selected) {
    if (state.people.diky.sleeping || state.people.ndut.sleeping) {
      say("Bangunkan dulu lewat tombol Bangun.");
      return;
    }
    if (walk.meet(action,from)) {
      select(from);
      if (scene.dataset.care === "approach") say("");
    }
  }

  function feed(food,id=state.selected) {
    if (state.people[id].sleeping) {
      say("Bangunkan aku dulu, ya.");
      return false;
    }
    const button = actor(id);
    const reactions = { coffee: "Segar! Jadi melek.", boba: "Kenyal banget!", cake: "Manisnya pas!" };
    const ok = reward({
      event: "feed", target:id, xp: food.favorite ? 8 : 5,
      consume: food.category === "food" ? food.id : undefined,
      stats: { mood: food.favorite ? 8 : 3, [food.stat]: food.amount },
      partnerStats: id!==state.selected && !state.people[state.selected].sleeping ? {sayang:2} : {},
    });
    if (ok === false) {
      say("Camilannya sudah habis.");
      return false;
    }
    act(button,"chew", 1150);
    sound("chew");
    burst("crumb",button);
    say(names[id]+" bilang, “"+(food.favorite ? `Favoritku! +${food.amount}%` : reactions[food.id] || `Enaknya ${food.name}!`)+"”");
    return true;
  }
  for (const {id, el:button} of walk.actors) {
    let grab=null, holdTimer;
    function pet(stroke = false) {
      select(id);
      act(button,stroke ? "pat" : "poke", 620);
      sound(stroke ? "pat" : "pop");
      burst(stroke ? "heart" : "star", button);
      reward({ event: "pet", xp: stroke ? 4 : 2, stats: { sayang: stroke ? 8 : 3, mood: 3 } });
      say(stroke ? "Puk-puk lagi, dong." : greeting(getPhase(), turn++));
    }

    function lift() {
      if (state.people[id].sleeping) return;
      select(id);
      act(button,"land", 600);
      burst("star", button);
      sound("boing");
      reward({ event: "pet", xp: 3, stats: { mood: 5, sayang: 2 } });
      say("Lagi, lagi!");
    }

    // Ketukan biasa tetap memakai click bawaan. Geser untuk mengelus atau tahan untuk mengangkat.
    button.addEventListener("pointerdown", event => {
      if (state.people[id].sleeping || !event.isPrimary || event.button !== 0 || grab) return;
      grab = { id: event.pointerId, x: event.clientX, y: event.clientY, mode: "tap" };
      button.setPointerCapture(grab.id);
      holdTimer = setTimeout(() => {
        if (!grab || grab.mode !== "tap") return;
        grab.mode = "lift";
        act(button,"held");
        sound("pop");
        say("Waaa!", 900);
      }, 380);
    });
    button.addEventListener("pointermove", event => {
      if (grab?.id !== event.pointerId) return;
      const dx = event.clientX - grab.x;
      const dy = event.clientY - grab.y;
      if (grab.mode === "lift") {
        button.style.setProperty("--grab-x", dx + "px");
        button.style.setProperty("--grab-y", (dy - 15) + "px");
      } else if (grab.mode === "tap" && Math.hypot(dx, dy) > 10) {
        clearTimeout(holdTimer);
        grab.mode = "stroke";
        act(button,"pat", 550);
      }
    });
    let ignorePointerClick = false;
    function release(event) {
      if (grab?.id !== event.pointerId) return;
      clearTimeout(holdTimer);
      const { mode } = grab;
      grab = null;
      button.style.removeProperty("--grab-x");
      button.style.removeProperty("--grab-y");
      if (mode === "tap") return;
      if (event.type !== "pointerup") {
        delete button.dataset.action;
        return;
      }
      ignorePointerClick = true;
      setTimeout(() => { ignorePointerClick = false; }, 0);
      if (mode === "lift") lift();
      else pet(true);
    }
    for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(name, release);
    }
    button.addEventListener("click", event => {
      if (!ignorePointerClick || !event.detail) pet();
    });
    button.addEventListener("contextmenu", event => event.preventDefault());
    button.addEventListener("keydown", event => {
      if (!["ArrowUp", "ArrowDown"].includes(event.key) || state.people[id].sleeping) return;
      event.preventDefault();
      if (event.repeat) return;
      if (event.key === "ArrowUp") lift();
      else pet(true);
    });
  }
  refresh();
  subscribe(refresh);
  return { say, refresh, feed, together, select };
}
