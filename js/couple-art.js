import { itemDrawing } from "./item-art.js";

// Warna dan ID unik untuk setiap ilustrasi, termasuk pratinjau di dialog.
let serial = 0;
const palette = {
  skin: ["#ffdfb6","#d89461","#8a4330"],
  peach: ["#ffeed1","#efb67e","#aa5b3e"],
  ink: ["#6a4432","#332421","#191918"],
  cocoa: ["#a2653e","#6b3624","#311917"],
  sea: ["#94b9ac","#417e77","#1c4545"],
  steel: ["#8494a1","#445e77","#243448"],
  mauve: ["#f6d0bb","#c7837d","#925456"],
  cloth: ["#fffdef","#f3e3c9","#cca780"],
  coral: ["#f59673","#c35942","#813625"],
  indigo: ["#605b5c","#37353b","#232024"],
  foam: ["#fffef7","#fff5da","#addad4"],
  porcelain: ["#fffae8","#e6ebe0","#87b2ac"],
  quilt: ["#abc698","#759f82","#3d6658"],
  honey: ["#fff8a9","#ffcd67","#ce773d"],
};
const heart = '<path d="M0 8C-22-5-7-15 0-7C7-15 22-5 0 8Z" fill="#df6754" stroke="#85392e" stroke-width="1.7"/>';
function paints(key) {
  return `<defs>
    ${Object.entries(palette).map(([name,[light,mid,shadow]])=>`<linearGradient id="${key+name}" x1=".2" x2=".7" y2="1">
      <stop stop-color="${light}"/><stop offset=".6" stop-color="${mid}"/><stop offset="1" stop-color="${shadow}"/>
    </linearGradient>`).join("")}
    <radialGradient id="${key}cheek"><stop stop-color="#e55c44" stop-opacity=".5"/><stop offset="1" stop-color="#c1573f" stop-opacity="0"/></radialGradient>
    <radialGradient id="${key}face" cx=".39" cy=".38" r=".64">
      <stop stop-color="#ffce9c"/><stop offset=".72" stop-color="#e59a62"/><stop offset="1" stop-color="#ac5e3b"/>
    </radialGradient>
    <radialGradient id="${key}rose" cx=".26" cy=".4" r=".8">
      <stop stop-color="#ffebc9"/><stop offset=".68" stop-color="#f9c18a"/><stop offset="1" stop-color="#b9684b"/>
    </radialGradient>
    <radialGradient id="${key}highlight"><stop stop-color="#fff9d7" stop-opacity=".6"/><stop offset="1" stop-color="#fff5cb" stop-opacity="0"/></radialGradient>
    <radialGradient id="${key}shade"><stop stop-color="#4e2720" stop-opacity=".56"/><stop offset="1" stop-color="#582817" stop-opacity="0"/></radialGradient>
    <pattern id="${key}stitch" width="22" height="22" patternUnits="userSpaceOnUse">
      <path d="M0 0L22 22M0 22L22 0" stroke="#f7ecc0" stroke-width="1.1" stroke-opacity=".58"/>
      <circle cx="11" cy="11" r="2" stroke="none" fill="#ffeac8"/>
    </pattern>
  </defs>`;
}

function accessoriesFor(woman,items) {
  const extras = woman ? {
    bow: '<g transform="translate(28 -24) rotate(24)"><path d="M0 0Q-19-19-15 3Q-15 12 0 3Q18 13 16 1Q16-16 0 0Z" fill="#ed7359"/><circle r="4" fill="#ffd38b"/></g>',
    daisy: `<g transform="translate(16 -38) scale(.38)">${itemDrawing("daisy")}</g>`,
    cherries: `<g transform="translate(15 -39) scale(.39)">${itemDrawing("cherries")}</g>`,
    hearts: `<g transform="translate(-32 -22) scale(.81)">${itemDrawing("hearts")}</g>`,
  } : {
    hat: `<g transform="translate(-3 -37) rotate(-9)">
      <path fill="#729677" d="M-38 8Q-35-24 0-23Q35-24 37 8Z"/>
      <path d="M-21 5Q-21-10-12-19M-7 4L-3-19M9 4L5-19M25 7Q23-8 14-16" fill="none" stroke="#466f60"/>
      <circle cy="-23" r="7" fill="#ffebcc"/>
      <path fill="#abc79e" d="M-38 4Q-2-4 38 4L39 16Q0 11-39 16Z"/>
      ${[-31,-21,-11,-1,9,19,29].map(x=>`<path d="M${x} 5v6" stroke="#628366"/>`).join("")}</g>`,
    beret: `<g transform="rotate(-12 -4 -40) translate(-45 -74) scale(1.17 .97)">${itemDrawing("beret")}</g>`,
    frog: `<g transform="translate(-46 -75) scale(1.22 1.12)">${itemDrawing("frog")}</g>`,
    glasses: `<g fill="none"><circle cx="-11" cy="5" r="12"/><circle cx="18" cy="5" r="12"/>
      <path d="M1 4q3-3 5 0M-23 2l-9-4M30 2l4-3"/><path d="M-19 3q0-4 5-6M10 3q0-4 5-6" stroke="#fff9df"/></g>`,
    shades: `<g transform="translate(-27 -21) scale(.86)">${itemDrawing("shades")}</g>`,
  };
  return items.map(id=>Object.hasOwn(extras,id)?extras[id]:"").join("");
}

