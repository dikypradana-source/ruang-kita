// Satu ledakan pendek memakai satu bidang SVG. Posisi dihitung sekali, sebelum
// node ditambahkan, agar tidak ada pengukuran tata letak di tiap frame.
const motion = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
const active = new Set();
const spring = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const random = (lo, hi) => lo + Math.random() * (hi - lo);
const ink = ["#de765d", "#f6bb5d", "#91a57c", "#fff0ac"];

const shapes = {
  heart: {
    count: 4, ms: 970,
    svg: '<path d="M0 8C-18-3-5-13 0-6C5-13 18-3 0 8Z" fill="#df7057" stroke="#963f2b"/><path d="M-6-3q0-2 2-2" fill="none" stroke="#ffddbb"/>',
  },
  star: {
    count: 6, ms: 720,
    svg: '<path d="M0-10Q2-2 8 0Q2 2 0 10Q-2 2-8 0Q-2-2 0-10Z" fill="#ffd367" stroke="#ae642a"/><path d="M0-4L2 0L0 4L-2 0Z" fill="#fffce5"/>',
  },
  crumb: {
    count: 7, ms: 580,
    svg: '<path d="M-3-1L0-4L4-2L3 2L-2 3Z" stroke="#a15a35" fill="#efb761"/><circle r="1.5" cx="5" cy="-6" fill="#ffdfa3"/>',
  },
  foam: {
    count: 14, ms: 1020,
    svg: '<circle r="9" fill="#daf8f3" fill-opacity=".8" stroke="#fffeef"/><path d="M-6-1Q-6-5-2-6" stroke="#fffef0" fill="none" stroke-width="2"/><circle r="4" cx="7" cy="5" fill="#c8e7e8" stroke="#fffef0"/>',
  },
  water: {
    count: 7, ms: 630,
    svg: '<path d="M0-9C-1-6-6 0-5 3A5 5 0 0 0 5 3Q6 0 0-9Z" fill="#9bd6da" stroke="#4e8587"/><path d="M-2 3V1" stroke="#fff"/>',
  },
  confetti: {
    count: 18, ms: 1300,
    svg: '<path d="M-3-6Q0-5 3-6V5Q0 7-3 5Z" fill="currentColor"/><path d="M-3-6Q0-5 3-6V-2Q0 0-3-2Z" fill="#fff" opacity=".33"/>',
  },
};

function trajectory(kind, i, width, height) {
  const side = i % 2 ? 1 : -1;
  const dx = side * random(.12, .45) * width;
  const dy = height * random(.18, .45);
  // Tiga titik lintasan relatif terhadap pusat objek, diikuti sudut putar.
  switch (kind) {
    case "heart":
      return [[dx * .2, 0], [dx, -dy], [dx * 1.3, -dy - 48], side * 18];
    case "star": {
      const angle = (i + random(-.21, .21)) * Math.PI / 3;
      const x = Math.cos(angle) * (width * .45 + 14);
      const y = Math.sin(angle) * (height * .42 + 10);
      return [[x * .55, y * .55], [x, y], [1.16 * x, 1.1 * y - 9], side * 82];
    }
    case "crumb":
      return [[0, 0], [dx * .5, -dy * .44], [dx, dy + 24], side * 143];
    case "foam":
      return [[dx, dy * .8], [dx, -dy * .25], [dx * 1.16, -dy * 1.44], side * 23];
    case "water":
      return [[dx + 14, -height * .59], [dx, -dy], [dx * .8, 14], 8];
    case "confetti":
      return [[dx, -height * .44], [dx * .8, -dy * .5], [dx + side * 8, dy], side * 287];
  }
}

export function burst(kind, target) {
  if (motion?.matches || !target?.isConnected || !Object.hasOwn(shapes, kind)) return;
  const host = target.closest(".secret-letter,dialog,#scene,#app");
  if (!host?.animate || document.hidden) return;
  const box = target.getBoundingClientRect();
  if (!box.width || !box.height) return;
  const bounds = host.getBoundingClientRect();
  const x = box.left + box.width / 2 - bounds.left - host.clientLeft;
  const y = box.top + box.height / 2 - bounds.top - host.clientTop;
  const width = Math.max(70, box.width);
  const height = Math.max(64, box.height);
  const {count, ms, svg} = shapes[kind];
  const layer = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden;z-index:9;stroke-linejoin:round;stroke-linecap:round";
  layer.innerHTML = Array.from({length:count}, (_,i) => `<g color="${ink[i % ink.length]}">${svg}</g>`).join("");

  // Batasi jumlah efek sekalipun pemain mengetuk berkali-kali.
  if (active.size >= 3) active.values().next().value();
  host.append(layer);
  const animations = Array.from(layer.children, (item, i) => {
    const [a, b, c, spin] = trajectory(kind, i, width, height);
    const size = random(.6, 1.16);
    const pose = ([dx, dy], scale, rotation) =>
      `translate(${x+dx}px,${y+dy}px) rotate(${rotation}deg) scale(${size*scale})`;
    return item.animate([
      { transform:pose(a, .25, 0), opacity:0, easing:kind === "confetti" || kind === "water" ? "ease-in" : spring },
      { transform:pose(b, 1, spin*.2), opacity:1, offset:.34, easing:"ease-in" },
      { transform:pose(c, kind === "foam" ? 1.26 : .62, spin), opacity:0 },
    ], {duration:ms * random(.81, 1), delay:i * 13, fill:"both"});
  });
  function clear() {
    for (const animation of animations) animation.cancel();
    layer.remove();
    active.delete(clear);
    clearTimeout(timer);
  }
  const timer = setTimeout(clear, ms + count * 13 + 50);
  active.add(clear);
}

function clearAll() {
  for (const clear of active) clear();
}
motion?.addEventListener?.("change", clearAll);
globalThis.document?.addEventListener("visibilitychange", clearAll);
