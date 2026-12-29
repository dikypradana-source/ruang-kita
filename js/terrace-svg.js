// Latar dilukis dalam bidang 1254 x 1254. Sorot lampu dan titik tumbuh
// mengikuti koordinat lukisan, sedangkan navigasi tetap memakai 440 x 478.
const repeat = (n, render) => Array.from({length:n}, (_,i)=>render(i)).join("");

function materials(){
  return `<defs>
    <radialGradient id="porch-amber">
      <stop stop-color="#fff7bf" stop-opacity=".94"/><stop offset=".22" stop-color="#ffc65d" stop-opacity=".48"/>
      <stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="porch-headlamp">
      <stop stop-color="#fff"/><stop offset=".17" stop-color="#fffde9"/>
      <stop offset=".34" stop-color="#fff8c9" stop-opacity=".68"/><stop offset="1" stop-color="#ffcb6c" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="porch-beam" x1=".64" x2=".4" y2="1">
      <stop stop-color="#fffcdf" stop-opacity=".56"/><stop offset="1" stop-color="#ffedb6" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="porch-leaf" x1=".15" x2=".76" y2="1">
      <stop stop-color="#e1e87b"/><stop offset=".27" stop-color="#a7b936"/>
      <stop offset=".62" stop-color="#55751e"/><stop offset="1" stop-color="#1d3b13"/>
    </linearGradient>
    <linearGradient id="porch-bud" x2=".91" y2=".36">
      <stop stop-color="#fff3a5"/><stop offset=".28" stop-color="#ffac68"/>
      <stop offset=".73" stop-color="#ec5334"/><stop offset="1" stop-color="#91231e"/>
    </linearGradient>
    <radialGradient id="porch-earth">
      <stop stop-color="#191009" stop-opacity=".92"/><stop offset="1" stop-color="#2e1907" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="porch-stem">
      <stop stop-color="#e3da6a"/><stop offset=".25" stop-color="#849630"/><stop offset="1" stop-color="#1d3b12"/>
    </linearGradient>
  </defs>`;
}