// Kepala tiga perempat, dengan titik pandang ke arah pasangan.
function head(woman,paint,items,closed) {
  const skin=paint(woman?"rose":"face");
  const hair=paint(woman?"cocoa":"ink");
  const side=woman?-1:1;
  const eyes=[-13,13].map(x=>`<g transform="translate(${x} 1) scale(${x>0?.85:1} 1)">
    <path d="M-10-8Q-6 -13 1-11L8-9Q9-6 4-7Q-4-10-10-8Z" fill="${hair}" opacity="${woman?.67:.95}"/>
    <path d="M-9-2Q-5-8 7-2Q-2-5-9-2Z" fill="#854229" opacity=".43"/>
    <g class="m-eyes">
      <path d="M-8 0Q-1-5 7 1Q1 6-8 0" fill="#ffeeda"/>
      <ellipse cx="1.5" cy=".6" rx="3.65" ry="3.1" fill="#321a16"/>
      <circle cx="1.5" cy=".6" r="2.4" fill="#1d1516"/>
      <path d="M-1 2Q0 4 4 2" stroke="#945431" stroke-width=".9" fill="none"/>
      <circle cx=".2" cy="-.6" r="1" fill="white"/>
      <path d="M-9-1Q-2-6 7 1Q-4-3-7 1Z" fill="#311818" stroke="#311818" stroke-width="${woman?1:.5}"/>
      ${woman?'<path d="M-6-1L-10-4L-8-.5Z" fill="#2a1914"/>':""}
    </g>
    <path class="m-dream" d="M-8 0Q-1 5 7 .5" stroke="#39251b" stroke-width="2.2" fill="none"/>
    <ellipse cy="10" rx="11" ry="8" fill="${paint("cheek")}"/>
    <ellipse cy="6" rx="8" ry="3" fill="${paint("highlight")}" opacity=".5"/>
    </g>`).join("");
  const fringe=woman?`
    <path fill="${hair}" d="M-31 15C-44-6-40-42-8-44Q33-50 34-10L28-2Q18-21 5-29C1-17-15-16-21-5Q-27 1-26 12Z"/>
    <path d="M-34 3C-23-10-14-8 0-27C-6-11-24-8-30 9Q-34 23-28 38C-47 19-29 3-24-2Z" fill="${hair}"/>
    <path d="M3-32Q-38-26-35 3M-3-28Q-8-22-15-20M12-34Q26-27 32-16M-31 2Q-42 15-33 28" fill="none" stroke="#dda878" stroke-width="1.4" opacity=".46"/>
    <path d="M-32 14q-4 16 1 16q6 0 2-16" stroke="#ffdb78" stroke-width="2.1" fill="none"/>`:
    `<path fill="${hair}" d="M-31 7Q-40-12-37-20L-42-19Q-36-28-29-30L-32-34L-20-36Q-6-48 16-43Q26-41 35-45L31-39Q38-36 39-29Q39-19 28-15L24-24Q18-18 6-17L12-22Q1-17-15-19L-22-12L-26 8Z"/>
    <path d="M-36-22Q-27-28-19-28M-24-30Q-6-42 10-38M-8-27Q6-24 21-31Q14-25 6-24M4-36Q27-31 34-39" stroke="#b4815b" stroke-width="1.7" fill="none" opacity=".42"/>
    <path d="M-23-22Q-35-13-32-2M-20-20L-28-10" stroke="#986341" stroke-width="1.3" fill="none" opacity=".42"/>`;
  return `<g class="${woman?"ndut":"diky"} face${closed?" resting":""}">
    <g transform="scale(${side} 1)" stroke="none">
      <path fill="${hair}" d="M-34 8C-48-53 32-63 32-12L28 11L-25 23Z"/>
      <path fill="${skin}" d="M-28 3Q-44-10-37 9Q-35 18-27 18Z"/>
      <path d="M-35 4q5-3 6 6l-4-1 1 4" fill="none" stroke="#9d5037" stroke-width="1.2"/>
      <path d="M-30-6Q-25-35-1-34Q26-32 29-13L28 12Q27 22 17 33Q9 42 0 38L-18 27Q-26 22-28 12Z" fill="${skin}" stroke="#69341f" stroke-width=".9"/>
      <path d="M-28 4Q-17-13-5-14Q11-15 20-23L28-11Q27-30-2-31Q-29-34-28 4" fill="#7d321e" opacity=".26"/>
      <path d="M-27 12Q-17 28 3 35Q13 39 20 29Q12 42 2 38L-17 27Q-24 23-27 12" fill="#713a2f" opacity=".3"/>
      <g transform="translate(6)">
        ${eyes}
        <path d="M1 -6C4-2 3 5 8 11Q6 16-1 15L-4 13Q2 13 1-6" fill="#aa543c" opacity=".32"/>
        <ellipse cx="1" cy="10" rx="4" ry="3" fill="${paint("highlight")}"/>
        <path d="M-3 14Q-2 12 0 14M3 14Q5 12 6 13" fill="none" stroke="#914128" stroke-width="1.25"/>
        <g class="m-smile">
          <path d="M-10 20Q-3 20 0 19L2 20L4 19L10 19Q2 31-10 20" fill="${woman?"#cc6756":"#b1634c"}"/>
          <path d="M-10 20Q-1 24 10 19" fill="none" stroke="#752f27" stroke-width="1.6"/>
          <path d="M-1 24h4" stroke="#ffc3a0" stroke-width=".9"/>
          <ellipse cy="28" rx="7" ry="2.6" fill="${paint("highlight")}"/>
        </g>
        <ellipse class="m-bite" cy="21" rx="5" ry="3" fill="#9f4633"/>
        <path class="m-annoyed" d="M-20-1l11 3-10 3M19-1l-10 3 10 3M-6 22q4-5 10 0" fill="none" stroke="#492623" stroke-width="1.8"/>
      </g>
      ${fringe}
    </g>
    <g transform="translate(${2*side} -3) scale(.93)" stroke-width="1.9">${accessoriesFor(woman,items)}</g>
  </g>`;
}

