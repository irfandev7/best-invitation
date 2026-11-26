/**
 * Background music for invitations, synthesised live with the Web Audio API
 * (no audio files, no copyright issues). A custom https audio URL is also supported.
 */
export const MUSIC_OPTIONS = [
  { id: "none", label: "No music" },
  { id: "musicbox", label: "Music box lullaby" },
  { id: "chimes", label: "Soft wind chimes" },
  { id: "sitar", label: "Sitar & tanpura (desi)" },
];

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

function makeReverb(ctx) {
  const input = ctx.createGain();
  const out = ctx.createGain();
  const delay = ctx.createDelay(1);
  delay.delayTime.value = 0.28;
  const fb = ctx.createGain();
  fb.gain.value = 0.38;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2400;
  input.connect(out);
  input.connect(delay);
  delay.connect(lp);
  lp.connect(fb);
  fb.connect(delay);
  lp.connect(out);
  return { input, out };
}

function pluck(ctx, dest, freq, t, opts = {}) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = opts.type ?? "sine";
  osc.frequency.setValueAtTime(freq * (opts.bend ? 1 - opts.bend : 1), t);
  if (opts.bend) osc.frequency.exponentialRampToValueAtTime(freq, t + 0.08);
  const vol = opts.vol ?? 0.18;
  const decay = opts.decay ?? 1.4;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  osc.connect(g);
  g.connect(dest);
  osc.start(t);
  osc.stop(t + decay + 0.05);
}

function synthPlayer(kind) {
  let ctx = null;
  let timer = null;
  let drones = [];

  return {
    start() {
      if (ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = 0;
      master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 2);
      master.connect(ctx.destination);
      const rv = makeReverb(ctx);
      rv.out.connect(master);

      let step = 0;
      let next = ctx.currentTime + 0.1;

      if (kind === "musicbox") {
        // A gentle original pentatonic tune in C major.
        const tune = [72, 76, 79, 84, 81, 79, 76, 79, 74, 77, 81, 79, 76, 74, 72, 0, 72, 76, 79, 81, 84, 81, 79, 76, 77, 76, 74, 72, 74, 76, 72, 0];
        const bass = [48, 55, 53, 55];
        const beat = 0.32;
        timer = setInterval(() => {
          while (next < ctx.currentTime + 0.4) {
            const n = tune[step % tune.length];
            if (n) pluck(ctx, rv.input, midi(n), next, { type: "triangle", decay: 1.6, vol: 0.12 });
            if (step % 8 === 0) pluck(ctx, rv.input, midi(bass[(step / 8) % bass.length]), next, { decay: 2.6, vol: 0.1 });
            next += beat;
            step++;
          }
        }, 100);
      } else if (kind === "chimes") {
        const notes = [72, 76, 79, 83, 84, 88, 91, 95];
        timer = setInterval(() => {
          while (next < ctx.currentTime + 0.4) {
            if (Math.random() < 0.55) {
              pluck(ctx, rv.input, midi(notes[Math.floor(Math.random() * notes.length)]), next, { decay: 3.5, vol: 0.08 });
              pluck(ctx, rv.input, midi(notes[Math.floor(Math.random() * notes.length)]) * 2.01, next, { decay: 1.5, vol: 0.02 });
            }
            next += 0.28 + Math.random() * 0.35;
          }
        }, 100);
      } else {
        // Sitar-like plucks over a tanpura-style drone (Sa–Pa), Yaman-flavoured scale.
        const sa = 50; // D
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 900;
        const dg = ctx.createGain();
        dg.gain.value = 0.05;
        lp.connect(dg);
        dg.connect(master);
        drones = [sa - 12, sa - 5, sa].map((m) => {
          const o = ctx.createOscillator();
          o.type = "sawtooth";
          o.frequency.value = midi(m);
          o.connect(lp);
          o.start();
          return o;
        });
        const scale = [0, 2, 4, 6, 7, 9, 11, 12, 14, 16];
        const phrase = [7, 6, 4, 2, 4, 0, 2, 4, 6, 7, 9, 7, 6, 4, 2, 0];
        timer = setInterval(() => {
          while (next < ctx.currentTime + 0.4) {
            const deg = phrase[step % phrase.length] + (Math.floor(step / phrase.length) % 2 ? 2 : 0);
            const n = sa + 12 + (scale.includes(deg) ? deg : deg - 1);
            pluck(ctx, rv.input, midi(n), next, { type: "sawtooth", decay: 1.1, vol: 0.05, bend: 0.03 });
            pluck(ctx, rv.input, midi(n) * 2, next, { decay: 0.6, vol: 0.03 });
            next += step % 4 === 3 ? 0.75 : 0.42;
            step++;
          }
        }, 100);
      }
    },
    stop() {
      if (timer) clearInterval(timer);
      timer = null;
      drones.forEach((d) => d.stop());
      drones = [];
      ctx?.close();
      ctx = null;
    },
  };
}

