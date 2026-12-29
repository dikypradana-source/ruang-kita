import { itemDrawing } from "./item-art.js";

// Satu sistem koordinat untuk seluruh sendi, dari ubun-ubun ke lantai (y=215).
let serial = 0;
const shades = {
  skin: ["#ffe0bb","#e9ab7d","#aa6351","#864135"],
  skinSoft: ["#ffe8cd","#f1b78c","#c07a5b","#954c42"],
  teal: ["#83b9af","#407f77","#2c5854","#1b3d39"],
  rose: ["#ffd7c5","#e29994","#ad6868","#834853"],
  blue: ["#9ebbd0","#557c94","#405568","#2b3949"],
  paprika: ["#ffb183","#dd7454","#af4934","#813522"],
  chestnut: ["#935239","#633124","#40201c","#2e1917"],
  coffee: ["#644334","#412b26","#281c1b","#171318"],
  ivory: ["#fffbea","#edd8b6","#c6a383","#936d57"],
  navy: ["#666a73","#454857","#31303a","#25232c"],
};
function definitions(prefix) {
  const dyes = Object.entries(shades).map(([name, colors])=>{
    const [shine,base,shade,dark]=colors;
    const stops=`<stop stop-color="${shine}"/><stop offset=".31" stop-color="${base}"/><stop offset=".8" stop-color="${shade}"/><stop offset="1" stop-color="${dark}"/>`;
    return `<linearGradient id="${prefix+name}" x1=".05" y1=".07" x2=".96" y2=".62">${stops}</linearGradient>
      <radialGradient id="${prefix+name}-round" cx=".36" cy=".36" r=".76" fx=".26" fy=".21">
        <stop stop-color="${shine}"/><stop offset=".58" stop-color="${base}"/><stop offset=".92" stop-color="${shade}"/><stop offset="1" stop-color="${dark}"/>
      </radialGradient>`;
  });
  return `<defs>${dyes.join("")}
    <radialGradient id="${prefix}flush"><stop stop-color="#eb6455" stop-opacity=".63"/><stop offset="1" stop-color="#eb6455" stop-opacity="0"/></radialGradient>
    <radialGradient id="${prefix}floor"><stop stop-color="#35170f" stop-opacity=".58"/><stop offset="1" stop-color="#401b14" stop-opacity="0"/></radialGradient>
    <linearGradient id="${prefix}gold" x2=".2" y2="1"><stop stop-color="#fff0ae"/><stop offset=".33" stop-color="#b5782e"/><stop offset=".52" stop-color="#fff3ad"/><stop offset="1" stop-color="#d79341"/></linearGradient>
    <pattern id="${prefix}print" width="15" height="20" patternUnits="userSpaceOnUse">
      <path d="M4 3q2 1 0 4q-4-2-1-2q-1-3 1-2M11 13q2-3 2 0l-3 2-1-2q-2-2 2 0" fill="#ffdfb1" stroke="none" opacity=".53"/>
    </pattern>
  </defs>`;
}

function wear(woman,items,paint) {
  const keys=woman?["daisy","cherries","hearts"]:["beret","frog","shades"];
  const placement={
    daisy:"translate(32 12) scale(.18)",cherries:"translate(32 12) scale(.18)",
    hearts:"translate(47 14.2) scale(.29 .27) skewY(-2)",
    beret:"rotate(-9 51 10) translate(32 -9) scale(.54 .5)",
    frog:"translate(32 -10) scale(.54 .52)",shades:"translate(47 15.5) scale(.29 .25)",
  };
  const art=keys.filter(id=>items.includes(id)).map(id=>`<g transform="${placement[id]}">${itemDrawing(id)}</g>`);
  if(woman&&items.includes("bow"))art.push(`<g transform="translate(38 18) rotate(-23)" fill="${paint("paprika")}"><path d="M0 0Q-5-5-5-3Q-7 4 0 1Q5 3 6 0Q7-5 0 0ZM0 1L3 7L4 5H6L1 0Z"/><circle r="1.4"/></g>`);
  if(!woman&&items.includes("glasses"))art.push(`<g fill="none" stroke="#3c2924" stroke-width=".85">
    <ellipse cx="52.5" cy="23.7" rx="4.55" ry="4.2"/><ellipse cx="63.1" cy="23" rx="3.5" ry="3.9"/>
    <path d="M42 22l6 1m9 0q1.1-1.5 2.6-.5"/><path d="M49.6 22.7l1.4-1.4m10.2 1l1-1" stroke="#fff6e5" stroke-width=".6"/></g>`);
  if(!woman&&items.includes("hat")) art.push(`<g transform="rotate(-7 50 14)">
    <path fill="${paint("teal-round")}" d="M35 18Q34 1 51 1Q66 1 67 16Z"/>
    <path d="M41 13Q43 4 48 2M50 13V2M59 13L54 2" fill="none" stroke="#325c55"/>
    <path fill="${paint("teal")}" d="M34 15Q49 10 67 14L68 19Q50 17 35 22Z"/>
    <path d="M36 17Q51 12 67 16" fill="none" stroke="#ffe4a7" stroke-dasharray=".4 1.6" stroke-width="2"/></g>`);
  return art.join("");
}