// Pisahkan kedua tubuh agar masing-masing dapat memulai interaksi.
function torso(woman,paint,pajamas,rank,bath) {
  const skin=paint(woman?"peach":"skin");
  const fabric=paint(pajamas?(woman?"mauve":"steel"):(woman?"coral":"sea"));
  const dress=woman?`<path fill="${fabric}" d="M-33 88C-35 76-19 75-9 65L11 66Q35 69 36 84Q33 119 29 135C40 149 66 158 58 183C53 202 5 204-40 193C-66 187-60 160-32 142Q-29 112-33 88Z"/>
    <path d="M-29 135Q2 138 29 132M-30 140Q1 143 30 137M-9 149Q-15 171-32 183M10 148Q27 182 48 180" fill="none" stroke="#883b36" opacity=".62"/>
    <path stroke="#fff1c9" fill="none" stroke-dasharray="3 5" d="M-47 177Q-24 199 49 181"/>
    <path fill="${paint("cloth")}" d="M-18 71Q-16 85-3 89L1 81Q10 94 20 70L10 67Z"/>
    <path fill="#401a14" opacity=".27" stroke="none" d="M-26 89Q-27 122-14 133L-29 133L-24 122ZM-1 145C-4 171 11 172 12 190C8 179-7 169-1 145M32 144Q35 161 54 169Q42 166 32 144M-20 150Q-37 167-38 183Q-37 161-20 150"/>
    <path d="M2 86Q-1 110 3 131M12 153Q16 173 44 184M-28 147Q-48 161-48 174" stroke="#fff6d2" opacity=".31" stroke-width="2.3" fill="none"/>
    <path fill="${paint("indigo")}" d="M-20 171Q-43 156-49 173Q-56 188-30 191L-18 181Z"/>
    <path fill="${paint("cloth")}" d="M-24 169Q3 180-8 193Q-18 205-37 189Z"/>
    <path stroke="#e88c6b" d="M-22 172l-11 18m16-15-11 17"/>`:
    `<path fill="${fabric}" d="M-36 94Q-42 79-24 71L-10 65H13Q42 71 41 97L39 159H-37Z"/>
    <path fill="${paint("cloth")}" d="M-15 70L-2 158H20L19 72Z"/>
    <path fill="${fabric}" d="M-11 63L1 140L-17 94L-12 89L-24 83L-17 67ZM11 65L18 124L30 88L25 83L29 80L18 68Z"/>
    <path fill="#2b1c17" opacity=".24" stroke="none" d="M-13 78L-25 87L-33 137L-23 136L-11 114L-26 125L-21 93ZM24 113Q35 107 40 85L39 139L26 144L36 111ZM-6 111Q10 146 16 144L3 151Z"/>
    <path d="M-35 83l10-7m-3 27-2 14m58-2l7-4" fill="none" stroke="#b3e5c8" opacity=".5" stroke-width="1.9"/>
    <path fill="${paint("indigo")}" d="M-22 153Q12 158 33 147Q64 131 64 158Q59 176 12 193L-25 180Z"/>
    <path fill="${paint("cloth")}" d="M6 180Q-26 169-26 188Q-25 200 14 195Z"/>
    <path fill="${paint("indigo")}" d="M-41 145C-70 149-52 182-28 186L17 195L30 174L-8 159Q-27 142-41 145Z"/>
    <path stroke="#9691a0" fill="none" d="M-47 160Q-47 172-29 176L12 186" opacity=".65"/>
    <path fill="${paint("cloth")}" d="M25 173Q60 173 53 190Q53 203 14 194Z"/>
    <path d="M28 176l-8 17m14-17-8 18" stroke="#78a089"/>`;
  return `<g>
    ${woman?`<path fill="${paint("cocoa")}" d="M-22 35C-19 68-56 81-30 120Q-45 119-34 135Q0 146 43 124Q32 121 43 108C55 83 21 67 22 35Z"/>
    <path d="M32 85Q39 95 36 109" fill="none" stroke="#9f5838" stroke-width="4"/>`:""}
    ${bath?`<path fill="${skin}" d="M-40 132Q-45 104-23 99L-9 93V74H9V93Q41 99 42 110L43 132Z"/>`:dress}
    <g transform="translate(0 ${bath?24:0})">
      <path fill="${skin}" d="M-11 48L-12 69Q2 85 13 70L10 49Z"/>
      <path d="M-11 49L-11 65L4 70L11 64V49Z" stroke="none" fill="#713121" opacity=".4"/>
      ${woman&&!bath?`<path fill="none" d="M-16 68Q2 115 16 68" stroke="#fce388" stroke-width="1.4"/><circle cx="1" cy="90" r="2.2" fill="#ffd96f" stroke="#995538"/>`:""}
    </g>
    ${!bath && rank?`<g transform="translate(${woman?2:6} 119) scale(.56)">${rank===1?'<circle r="7" fill="#ffcb76"/>':rank===2?heart:'<path fill="#ffcf61" d="M-13-8l8 5 5-9 6 9 7-5-3 15h-20Z"/>'}</g>`:""}
  </g>`;
}

