import {state,update,subscribe} from "./state.js";
import {burst} from "./effects.js";
import {sound} from "./audio.js";
import {CONFIG} from "./config.js";
import {icon} from "./room-svg.js";
import {terraceSVG,flower} from "./terrace-svg.js";

export function mountTerrace(scene,toast){
  const $=id=>document.getElementById(id);
  scene.insertAdjacentHTML("beforeend",`<div id="patio" hidden><div id="yard"></div>
  ${[["car","Lampu Athena",5,30,44,23],["bike","Lampu Vario 125",63,30,32,23],["sign","Papan penunjuk",42,18,21,12],["plant","Siram atau panen",63,63,23,24]].map(([id,label,x,y,w,h])=>
    `<button class="spot" id="${id}" aria-label="${label}" style="--x:${x}%;--y:${y}%;--w:${w}%;--h:${h}%"><span>${icon(id==="plant"?"heart":id==="sign"?"right":"sun")}</span></button>`).join("")}
  <button class="wash" id="wash-car">Cuci Athena</button><button class="wash" id="wash-bike">Cuci Vario</button>
  <div id="links" hidden></div></div>
  <nav id="travel"><button id="prev">${icon("left",19)}</button><strong aria-live="polite" id="place"></strong><button id="next">${icon("right",19)}</button></nav>`);
  $("art").insertAdjacentHTML("beforeend",`<g id="bouquet" transform="translate(315 397) scale(.65)"><path d="M0 0v-34" stroke="#537044" stroke-width="5"/><path fill="#adcec1" d="M-9-11H9Q25 16 0 15Q-25 16-9-11Z"/><g transform="translate(0 -37)">${flower()}</g></g>`);
  // Latar terpisah agar lapisan lama bisa keluar saat tombol sudah berpindah.
  scene.insertBefore($("yard"),$("drawing"));
  let outside=false,last="",start,suppress=0;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let slides=[];
  function stopTravel(){
    for(const a of slides){a.onfinish=null;a.cancel();}
    slides=[];
    $(outside?"drawing":"yard").hidden=true;
  }
  reduced.addEventListener("change",stopTravel);
  function draw(){

    const g=state.garden;
    $("bouquet").style.display=g.flower?"":"none";
    scene.classList.toggle("outside",outside);
    $("hotspots").hidden=outside;
    if(!slides.length){
      $("drawing").hidden=outside;
      $("yard").hidden=!outside;
    }
    $("patio").hidden=!outside;
    $("place").textContent=outside?"Teras Santai":"Kamar Utama";
    scene.setAttribute("aria-label",$("place").textContent);
    for(const id of ["prev","next"])$(id).setAttribute("aria-label",outside?"Kamar Utama":"Teras Santai");
    for(const id of ["car","bike"])$(id).setAttribute("aria-pressed",!!g[id]);
    const key=[g.stage,g.car,g.bike].join();
    if(key!==last){$("yard").innerHTML=terraceSVG(g);last=key;}
    $("plant").setAttribute("aria-label",["Siram tunas","Siram tanaman berdaun","Siram kuncup","Panen bunga"][g.stage]);
  }
  function travel(dir){
    stopTravel();
    sound("travel");
    outside=!outside;
    $("speech").hidden=true;
    if(document.activeElement.closest("#hotspots,#patio"))$("next").focus({preventScroll:true});
    $("links").hidden=true;
    draw();
    scene.dispatchEvent(new Event("roomchange"));
    if(reduced.matches)return;
    const current=$(outside?"yard":"drawing");
    const former=$(outside?"drawing":"yard");
    former.hidden=false;
    const slide=(node,from,to,opacity=1)=>{
      if(!node)return;
      slides.push(node.animate([{transform:`translateX(${dir*from}%)`,opacity},{transform:`translateX(${dir*to}%)`,opacity:1}],
        {duration:480,easing:"cubic-bezier(0.22, 1, 0.36, 1)"}));
    };
    slide(current,100,0);
    slide(former,0,-100);
    slide(current.querySelector(".view-far,#room-back"),-9,0);
    slide(current.querySelector(".view-near,#room-front"),14,0);
    slide($("pet"),35,0,.35);
    slides[0].onfinish=stopTravel;
  }
  $("prev").onclick=()=>travel(-1);
  $("next").onclick=()=>travel(1);
  document.addEventListener("keydown",e=>{
    if(document.querySelector("dialog[open]")||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==="Escape")$("links").hidden=true;
    if(["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();travel(e.key==="ArrowLeft"?-1:1);}
  });
  scene.addEventListener("pointerdown",e=>{
    start=e.isPrimary&&!e.target.closest('#pet,.resident,#travel,#links,[data-phase="rain"] .spot[data-panel="window"]')?e:null;
  });
  scene.addEventListener("pointercancel",()=>{start=null;});
  scene.addEventListener("pointerup",e=>{
    if(!start||start.pointerId!==e.pointerId)return;
    const dx=start.clientX-e.clientX,dy=start.clientY-e.clientY;
    start=null;
    if(Math.abs(dx)>Math.max(50,Math.abs(dy)*1.6)){suppress=performance.now()+300;travel(Math.sign(dx));}
  });
  scene.addEventListener("click",e=>{
    if(e.detail&&performance.now()<suppress){e.stopPropagation();e.preventDefault();}
  },true);
  for(const id of ["car","bike"]){
    $(id).onclick=()=>{
      update(s=>{s.garden[id]=!s.garden[id];});
      toast("Lampu "+(state.garden[id]?"menyala":"padam"));
    };
    $("wash-"+id).onclick=()=>{
      const paid=update(s=>{
        if((s.garden[id+"Day"]??-1)>=s.journal.day)return false;
        s.garden[id+"Day"]=s.journal.day;s.coins+=10;return true;
      });
      burst("foam",$(id));
      sound("wash");
      toast(paid?"Kinclong! +10 koin":"Sudah bersih. Hadiah lagi besok, ya.");
    };
  }
  $("plant").onclick=()=>toast(update(s=>{
    const g=s.garden;
    if(g.stage===3){burst("star",$("plant"));sound("coin");g.stage=0;g.flower=true;s.coins+=25;return "Panen +25 koin! Bunga menghiasi meja kamar.";}
    const wait=Math.ceil((g.watered+21600000-Date.now())/60000);
    if(wait>0)return `Siram lagi dalam ${Math.floor(wait/60)} jam ${wait%60} menit.`;
    burst("water",$("plant"));
    sound("water");
    g.watered=Date.now();
    return ["Daunnya tumbuh!","Muncul kuncup!","Bunga mekar! Ketuk untuk panen."][g.stage++];
  }));
  const links=$("links");
  for(const item of CONFIG.linkEksternal){
    try{
      const url=new URL(item.url);
      if(url.protocol!=="https:")continue;
      const a=document.createElement("a");
      a.href=url.href;a.textContent=item.nama||url.hostname;a.target="_blank";a.rel="noopener noreferrer";links.append(a);
    }catch{}
  }
  if(!links.childElementCount)links.textContent="Belum ada tautan kenangan.";
  links.insertAdjacentHTML("beforeend",'<button>Tutup</button>');
  links.lastChild.onclick=()=>{links.hidden=true;$("sign").focus();};
  $("sign").onclick=()=>{links.hidden=!links.hidden;if(!links.hidden)links.firstElementChild.focus();};
  draw();subscribe(draw);
}