// Gunakan kelopak yang sama untuk bunga panen di vas kamar.
export function flower(key="vase"){
  const color="hibiscus-"+key;
  return `<g stroke="none">
    <defs>
      <linearGradient id="${color}" x1=".3" x2=".55" y2="1">
        <stop stop-color="#ffdc92"/><stop offset=".17" stop-color="#ff9466"/>
        <stop offset=".65" stop-color="#e84731"/><stop offset="1" stop-color="#8c1d1f"/>
      </linearGradient>
    </defs>
    ${repeat(5,i=>`<g transform="rotate(${i*72-23})">
      <path fill="url(#${color})" d="M0 2C-6-2-15-13-8-16Q-6-20-2-18Q3-23 6-18Q13-19 11-14Q14-11 7-6Z"/>
      <path fill="#ffc07b" opacity=".44" d="M-1-1Q-9-9-7-15Q-5-9-1-1M0-2Q0-11 4-18L3-8ZM3-3Q5-11 11-14L8-9Z"/>
      <path fill="none" stroke="#ffd69b" stroke-width=".48" d="M-9-15Q-6-20-2-18Q3-23 6-18"/>
    </g>`)}
    <circle r="2.8" fill="#942218"/>
    <path stroke="#ffc54d" stroke-width="1.1" d="M0 1Q-2-7-9-9" fill="none"/>
    ${repeat(8,i=>`<circle cx="${-9+Math.cos(i*2.4)*2.5}" cy="${-9+Math.sin(i*2.4)*2}" r=".88" fill="${i%2?"#ffef88":"#ffa12d"}"/>`)}
  </g>`;
}

function leaf(x,y,angle,scale,side=1){
  return `<g transform="translate(${x} ${y}) scale(${side*scale} ${scale}) rotate(${angle})">
    <path d="M1 0C-18-9-25-47-103-38Q-73-24-62-8Q-46 12 1 0Z" fill="url(#porch-leaf)" stroke="#3e531b" stroke-width="1.6"/>
    <path d="M-102-38Q-44-38 1 0Q-58 17-71-19Z" fill="#193511" opacity=".29"/>
    <path d="M0 0Q-45-32-96-37" fill="none" stroke="#c5d55c" stroke-width="2"/>
    <path d="M-96-38C-47-44-24-26-18-19Q-53-38-96-38" fill="#fff291" opacity=".65"/>
    <path d="M-26-16l-2-9M-35-20l-8-11M-53-27l-9-8M-27-13l-13 9M-38-19l-16 3M-56-27l-11 2"
      stroke="#bbcc6a" fill="none" stroke-width="1.5" opacity=".42"/>
  </g>`;
}

export function plantSVG(stage) {
  const step=[0,1,2,3].includes(stage)?stage:0;
  const height=[45,91,130,142][step];
  return `<g stroke="none">
    <ellipse cx="13" cy="1" rx="75" ry="19" fill="url(#porch-earth)"/>
    <g class="sway-leaf">
      <path fill="url(#porch-stem)" d="M-5 2Q-19 -${height*.56} 0 -${height}L6 -${height}Q-8 -${height*.39} 6 2Z"/>
      ${step===0?leaf(-4,-18,7,.68)+leaf(-3,-30,17,.55,-1):
      leaf(-7,-38,6,1.12)+leaf(-6,-40,-3,1,-1)+leaf(-4,-65,26,.8,-1)+leaf(-4,-76,12,.74)}
      ${step>=2?leaf(-4,-92,35,.54)+leaf(-3,-103,27,.53,-1):""}
      ${step===2?`<g transform="translate(4 -125) rotate(9)">
          <path fill="url(#porch-bud)" d="M0 3Q-44-10-1-61Q38-14 0 3"/>
          <path fill="none" stroke="#ffe49b" stroke-width="3" opacity=".6" d="M-8-11Q-23-30-1-57"/>
          <path fill="url(#porch-leaf)" d="M0 10Q-23 1-22-29L-8-10L-4-26L3-7L22-27Q21 4 0 10"/>
      </g>`:""}
      ${step===3?`<g transform="translate(4 -148) rotate(11) scale(3.35 3.03)">${flower("porch")}</g>`:""}
    </g>
    <ellipse cy="4" rx="17" ry="4" fill="url(#porch-earth)"/>
  </g>`;
}

function lens(x,y,shape,r){
  return `<path d="${shape}" fill="#fff6b7" opacity=".83"/>
    <ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.9}" fill="url(#porch-headlamp)"/>
    <ellipse cx="${x}" cy="${y}" rx="${r*1.5}" ry="5" fill="url(#porch-headlamp)" opacity=".52"/>`;
}

function headlights(car,bike){
  return `<g stroke="none">
    ${car?`<g id="athena-light">
      <path d="M108 509L135 527L90 741H-130ZM293 538L377 509L307 769H-4Z" fill="url(#porch-beam)" opacity=".72"/>
      <ellipse cx="119" cy="707" rx="240" ry="44" fill="url(#porch-amber)" opacity=".6"/>
      ${lens(118,525,"M104 531L111 507Q124 510 134 534L132 543Z",56)}
      ${lens(337,531,"M291 543Q309 519 374 506L358 541L305 550Z",86)}
      ${lens(336,616,"M328 617a8 8 0 1 0 16 0a8 8 0 1 0-16 0",26)}
      ${lens(95,604,"M89 604a6 8 0 1 0 12 0a6 8 0 1 0-12 0",21)}
    </g>`:""}
    ${bike?`<g id="vario-light">
      <path d="M808 488L880 465L755 744H486Z" fill="url(#porch-beam)"/>
      <ellipse cx="625" cy="703" rx="153" ry="32" fill="url(#porch-amber)" opacity=".64"/>
      ${lens(830,494,"M805 511L813 484Q825 496 874 467L860 484L816 514Z",88)}
      ${lens(860,418,"M849 415L878 411L864 426L848 428Z",42)}
    </g>`:""}
  </g>`;
}

function atmosphere(){
  const bulbs=[[46,101],[162,145],[292,174],[436,188],[570,179],[697,145]];
  return `<g class="view-far">
    <g class="night-sky" fill="#fff5cf">
      ${repeat(22,i=>`<circle class="twinkle" cx="${116+i*73%589}" cy="${11+i*97%118}" r="${1+i%4*.37}" style="animation-delay:-${i*.47}s"/>`)}
    </g>
    <g class="beams" fill="url(#porch-beam)" opacity=".28" transform="rotate(-42 0 45)">
      <path d="M-20 43H12L78 588H-36ZM18 43H27L126 533H100Z"/>
    </g>
    <g class="dust" fill="#fff0ae">
      ${repeat(18,i=>`<circle cx="${12+i*79%451}" cy="${63+i*119%356}" r="${1.1+i%3*.42}" opacity=".68"/>`)}
    </g>
  </g>
  <g class="lamp-glow">
    ${bulbs.map(([x,y],i)=>`<circle class="twinkle" cx="${x}" cy="${y}" r="55" fill="url(#porch-amber)" opacity=".7" style="animation-delay:-${i*1.37}s"/>`).join("")}
    <circle cx="855" cy="308" r="126" fill="url(#porch-amber)" opacity=".56"/>
  </g>
  <g class="rain-glass" stroke-linecap="round">
    <g class="drops" stroke="#f4ffff" stroke-width="2" opacity=".52">
      ${repeat(122,i=>`<path d="M${i*229%1300} ${i*139%800-80}l-6 ${11+i%6*3}"/>`)}
    </g>
    <g stroke="#d7ecf4" fill="none" stroke-width="2" opacity=".46">
      ${repeat(24,i=>`<ellipse cx="${20+i*79%1220}" cy="${686+i*27%42}" rx="${3+i%6*1.7}" ry="2"/>`)}
    </g>
  </g>`;
}

export function terraceSVG({stage,car,bike}){
  return `<svg aria-hidden="true" viewBox="0 0 440 478" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    ${materials()}
    <image href="./assets/rooms/terrace.png" class="hd-day" width="440" height="478" preserveAspectRatio="none"/>
    <image href="./assets/rooms/terrace-night.png" class="hd-night" width="440" height="478" preserveAspectRatio="none"/>
    <g transform="scale(${440/1254} ${478/1254})">
      ${atmosphere()}
      ${headlights(car,bike)}
      <g class="view-near">
        <g transform="translate(933 898)">${plantSVG(stage)}</g>
      </g>
    </g>
  </svg>`;
}