function arms(woman,paint,pajamas,gesture,active) {
  // Gambar lengan luar sekali, lalu cerminkan untuk sisi kanan.
  const shirt=paint(pajamas?(woman?"mauve":"steel"):(woman?"coral":"sea"));
  const skin=paint(woman?"peach":"skin");
  const cuff=paint("cloth");
  const cuddle=gesture==="hug" || (gesture==="snuggle"&&active);
  const patting=gesture==="pat" && active;
  const reach=cuddle || patting;
  const hand=`<path fill="${skin}" d="M-3-7L5-11Q10-14 13-9Q24-10 27-6Q28-3 25-3Q29 1 25 2Q25 5 21 5Q20 8 16 7L-4 6Z"/>
    <path fill="none" d="M15-4L25-3M15 0L25 2M14 4L21 5" stroke-width="1.2" stroke="#a85d44"/>
    <path stroke="#f9c555" d="M9-4l2 9"/>`;
  if (reach) {
    const high=active?0:21;
    const palm=patting?"translate(129 116) rotate(-10)":"translate(156 119) rotate(-8)";
    return `<g transform="translate(0 ${high})">
      <g class="reaching">
        <path fill="${skin}" d="${patting?
          "M52 131Q84 126 129 110L137 122Q94 146 58 149Z":
          "M64 128Q95 126 156 111L164 128Q104 148 58 148Z"}"/>
        <path fill="${shirt}" d="M54 ${73-high}Q35 ${67-high} 32 ${96-high}Q21 148 45 150L82 144L78 121L58 122Z"/>
        <path fill="${cuff}" d="M78 119L90 116L97 143L85 146Z"/>
        <path d="M44 124l10-6m-5 17 10-3" fill="none" stroke="#632f30" opacity=".55"/>
        <g transform="${palm}"><g class="${patting?"hand-pat":"hand-hug"}">
          <path d="M-6-6L2-12Q10-16 14-11L21-10C31-8 31 4 21 6Q9 11-5 9Z" fill="${skin}"/>
          <path d="M17-5h9M18 0h8M15 5h7" fill="none" stroke="#be7353" stroke-width="1.4"/>
          <path d="M13-3v6" stroke="#ffd45e" stroke-width="3"/>
        </g></g>
      </g>
    </g>`;
  }
  return `<path fill="${skin}" d="M48 128Q50 167 94 165L108 163L104 149Q60 152 65 126Z"/>
    <path fill="${shirt}" d="M49 72C31 72 30 111 35 134L41 144L67 135L61 101Q61 78 49 72Z"/>
    <path fill="${cuff}" d="M36 132L67 125L72 137L40 146Z"/>
    <path d="M40 114l14-16M40 120l12-6M38 104l5-20" stroke="#744234" opacity=".5"/>
    <g transform="translate(${woman?103:98} ${woman?153:161}) rotate(${woman?8:-10})">${hand}</g>`;
}