export function createPlayer(music) {
  if (!music || music === "none") return null;
  if (/^https:\/\//.test(music)) {
    let audio = null;
    return {
      start() {
        audio = new Audio(music);
        audio.loop = true;
        audio.volume = 0.6;
        audio.play().catch(() => {});
      },
      stop() {
        audio?.pause();
        audio = null;
      },
    };
  }
  if (GEN_IDS.has(music)) return genPlayer(music);
  return synthPlayer(music);
}

/* ------------------------------------------------------------------ generated library */

/** Instruments: how one note sounds. */
export const INSTRUMENTS = [
  ["musicbox", "Music box", "میوزک باکس"],
  ["piano", "Piano", "پیانو"],
  ["harp", "Harp", "ہارپ"],
  ["santoor", "Santoor", "سنتور"],
  ["sitar", "Sitar", "ستار"],
  ["flute", "Bansuri flute", "بانسری"],
  ["bells", "Temple bells", "گھنٹیاں"],
  ["marimba", "Marimba", "ماریمبا"],
  ["guitar", "Guitar", "گٹار"],
  ["strings", "Strings", "تار ساز"],
];

/** Moods: scale, tempo and accompaniment. */
const MOODS = {
  yaman: { label: ["Raag Yaman (evening)", "راگ یمن"], scale: [0, 2, 4, 6, 7, 9, 11], root: 62, beat: 0.42, drone: true },
  bhairavi: { label: ["Raag Bhairavi", "راگ بھیرویں"], scale: [0, 1, 3, 5, 7, 8, 10], root: 62, beat: 0.46, drone: true },
  pahadi: { label: ["Pahadi folk", "پہاڑی دھن"], scale: [0, 2, 4, 7, 9], root: 60, beat: 0.36 },
  joyful: { label: ["Joyful", "خوشی بھری"], scale: [0, 2, 4, 7, 9], root: 67, beat: 0.27 },
  romantic: { label: ["Romantic", "رومانوی"], scale: [0, 2, 4, 5, 7, 9, 11], root: 60, beat: 0.5, chords: true },
  calm: { label: ["Calm & dreamy", "پرسکون"], scale: [0, 2, 4, 7, 9], root: 57, beat: 0.72 },
  festive: { label: ["Festive dholak", "ڈھولک کی دھوم"], scale: [0, 2, 4, 5, 7, 9, 10], root: 62, beat: 0.24, rhythm: "dholak" },
  royal: { label: ["Royal & grand", "شاہانہ"], scale: [0, 2, 3, 5, 7, 8, 11], root: 57, beat: 0.55, drone: true, chords: true },
  lullaby: { label: ["Lullaby waltz", "لوری"], scale: [0, 2, 4, 5, 7, 9, 11], root: 72, beat: 0.42, rhythm: "waltz" },
  qawwali: { label: ["Qawwali claps", "قوالی تالیاں"], scale: [0, 1, 3, 5, 7, 8, 10], root: 60, beat: 0.3, drone: true, rhythm: "qawwali" },
};
export const MOOD_LIST = Object.entries(MOODS).map(([id, m]) => [id, ...m.label]);