function expression(woman,paint) {
  return `<g fill="none" stroke-linecap="round">
    <path d="M48 22Q52 19 56 21M61 20Q64 18.2 66 20" stroke="#40251f" stroke-width="${woman?1:1.4}"/>
    <path d="M49 22Q52 20 56 22L56 25L50 25ZM61 22L66 20V25H61Z" stroke="none" fill="#833826" opacity=".2"/>
    <g class="figure-eyes" stroke-width=".62">
      ${[false,true].map(far=>`<g transform="${far?"translate(60.5 22.9) scale(.74 .93)":"translate(49 23.6) rotate(-4)"}">
        <path d="M0 0Q3-3 7 0Q4 2.6 0 0" stroke="none" fill="#fff2db"/>
        <ellipse cx="4" rx="1.52" ry="1.6" stroke="none" fill="#4b261d"/>
        <circle cx="4.3" r="1.1" stroke="none" fill="#191319"/>
        <circle cx="3.6" cy="-.66" r=".44" fill="#fffcf3" stroke="none"/>
        <path d="M0 0Q3-3 7 0" stroke="#392422" stroke-width="${woman?.98:.76}"/>
        ${woman?`<path d="${far?"M6-.5l1.9-.5":"M1-.6l-2-1"}" stroke="#35201b"/>`:""}
      </g>`).join("")}
    </g>
    <path class="eyes-closed" d="M49 23q3 3 7 0m5-.5q2 2.5 5 0" stroke="#42221a" stroke-width="1.1"/>
    <ellipse cx="50" cy="28" rx="5.3" ry="3.7" fill="${paint("flush")}" stroke="none"/>
    <path d="M58.6 22L61.7 28L58 29L56.8 28.4L59 27.4Z" fill="#a55239" opacity=".45" stroke="none"/>
    <path d="M58.6 24L59.8 27" stroke="#ffebc9" stroke-width=".95"/>
    <path d="M56 28.4l1 .4m2 .15l1-.3" stroke="#894637" stroke-width=".62"/>
    <path d="M53.2 31.6Q55 31 57 31.3Q58.6 30.6 61.6 31Q58 36 53.2 31.6" fill="${woman?"#b64d47":"#ba6b50"}" stroke="none"/>
    <path d="M53 31.3Q56.8 33.3 61.6 31" stroke="#6e342f" stroke-width=".69"/>
    <path d="M56.6 33.1l2-.1" stroke="#ffc39a" stroke-width=".5"/>
  </g>`;
}