function bedding(paint) {
  return `<path fill="${paint("quilt")}" d="M25 102Q53 91 120 107Q176 95 217 107L231 175Q233 194 210 199Q94 216 20 193Q5 191 9 168Z"/>
    <path fill="${paint("stitch")}" stroke="none" d="M28 122H217L226 183Q109 210 16 184Z"/>
    <path d="M24 186Q115 209 216 186" fill="none" stroke="#48604d" stroke-width="4"/>
    <path stroke="none" fill="#1d362d" opacity=".22" d="M17 123Q59 130 76 149L59 133L79 139L43 122ZM158 122Q173 124 184 172Q180 139 158 122M209 122L182 137L202 122Z"/>
    <path fill="${paint("cloth")}" d="M17 104Q24 95 71 101Q99 105 119 106Q192 98 219 105L223 126Q193 120 121 128Q48 117 14 127Z"/>
    <path d="M21 116Q76 110 116 121M137 120Q180 110 215 117" stroke="#ad7d52" stroke-width="1.7" stroke-dasharray="4 4" fill="none"/>
    <g transform="translate(120 157) scale(1.5)">${heart}</g>
    <g class="m-zzz" fill="#573727" stroke="#fff1c6" stroke-width="5" paint-order="stroke" font-size="19" font-family="system-ui" font-weight="900"><text x="198" y="59">z</text><text x="210" y="40" font-size="26">Z</text></g>`;
}

