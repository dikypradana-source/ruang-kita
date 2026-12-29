import { state } from "./state.js";
import { figureSVG } from "./figures.js";
import { CONFIG } from "./config.js";

export const names = { diky: CONFIG.namaCowok, ndut: CONFIG.namaCewek };
export const other = id => id === "diky" ? "ndut" : "diky";

// Koordinat telapak kaki di kedua lantai (440 x 478).
// Kedua jalur menyisakan ruang di antara tubuh dan menghindari meja serta sofa.
const rooms = [
  { center: [206,354],
    diky: [[158,348],[118,391],[169,379],[178,316],[139,361]],
    ndut: [[264,341],[231,388],[238,307],[298,331],[249,373]] },
  { center: [152,388],
    diky: [[101,374],[55,399],[120,413],[80,362]],
    ndut: [[209,382],[182,410],[238,375],[206,351]] },
];
const people = Object.keys(names);
const smooth = t => t * t * (3 - 2 * t);
const clamp = t => Math.min(1,Math.max(0,t));

// Fase mengikuti jarak telapak, jadi pergantian kecepatan juga mengubah ritme langkah.
// Satu kaki menapak sementara lutut yang lain menekuk dan melewati kaki penopang.
function prepareGait(el) {
  const joint = name => el.querySelector(".figure-"+name);
  const limbs = ["near","far"].map(side=>{
    const leg=joint("leg-"+side),arm=joint("arm-"+side);
    return {leg,arm,knee:leg.querySelector(".figure-shin"),ankle:leg.querySelector(".figure-ankle"),
      elbow:arm.querySelector(".figure-forearm")};
  });
  const root=joint("walk"), back=joint("torso"), head=joint("head"), hem=joint("skirt");
  const rotate=(node,value)=>{ if(node) node.style.transform=`rotate(${value.toFixed(2)}deg)`; };
  return (cycles,weight,across) => {
    if (!weight) {
      for(const node of [root,back,head,hem,...limbs.flatMap(Object.values)]) if(node)node.style.removeProperty("transform");
      return;
    }
    const phase=cycles%1;
    const sway=Math.sin(phase*Math.PI*2);
    const projection=.35+.65*across;
    for(let i=0;i<2;i++) {
      const limb=limbs[i];
      const t=(phase+i*.5)%1;
      const swing=clamp((t-.52)/.48);
      const lift=Math.sin(swing*Math.PI)**2;
      const stride=t<.52?2*t/.52-1:1-2*smooth(swing);
      const bend=3+28*lift;
      rotate(limb.leg,(stride*12.5*projection-bend*.52)*weight);
      rotate(limb.knee,bend*weight);
      rotate(limb.ankle,(-stride*11*projection-bend*.45+lift*9)*weight);
      rotate(limb.arm,(-stride*10-2)*weight);
      rotate(limb.elbow,(-9+stride*4)*weight);
    }
    const drop=weight*(.5+1.15*Math.cos(phase*Math.PI*4));
    root.style.transform=`translate(${(sway*weight*.85).toFixed(2)}px,${drop.toFixed(2)}px)`;
    rotate(back,(1.9+sway*.75)*weight);
    rotate(head,(-1.1-sway*.7)*weight);
    rotate(hem,Math.sin(phase*Math.PI*2-.6)*weight*2);
  };
}
export function mountWalk(scene, onContact) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const actors = people.map((id,i) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "resident";
    el.dataset.person = id;
    el.id = "actor-" + id;
    el.setAttribute("aria-describedby","gesture-guide");
    el.setAttribute("aria-keyshortcuts","ArrowDown ArrowUp");
    el.setAttribute("aria-label","Pilih dan colek " + names[id]);
    scene.append(el);
    return { id, el, i, speed: i ? 46 : 52 };
  });
  let room = rooms[0], meeting, view, lastTime, frame, clock = 0, nextHelp = 30000;
  const position = a => {
    const depth = (1 + (a.y - 350) / 1050) * (a.i ? .94 : 1);
    // Persentase mengikuti ukuran bidang tombol (18% x 36% dari adegan).
    a.el.style.transform = `translate3d(${(a.x / (440*.18)*100-50).toFixed(2)}%,${(a.y / (478*.36)*100-97).toFixed(2)}%,0) scale(${depth.toFixed(3)})`;
    a.el.classList.toggle("face-left",a.left);
  };
  function rest(a) {
    if (a.goal) a.gait?.(0,0,0);
    a.goal = null;
    a.el.classList.remove("walking");
    if (meeting || a.left === undefined) a.left = !!a.i;
    a.wait = clock + 2800 + Math.random()*4500;
    position(a);
  }
  function relocate() {
    room = rooms[Number(scene.classList.contains("outside"))];
    for (const a of actors) {
      a.left = !!a.i;
      a.index = 0;
      [a.x,a.y] = room[a.id][0];
      rest(a);
      a.wait = clock + 1250 + a.i*1200;
    }
    if (meeting) converge(true);
  }
  function end() {
    meeting = null;
    delete scene.dataset.care;
    delete scene.dataset.initiator;
    scene.dispatchEvent(new Event("carechange"));
    for (const a of actors) {
      delete a.el.dataset.pose;
      a.el.classList.remove("giving");
      rest(a);
      a.wait = clock + 565;
      a.index = -1;
    }
    if (reduce.matches) relocate();
  }
  function contact() {
    if (meeting.until) return;
    const { action, giver, automatic } = meeting;
    meeting.until = clock + 4000;
    for (const a of actors) {
      a.el.dataset.pose = action;
      a.el.classList.toggle("giving",a.id === giver);
    }
    scene.dataset.care = action;
    onContact(action,giver,automatic);
  }
  function go(a, point, instant) {
    const dx=point[0]-a.x, dy=point[1]-a.y;
    const distance=Math.hypot(dx,dy);
    if (instant || reduce.matches || distance<1) {
      [a.x,a.y] = point;
      rest(a);
    } else {
      const duration=distance/(meeting?88:a.speed)*1000+260;
      a.goal = {point,dx,dy,distance,duration,elapsed:0};
      a.left = meeting || Math.abs(dx)<9 ? !!a.i : dx<0;
      a.el.classList.toggle("walking",distance>8);
    }
  }
  function converge(instant) {
    const [x,y] = room.center;
    const gap = {hug:19.5, pat:21, snuggle:20}[meeting.action];
    for (const a of actors) {
      const front = a.id === meeting.giver;
      go(a, [x+(a.i ? gap : -gap),y + (front ? 2 : -2)],instant);
    }
    if (actors.every(a=>!a.goal)) contact();
  }
  function meet(action,giver,automatic=false) {
    if (actors.some(a=>a.el.hidden || a.el.matches(":active,[data-action=held]"))) return false;
    // Jika pilihan berubah di tengah langkah, hanya pilihan terakhir mendapat hadiah.
    if (meeting && !meeting.until) {
      if (automatic) return false;
      meeting = {action,giver,automatic};
      scene.dataset.initiator = giver;
      scene.dispatchEvent(new Event("carechange"));
      converge(false);
      return true;
    }
    if (meeting && (automatic || meeting.action === action && meeting.until-clock > 3000)) return false;
    if (meeting) end();
    for (const a of actors) {
      if (a.goal) rest(a);
    }
    nextHelp = clock + 60000;
    meeting = {action,giver,automatic};
    scene.dataset.initiator = giver;
    scene.dataset.care = "approach";
    scene.dispatchEvent(new Event("carechange"));
    converge(false);
    return true;
  }
  function advance(a,dt) {
    if (a.el.hidden || (!meeting && a.el.matches("[data-action],:active,:focus-visible"))) return;
    if (!a.goal && !meeting && clock >= a.wait && !reduce.matches) {
      a.index = (a.index+1) % room[a.id].length;
      go(a,room[a.id][a.index],false);
    }
    if (!a.goal) return;
    const goal=a.goal;
    const [x,y]=goal.point;
    goal.elapsed+=dt;
    const t=clamp(goal.elapsed/goal.duration);
    if (t>=1 || reduce.matches) {
      a.x=x;
      a.y=y;
      rest(a);
      return;
    }
    // Dipercepat di awal dan direm di akhir, dengan kecepatan stabil di bagian tengah.
    const ramp=.2;
    const edge=Math.min(t,1-t);
    const part=(edge<ramp ? edge*edge/(2*ramp) : edge-ramp/2)/(1-ramp);
    const u=t<.5?part:1-part;
    const arc=(meeting?1:4)*Math.sin(u*Math.PI);
    a.x=x-goal.dx*(1-u)-arc*goal.dy/goal.distance;
    a.y=y-goal.dy*(1-u)+arc*goal.dx/goal.distance;
    const weight=smooth(clamp(edge/.22))*Math.min(1,goal.distance/26);
    if (goal.distance>8) a.gait(goal.distance*u/(a.i?55:59),weight,Math.abs(goal.dx)/goal.distance);
    position(a);
  }
  function animate(now) {
    frame = 0;
    const dt = Math.min(80, now - (lastTime ?? now));
    lastTime = now;
    if (!document.querySelector("dialog[open]")) {
      clock += dt;
      for (const a of actors) advance(a,dt);
      if (meeting) {
        if (meeting.until && clock >= meeting.until) end();
        else if (!meeting.until && actors.every(a=>!a.goal)) contact();
      } else if (clock >= nextHelp && !reduce.matches) {
        nextHelp = clock + 60000;
        // Saling menenangkan tanpa menghabiskan stok atau mencetak XP otomatis.
        const need = id => Math.min(state.people[id].stats.mood, state.people[id].stats.sayang);
        const id = need("ndut") < need("diky") ? "ndut" : "diky";
        if (need(id) < 45) meet(state.people[id].stats.mood < 45 ? "pat" : "hug",other(id),true);
      }
    }
    schedule();
  }
  function schedule() {
    if (!frame && !document.hidden && !state.sleeping && (!reduce.matches || meeting)) {
      frame = requestAnimationFrame(animate);
    }
  }
  function refresh() {
    const key = [state.outfit,...state.accessories].join("|");
    if (meeting && actors.some(a=>state.people[a.id].sleeping)) end();
    for (const a of actors) {
      const sleeping = state.people[a.id].sleeping;
      if (sleeping && !a.el.hidden) rest(a);
      a.el.hidden = sleeping;
      a.el.setAttribute("aria-pressed",a.id===state.selected);
      if (view !== key) {
        a.el.innerHTML = `<span class="facing">${figureSVG(a.id,state)}</span>`;
        a.gait = prepareGait(a.el);
      }
    }
    view = key;
    schedule();
  }
  scene.addEventListener("roomchange",relocate);
  document.addEventListener("visibilitychange",()=>{lastTime=null;schedule();});
  reduce.addEventListener("change",()=>{
    if (reduce.matches) {
      if (meeting) converge(true);
      else relocate();
    }
    schedule();
  });
  relocate();
  refresh();
  return { actors, refresh, meet(action,giver) {
    const accepted = meet(action,giver);
    schedule();
    return accepted;
  } };
}