function portrait(woman,paint,items) {
  const hair=paint(woman?"chestnut":"coffee"), skin=paint(woman?"skinSoft-round":"skin-round");
  return `<g class="figure-head">
    <path d="M38 26Q31 5 51 4Q68 5 67 20L64 24L45 36Z" fill="${hair}"/>
    <path d="M41 24Q35 20 38 27Q40 31 43 29C47 35 52 38 56 39Q61 40 64 33L66 25L65 15L58 10L42 16Z" fill="${skin}"/>
    <path fill="#70271d" opacity=".23" stroke="none" d="M40 25L45 28L46 21Q57 21 59 15L65 20L65 12H44Z"/>
    <path d="M40 27Q37 23 40 24L41 26" stroke="#a9583c" stroke-width=".65" fill="none"/>
    ${expression(woman,paint)}
    ${woman?`<path d="M40 11C43 3 56 2 62 9Q69 9 68 26Q65 23 62 15L58 12Q56 21 46 22Q42 28 44 33C48 40 42 48 44 53Q33 51 34 36C31 30 35 14 40 11Z" fill="${hair}"/>
      <path d="M41 37Q36 29 43 22Q53 18 57 11M37 27C38 14 51 16 55 8M39 18Q43 10 50 9M61 10Q66 14 66 19" fill="none" stroke="#d68651" stroke-width="1.05" opacity=".62"/>
      <path d="M42 28q-2 7 1 7q3 0 1-5" stroke="${paint("gold")}" stroke-width="1.25" fill="none"/>
      <path d="M39 23l4-5m-1-3 5-4" stroke="#f0b675" stroke-width=".72" fill="none"/>`:
      `<path d="M39 22Q35 18 36 14L33 15Q35 8 41 9Q41 5 50 3Q53 6 60 4Q66 3 69 9L67 9Q72 14 64 18L62 13Q56 18 46 18Q43 21 44 26L42 25L41 22Z" fill="${hair}"/>
      <path d="M37 15C41 10 50 14 61 7Q56 13 44 16M41 10Q45 7 53 7M56 16L63 11" stroke="#976346" stroke-width=".86" opacity=".76" fill="none"/>
      <path d="M40 13L43 12M47 10Q51 10 56 8" stroke="#edc180" stroke-width=".76" opacity=".62" fill="none"/>
      <path d="M43 29Q49 36 53 35Q59 35 62 36Q58 41 53 38Z" fill="#512b28" opacity=".19" stroke="none"/>`}
    ${wear(woman,items,paint)}
  </g>`;
}

function shirt(woman,paint,cloth,sleep) {
  const shirt=paint(cloth+"-round");
  const shape=woman?"M44 42Q28 46 27 54L35 78L33 91L29 107L72 111L67 90L67 79Q79 69 67 48L56 43Z":"M43 41L26 48L28 73L31 91L27 114Q45 119 73 112L69 94L72 64L71 49L57 41Z";
  return `<path fill="${shirt}" d="${shape}"/>
    ${woman&&!sleep?`<path fill="${paint("print")}" d="${shape}"/>
      <path d="M40 47Q47 65 63 47L59 41L43 40Z" fill="${paint("skinSoft")}"/>
      <path d="M44 46Q54 59 61 47" fill="none" stroke="${paint("gold")}" stroke-width=".8"/>
      <circle cx="54" cy="52" r="1.4" fill="#fff4bf"/>
      <path stroke="#fff0cb" d="M40 46Q51 66 64 47" fill="none" stroke-dasharray=".64 1.7"/>
      <path d="M36 66Q50 79 67 68L65 74L56 73L66 76L54 81L46 72Z" fill="#6f231f" opacity=".22" stroke="none"/>
      <path d="M39 62Q41 52 44 55M46 73Q51 76 55 81" stroke="#ffc193" fill="none" stroke-width="1.1"/>`:
      `<path d="M44 44L48 73L49 111Q57 114 66 111L63 72L60 44Z" fill="${paint("ivory")}"/>
      <path d="M48 88Q53 88 62 81L48 91L48 96L61 93L49 99Z" fill="#8d5e3c" opacity=".26" stroke="none"/>
      <path d="M44 38L51 55L55 114L27 117L31 92L28 61L25 50Z" fill="${shirt}"/>
      <path d="M56 41L61 56L63 114L73 112L68 94L72 51Z" fill="${paint(cloth)}"/>
      <path d="M43 39L38 45L42 62L46 56L52 65ZM56 40L61 54L60 62L65 54L68 56L63 44Z" fill="${paint(cloth+"-round")}"/>
      <path d="M37 69L49 68V78L43 81L37 79Z" fill="${paint(cloth)}"/>
      <path d="M37 69L48 68M51 56L54 111M61 58L63 109" fill="none" stroke="${sleep?"#f8e5cd":"#a6cfbf"}" opacity=".78"/>
      ${Array.from({length:5},(_,i)=>`<circle cx="${49+i*.8}" cy="${61+i*11.5}" r="1.05" fill="#e0cdac"/>`).join("")}
      <path d="M29 89L43 91L33 95L49 104L29 101L44 110L29 108ZM65 94L70 92L69 89Z" fill="#18222a" opacity=".24" stroke="none"/>`}
  `;
}