/** Every generated track: instrument × mood (100). */
export const MUSIC_LIBRARY = INSTRUMENTS.flatMap(([i, ien, iur]) =>
  Object.entries(MOODS).map(([m, mo]) => ({ id: `g-${i}-${m}`, instrument: i, mood: m, label: [`${ien} · ${mo.label[0]}`, `${iur} · ${mo.label[1]}`] })),
);
const GEN_IDS = new Set(MUSIC_LIBRARY.map((t) => t.id));
export const isMusicId = (id) => GEN_IDS.has(id) || MUSIC_OPTIONS.some((m) => m.id === id);

/** Label of any track id (built-in or generated), in English or Urdu. */
export function musicLabel(id, lang = "en") {
  const g = MUSIC_LIBRARY.find((t) => t.id === id);
  if (g) return g.label[lang === "ur" ? 1 : 0];
  return MUSIC_OPTIONS.find((m) => m.id === id)?.label ?? id;
}

function hashSeed(s) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
}

/** A short original melody (scale degrees, null = rest) made from the track id. */
function compose(id, scaleLen) {
  const rnd = hashSeed(id);
  const phrase = () => {
    let d = Math.floor(rnd() * 3);
    return Array.from({ length: 16 }, (_, i) => {
      if (i === 15) return 0;
      if (i % 4 === 3 && rnd() < 0.3) return null;
      d = Math.max(0, Math.min(scaleLen + 4, d + Math.floor(rnd() * 5) - 2));
      return d;
    });
  };
  const a = phrase();
  const b = phrase();
  const a2 = [...a.slice(0, 12), ...b.slice(12)];
  return [...a, ...a2, ...b, ...a];
}

function playNote(ctx, dest, instrument, freq, t, len) {
  const voice = (type, f, vol, attack, decay, opts = {}) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(opts.bend ? f * (1 - opts.bend) : f, t);
    if (opts.bend) o.frequency.exponentialRampToValueAtTime(f, t + 0.08);
    if (opts.vibrato) {
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.value = 5.2;
      lg.gain.value = f * 0.006;
      lfo.connect(lg);
      lg.connect(o.frequency);
      lfo.start(t);
      lfo.stop(t + attack + decay + 0.1);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + attack + decay + 0.1);
  };
  switch (instrument) {
    case "piano":
      voice("triangle", freq, 0.13, 0.005, 2);
      voice("sine", freq * 2, 0.04, 0.005, 1);
      break;
    case "harp":
      voice("sine", freq, 0.13, 0.004, 2.8);
      voice("triangle", freq * 2, 0.03, 0.004, 1.2);
      break;
    case "santoor":
      voice("triangle", freq, 0.09, 0.003, 0.8);
      voice("triangle", freq, 0.06, 0.003, 0.7, {});
      voice("sine", freq * 3, 0.02, 0.003, 0.4);
      break;
    case "sitar":
      voice("sawtooth", freq, 0.045, 0.006, 1.1, { bend: 0.03 });
      voice("sine", freq * 2, 0.03, 0.006, 0.6);
      break;
    case "flute":
      voice("sine", freq, 0.11, 0.08, Math.max(0.5, len * 1.3), { vibrato: true });
      voice("sine", freq * 2, 0.012, 0.08, Math.max(0.4, len), {});
      break;
    case "bells":
      voice("sine", freq, 0.08, 0.003, 3);
      voice("sine", freq * 2.76, 0.03, 0.003, 1.6);
      voice("sine", freq * 5.4, 0.012, 0.003, 0.8);
      break;
    case "marimba":
      voice("sine", freq, 0.16, 0.003, 0.5);
      voice("sine", freq * 4, 0.025, 0.003, 0.15);
      break;
    case "guitar":
      voice("triangle", freq, 0.1, 0.004, 1.3, { bend: 0.01 });
      voice("sawtooth", freq, 0.015, 0.004, 0.5);
      break;
    case "strings":
      voice("sawtooth", freq, 0.025, 0.25, Math.max(1, len * 2));
      voice("triangle", freq / 2, 0.03, 0.3, Math.max(1, len * 2));
      break;
    default:
      voice("triangle", freq, 0.12, 0.01, 1.6);
  }
}