function bathTub(paint){
  return `<path fill="${paint("porcelain")}" d="M9 129H231L213 176Q207 204 120 204Q32 204 26 173Z"/>
    <path d="M29 155Q64 176 201 160" stroke="#ffffeb" fill="none" stroke-width="6"/>
    <ellipse cx="120" cy="130" rx="114" ry="24" fill="${paint("foam")}"/>
    <path d="M14 127Q35 151 120 147Q209 148 226 125" fill="#9bcaba" stroke="#8ac7c0"/>
    <g fill="${paint("foam")}" stroke="#88b6ad" stroke-width="1.6">
      ${Array.from({length:18},(_,i)=>`<circle cx="${21+11.6*i}" cy="${126+Math.sin(i)*5}" r="${9+i*3%7}"/>`).join("")}
    </g>
    <path d="M6 126Q25 140 120 146Q210 144 234 125L234 138Q207 159 121 159Q28 155 6 139Z" fill="${paint("foam")}"/>
    <g transform="translate(65 161) rotate(6)"><path d="M-23-20L22-20L22 30H-19Z" fill="${paint("coral")}"/><path d="M-17 20h37m-37 4h37" stroke="#ffe3bf"/></g>
    <g transform="translate(192 134)"><path fill="${paint("honey")}" d="M-12 1C-27-17 0-25 0-6Q9 0 17-6Q15 18-9 11Q-17 9-12 1Z"/><path d="M-14-8l-7 2 8 3Z" fill="#e87b3c"/><circle cx="-9" cy="-10" r="1"/></g>
    <g fill="none" stroke="#fff9e5" stroke-width="3" opacity=".84">
      <path class="steam" d="M20 100q-12-13 0-24t-1-25"/>
      <path class="steam" style="animation-delay:-2s" d="M218 112q-12-13 0-24t-1-25"/>
    </g>`;
}

export function coupleSVG({level=1,accessories=[],sleeping=false,outfit}={},gesture="idle",giver="diky"){
  const key="pair"+(++serial)+"-";
  const paint=name=>`url(#${key+name})`;
  const rank=level>=13?3:level>=8?2:level>=4?1:0;
  const bath=gesture==="bath", hug=gesture==="hug", cozy=gesture==="snuggle";
  const pajamas=outfit==="sleep";
  const figures=[false,true].map(woman=>{
    const active=woman?giver==="ndut":giver==="diky";
    const side=woman?-1:1;
    const leaning=cozy&&!active;
    const shift=side*(hug?9:leaning?12:cozy?4:sleeping?5:0);
    const tilt=side*(hug?14:leaning?19:cozy?2:sleeping?10:4);
    const drop=leaning?16:woman?7:0;
    const faceX=side*(hug?14:leaning?28:cozy?6:sleeping?7:4);
    const faceY=(bath?67:sleeping?57:40)+drop;
    const scale=bath||sleeping?.85:.67;
    const x=(woman?165:75)+shift;
    return `<g class="person ${woman?"wife":"husband"}">
      <g transform="translate(${x} ${woman?5:0})">
        <g transform="translate(0 ${sleeping?11:0})">${torso(woman,paint,pajamas,rank,bath)}</g>
        <g transform="translate(${faceX} ${faceY-(woman?5:0)}) rotate(${tilt}) scale(${scale})">
          ${head(woman,paint,bath?[]:accessories,sleeping||bath||hug||leaning||(gesture==="pat"&&!active))}
        </g>
      </g>
    </g>`;
  });
  const solo=sleeping&&gesture==="solo";
  const pair=cozy&&giver==="ndut"?figures.reverse():figures;
  const people=solo?`<g transform="translate(${giver==="ndut"?-40:40} 0)">${figures[giver==="ndut"?1:0]}</g>`:pair.join("");
  const sleeve=woman=>`<g transform="${woman?"translate(240 3) scale(-1 1)":"translate(0 0)"}">
    ${arms(woman,paint,pajamas,gesture,woman?giver==="ndut":giver==="diky")}</g>`;
  return `<svg class="pair-art pose-${gesture} ${sleeping?"m-sleep":""}" viewBox="0 0 240 216"
    width="240" height="216" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"
    stroke="#5e3929" stroke-width="1.05" stroke-linejoin="round" stroke-linecap="round">
    ${paints(key)}
    <ellipse cx="120" cy="189" rx="119" ry="26" stroke="none" fill="${paint("shade")}"/>
    <g class="m-body">
      ${sleeping?`<rect x="14" y="20" width="212" height="116" rx="36" fill="${paint("cloth")}"/><path d="M121 30v66" stroke="#c49268" stroke-width="4"/>`:""}
      ${people}
      ${sleeping?bedding(paint):bath?bathTub(paint):sleeve(giver==="diky")+sleeve(giver!=="diky")}
    </g>
  </svg>`;
}