function skirt(paint) {
  const outline="M33 82C29 96 27 114 24 128Q22 148 16 162Q48 177 87 162Q75 140 72 114L67 82Z";
  return `<g class="figure-skirt">
    <path fill="${paint("paprika-round")}" d="${outline}"/>
    <path d="M42 86Q27 158 25 164L34 166L42 119L40 167L45 168L51 88Q53 157 49 168L61 168L57 105L69 167L79 165Q64 128 62 85Z" fill="#7a291e" opacity=".34" stroke="none"/>
    <path d="M35 95L26 150L40 91ZM44 99L35 158L40 151ZM53 93L52 141L56 156ZM65 101L75 156L79 156Z" fill="#ffd1a5" stroke="none" opacity=".48"/>
    <path fill="${paint("print")}" d="${outline}"/>
    <path d="M19 158Q48 170 83 159" fill="none" stroke="#ffc8a7" stroke-width="1.1"/>
    <path d="M33 81Q52 85 68 81L68 86Q53 91 32 86Z" fill="${paint("paprika")}"/>
    <path d="M49 83h9v5h-9Z" fill="none" stroke="${paint("gold")}" stroke-width="1.75"/>
  </g>`;
}

function arm(far,paint,cloth,woman,sleep) {
  const side=far?"far":"near";
  const skin=paint(woman?"skinSoft":"skin"), sleeve=paint(cloth+"-round");
  const wrist=far?74:31;
  return `<g class="figure-arm-${side}">
    <g class="figure-forearm"><g class="elbow-motion">
      <path fill="${skin}" d="${far?"M66 81Q66 96 73 113L79 112L76 81Z":"M22 84Q20 95 28 115L35 115L34 84Z"}"/>
      <g class="wrist"><path d="M${wrist-3} 111l1 7q-1 6 3 9l3 1q3-2 1-8l3 2q1-3-4-7l-1-5Z" fill="${skin}"/>
      <path stroke="#97543d" stroke-width=".54" d="M${wrist+2} 122l2 5m0-6 2 5" fill="none"/>
      ${!far?`<path d="M28 111l6-1" fill="none" stroke="${woman?paint("gold"):"#2e2c30"}" stroke-width="${woman?1.7:3}"/>
        ${woman?"":`<circle cx="29" cy="110.5" r="2.7" fill="#eee6d6" stroke="${paint("gold")}" stroke-width="1.3"/>`}`:""}
      </g>
    </g></g>
    <path fill="${sleeve}" d="${far?"M64 49Q75 42 77 64L78 82L65 88Z":"M25 49Q35 43 38 60L35 88L19 86L21 66Q20 55 25 49Z"}"/>
    <path d="${far?"M76 64L72 72L77 75L68 80L78 82Z":"M22 59L32 67L24 65L34 76L34 81L21 75L30 76Z"}" fill="#281623" opacity=".25" stroke="none"/>
    <path d="${far?"M65 79L78 77L79 86L65 88Z":"M20 79L36 81L36 90L19 88Z"}" fill="${paint(cloth)}"/>
    <path d="${far?"M65 86L78 84":"M20 86L36 88"}" fill="none" stroke="${sleep?"#ffeacd":"#fff4db"}" stroke-opacity=".65"/>
    <path d="${far?"M69 51Q73 54 74 59":"M29 51Q23 53 23 63"}" fill="none" stroke="#ffe9c6" stroke-opacity=".7" stroke-width="1.35"/>
  </g>`;
}