function genPlayer(id) {
  const track = MUSIC_LIBRARY.find((t) => t.id === id);
  const mood = MOODS[track.mood];
  let ctx = null;
  let timer = null;
  let drones = [];

  return {
    start() {
      if (ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = 0;
      master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 2);
      master.connect(ctx.destination);
      const rv = makeReverb(ctx);
      rv.out.connect(master);

      if (mood.drone) {
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 800;
        const dg = ctx.createGain();
        dg.gain.value = 0.04;
        lp.connect(dg);
        dg.connect(master);
        drones = [mood.root - 24, mood.root - 17, mood.root - 12].map((m) => {
          const o = ctx.createOscillator();
          o.type = "sawtooth";
          o.frequency.value = midi(m);
          o.connect(lp);
          o.start();
          return o;
        });
      }
      // a short noise burst for claps
      const noise = ctx.createBuffer(1, ctx.sampleRate * 0.15, ctx.sampleRate);
      const ch = noise.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 3);
      const clap = (t, vol) => {
        const s = ctx.createBufferSource();
        const f = ctx.createBiquadFilter();
        const g = ctx.createGain();
        s.buffer = noise;
        f.type = "bandpass";
        f.frequency.value = 1500;
        g.gain.value = vol;
        s.connect(f);
        f.connect(g);
        g.connect(master);
        s.start(t);
      };
      const thump = (t, hi) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = hi ? "triangle" : "sine";
        o.frequency.setValueAtTime(hi ? 420 : 140, t);
        o.frequency.exponentialRampToValueAtTime(hi ? 300 : 55, t + (hi ? 0.05 : 0.22));
        g.gain.setValueAtTime(hi ? 0.12 : 0.4, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (hi ? 0.08 : 0.3));
        o.connect(g);
        g.connect(master);
        o.start(t);
        o.stop(t + 0.35);
      };

      const tune = compose(id, mood.scale.length);
      const L = mood.scale.length;
      const noteOf = (deg) => mood.root + Math.floor(deg / L) * 12 + mood.scale[deg % L];
      const chordRoots = [0, 4 % L, 5 % L, 3 % L];
      let step = 0;
      let next = ctx.currentTime + 0.15;
      timer = setInterval(() => {
        while (next < ctx.currentTime + 0.4) {
          const deg = tune[step % tune.length];
          const t = next;
          if (deg !== null) playNote(ctx, rv.input, track.instrument, midi(noteOf(deg)), t, mood.beat);
          // bass / chords every bar
          if (step % (mood.rhythm === "waltz" ? 3 : 8) === 0) {
            const r = chordRoots[Math.floor(step / 8) % 4];
            playNote(ctx, rv.input, track.instrument === "strings" ? "strings" : "harp", midi(noteOf(r) - 24), t, mood.beat * 4);
            if (mood.chords) [2, 4].forEach((x) => playNote(ctx, rv.input, "strings", midi(noteOf(r + x) - 12), t, mood.beat * 6));
          }
          if (mood.rhythm === "waltz" && step % 3) pluck(ctx, rv.input, midi(noteOf(chordRoots[0] + 4) - 12), t, { decay: 0.5, vol: 0.04 });
          if (mood.rhythm === "dholak" || mood.rhythm === "qawwali") {
            const pat = "D.tDt.t."[step % 8];
            if (pat === "D") thump(t, false);
            if (pat === "t") thump(t, true);
            if (mood.rhythm === "qawwali" && step % 4 === 2) clap(t, 0.5);
          }
          next += mood.beat;
          step++;
        }
      }, 100);
    },
    stop() {
      if (timer) clearInterval(timer);
      timer = null;
      drones.forEach((d) => d.stop());
      drones = [];
      ctx?.close();
      ctx = null;
    },
  };
}
