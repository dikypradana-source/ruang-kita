// Semua bunyi dibentuk di perangkat. AudioContext baru dibuka lewat gestur pengguna.
let context;
let master;
let noiseBuffer;
let ambience;
let settings = { muted: false, ambient: false, phase: "morning" };

export function unlockAudio() {
  try {
    if (!context || context.state === "closed") {
      const AudioEngine = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AudioEngine) return false;
      context = new AudioEngine();
      master = context.createGain();
      master.gain.value = settings.muted ? 0 : 0.7;
      master.connect(context.destination);
      noiseBuffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      globalThis.document?.addEventListener("visibilitychange", refreshAmbient);
      refreshAmbient();
    }
    if (context.state !== "running") context.resume().catch(() => {});
    return true;
  } catch {
    return false;
  }
}

function envelope(output, start, duration, volume, attack = 0.006) {
  const gain = context.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.00001, start + duration);
  gain.connect(output);
  return gain;
}

function tone(from, to, duration, volume, delay = 0, type = "sine", output = master) {
  const start = context.currentTime + delay;
  const wave = context.createOscillator();
  wave.type = type;
  wave.frequency.setValueAtTime(from, start);
  wave.frequency.exponentialRampToValueAtTime(to, start + duration);
  wave.connect(envelope(output, start, duration, volume, duration > 0.8 ? 0.035 : 0.006));
  wave.start(start);
  wave.stop(start + duration);
}

function filteredNoise(frequency, output) {
  const source = context.createBufferSource();
  source.buffer = noiseBuffer;
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = frequency;
  filter.Q.value = 0.7;
  source.connect(filter);
  filter.connect(output);
  return source;
}

function rustle(frequency, duration, volume, delay = 0, output = master, attack = 0.006) {
  const start = context.currentTime + delay;
  const noise = filteredNoise(frequency, envelope(output, start, duration, volume, attack));
  noise.start(start, Math.random(), duration);
}

// Satu denting dengan harmonik sedikit meleset, seperti bel kecil di dekat jendela.
function chime(output, pitch, volume) {
  tone(pitch, pitch * 0.998, 2.4, volume, 0, "sine", output);
  tone(pitch * 2.01, pitch * 2, 1.35, volume * 0.32, 0.01, "sine", output);
  tone(pitch * 3.06, pitch * 3.04, 0.9, volume * 0.13, 0, "sine", output);
}

export function sound(id) {
  if (!context || !master || settings.muted) return;
  switch (id) {
    case "hug":
      // Gesekan kain yang mereda, disusul sepasang detak pendek.
      rustle(610, .46, .19, 0, master, .065);
      tone(163, 79, .22, .16, .05);
      tone(148, 83, .21, .12, .21);
      break;
    case "pat":
      for (const delay of [0, .17]) {
        rustle(1100, .135, .16, delay);
        tone(225 + Math.random() * 40, 115, .115, .14, delay);
      }
      break;
    case "water":
      rustle(2700, .47, .095, 0, master, .08);
      for (const delay of [0, .094, .23, .32]) {
        const pitch = 480 + Math.random() * 320;
        tone(pitch, pitch * 2.45, .1, .07, delay);
      }
      break;
    case "wash":
      // Dua sapuan spons dan gelembung yang pecah bergantian.
      rustle(1540, .38, .16, 0, master, .082);
      rustle(2060, .44, .12, .19, master, .07);
      for (const delay of [.14, .31, .38, .53]) {
        tone(360 + Math.random() * 310, 1230, .065, .065, delay);
      }
      break;
    case "travel":
      rustle(650, .29, .205, 0, master, .08);
      rustle(1250, .23, .082, .075, master, .04);
      tone(155, 83, .12, .095, .195);
      break;
    case "pop":
      tone(430, 770, 0.11, 0.2);
      break;
    case "coin":
      tone(1047, 1047, 0.12, 0.12);
      tone(1568, 1568, 0.38, 0.12, 0.055);
      break;
    case "boing":
      tone(180, 510, 0.14, 0.23, 0, "triangle");
      tone(510, 200, 0.19, 0.13, 0.105, "triangle");
      break;
    case "chew":
      for (const delay of [0, 0.13, 0.27]) {
        rustle(1900, 0.1, 0.21, delay);
        tone(280, 130, 0.09, 0.14, delay);
      }
      break;
    case "stamp":
      rustle(1300, 0.1, 0.37);
      tone(175, 52, 0.19, 0.45, 0.012, "triangle");
      rustle(450, 0.12, 0.32, 0.026);
      break;
    case "chime":
      chime(master, 660, 0.13);
      break;
  }
}

function refreshAmbient() {
  if (!context || !master) return;
  const { ambient, muted, phase } = settings;
  const active = ambient && !muted && !globalThis.document?.hidden;
  if (active && ambience?.phase === phase) return;
  if (ambience) {
    const { timer, channel, noise } = ambience;
    clearTimeout(timer);
    channel.gain.setTargetAtTime(0, context.currentTime, 0.04);
    noise.stop(context.currentTime + 0.3);
    noise.onended = () => channel.disconnect();
    ambience = undefined;
  }
  if (!active) return;
  const rain = phase === "rain";
  const channel = context.createGain();
  channel.gain.value = 0;
  channel.gain.setTargetAtTime(1, context.currentTime, 0.35);
  channel.connect(master);
  const bed = context.createGain();
  bed.gain.value = rain ? 0.105 : 0.035;
  bed.connect(channel);
  const noise = filteredNoise(rain ? 1500 : 360, bed);
  noise.loop = true;
  noise.start();
  ambience = { phase, channel, noise };

  function sprinkle() {
    let delay;
    if (rain) {
      rustle(1800 + Math.random() * 3500, 0.085, 0.035 + Math.random() * 0.05, 0, channel);
      delay = 60 + Math.random() * 160;
    } else if (phase === "night") {
      // Derik jangkrik pendek, diselingi jeda yang tidak teratur.
      const pitch = 3250 + Math.random() * 420;
      for (const offset of [0, 0.07, 0.14]) tone(pitch, pitch * 1.035, 0.065, 0.014, offset, "sine", channel);
      delay = 1700 + Math.random() * 3800;
    } else {
      chime(channel, phase === "sunset" ? 392 : 523, 0.065);
      delay = 6500 + Math.random() * 7000;
    }
    ambience.timer = setTimeout(sprinkle, delay);
  }
  sprinkle();
}

export function setAudio(options) {
  settings = { ...settings, ...options };
  if (!context || !master) return;
  master.gain.setTargetAtTime(settings.muted ? 0 : 0.7, context.currentTime, 0.012);
  refreshAmbient();
}