// Paha dan betis bertumpuk sedikit agar tak muncul celah saat lutut menekuk.
function leg(far,paint,woman,bare,cloth) {
  const cx=far?60:40;
  const pigment=paint(bare?"skinSoft":cloth);
  return `<g class="figure-leg-${far?"far":"near"}">
    <g class="figure-shin">
      <path transform="translate(${cx} 0)" fill="${pigment}" d="${bare?"M-7 147C-10 171-5 179-3 202L4 202Q2 184 8 161L6 146Z":"M-10 146Q-12 161-9 170L-8 201L8 201L11 147Z"}"/>
      ${bare?"":`<g transform="translate(${cx} 0)">
        <path d="M-6 154L-4 185L-1 164Z" stroke="none" fill="#fff8da" opacity=".17"/>
        <path d="M-9 162L8 156L10 152L0 153L6 149L-9 151ZM-8 192L6 197L7 192H-3L9 187Z" stroke="none" fill="#211c26" opacity=".34"/>
        <path d="M-8 197H8" stroke="#f1dec2" opacity=".55"/></g>`}
      <g class="figure-ankle">
        <g transform="translate(${cx} 0)">
          <path d="M-6 199Q-9 212-5 213L18 213Q21 209 16 207L6 202V199Z" fill="${paint("ivory")}"/>
          <path d="M3 214Q1 200 11 203L19 208L20 213Z" fill="${paint("ivory-round")}"/>
          <path d="M-7 211L19 211L18 215L-6 215Z" fill="#84543d"/>
          <path d="M8 206l5 2" stroke="white" stroke-opacity=".67" fill="none"/>
        </g>
      </g>
    </g>
    <path transform="translate(${cx} 0)" d="M-11 103Q-15 127-10 154L10 155L12 109Z" fill="${pigment}" stroke="none"/>
    ${bare?"":`<path transform="translate(${cx} 0)" d="M-9 111L-6 151L-4 128L4 115L-6 118Z" opacity=".16" fill="#e2d0be" stroke="none"/>`}
  </g>`;
}

export function figureSVG(who,state={}) {
  const woman=who==="ndut", sleep=state.outfit==="sleep";
  const prefix="resident-"+(++serial)+"-";
  const paint=name=>`url(#${prefix+name})`;
  const cloth=sleep?(woman?"rose":"blue"):(woman?"paprika":"teal");
  const trousers=sleep?cloth:"navy";
  const dress=woman&&!sleep;
  return `<svg class="figure-art figure-${woman?"ndut":"diky"}" width="100" height="220" preserveAspectRatio="xMidYMax meet" viewBox="0 0 100 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"
    stroke="#402420" stroke-width=".68" stroke-linejoin="round" stroke-linecap="round">
    ${definitions(prefix)}
    <g stroke="none" fill="${paint("floor")}">
      <ellipse cx="53" cy="214" rx="40" ry="6"/>
      <ellipse cx="66" cy="213.6" rx="16" ry="3"/>
      <ellipse cx="44" cy="214.4" rx="16" ry="3"/>
    </g>
    <g class="figure-walk">
      ${leg(true,paint,woman,dress,trousers)}
      ${leg(false,paint,woman,dress,trousers)}
      ${!dress?`<path fill="${paint(trousers)}" stroke="none" d="M29 99H70L71 125L50 126L28 121Z"/>`:""}
      <g class="figure-torso">
        <g class="figure-breath">
          ${woman?`<g class="figure-hair">
            <path fill="${paint("chestnut")}" d="M37 17Q44 6 66 17C71 45 77 56 66 74L37 80Q28 67 31 54Q27 45 37 17Z"/>
            <path fill="none" stroke="#c8864f" opacity=".6" d="M36 31Q27 63 37 67M66 21Q68 42 64 46"/>
          </g>`:""}
          ${arm(true,paint,cloth,woman,sleep)}
          <path d="M43 29Q46 42 38 47Q50 60 60 48L56 34Z" fill="${paint(woman?"skinSoft":"skin")}"/>
          ${shirt(woman,paint,cloth,sleep)}
          ${dress?skirt(paint):""}
          <g class="head-motion">${portrait(woman,paint,state.accessories||[])}</g>
          ${arm(false,paint,cloth,woman,sleep)}
        </g>
      </g>
    </g>
  </svg>`;
}
