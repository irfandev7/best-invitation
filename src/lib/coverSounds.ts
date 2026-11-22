import type { CoverKind } from "./covers";

/**
 * One-shot opening sounds for invitation covers, synthesised live with the Web Audio API
 * (no audio files, no copyright issues). Each opening animation gets its own sound that
 * matches the motion — a door creak and harp glissando, a paper rustle and chime, a seal
 * crack and shimmer — and every sound ends on a soft "reveal" chord.
 * Must be called from a tap/click (browsers only allow audio after a user gesture).
 */

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

type Ctx = { ctx: AudioContext; out: AudioNode; noise: AudioBuffer };

function setup(): Ctx | null {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0.7;
  master.connect(ctx.destination);
  // Light echo for a roomy, magical feel.
  const delay = ctx.createDelay(1);
  delay.delayTime.value = 0.24;
  const fb = ctx.createGain();
  fb.gain.value = 0.3;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 3000;
  const bus = ctx.createGain();
  bus.connect(master);
  bus.connect(delay);
  delay.connect(lp);
  lp.connect(fb);
  fb.connect(delay);
  lp.connect(master);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  setTimeout(() => ctx.close().catch(() => {}), 6000);
  return { ctx, out: bus, noise };
}

/** A plucked / bell tone. */
function tone(c: Ctx, freq: number, t: number, o: { type?: OscillatorType; vol?: number; decay?: number; attack?: number; glideTo?: number } = {}) {
  const { ctx, out } = c;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = o.type ?? "sine";
  osc.frequency.setValueAtTime(freq, ctx.currentTime + t);
  if (o.glideTo) osc.frequency.exponentialRampToValueAtTime(o.glideTo, ctx.currentTime + t + (o.decay ?? 1) * 0.8);
  const start = ctx.currentTime + t;
  const vol = o.vol ?? 0.15;
  const decay = o.decay ?? 1.4;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + (o.attack ?? 0.01));
  g.gain.exponentialRampToValueAtTime(0.0001, start + decay);
  osc.connect(g);
  g.connect(out);
  osc.start(start);
  osc.stop(start + decay + 0.05);
}

/** A bell: a few inharmonic partials. */
function bell(c: Ctx, freq: number, t: number, vol = 0.08) {
  tone(c, freq, t, { vol, decay: 2.2 });
  tone(c, freq * 2.01, t, { vol: vol * 0.4, decay: 1.2 });
  tone(c, freq * 3.02, t, { vol: vol * 0.2, decay: 0.7 });
}

/** Filtered noise: whooshes, rustles, cracks, rumbles. */
function noise(c: Ctx, t: number, dur: number, o: { type?: BiquadFilterType; from?: number; to?: number; q?: number; vol?: number; attack?: number } = {}) {
  const { ctx, out } = c;
  const src = ctx.createBufferSource();
  src.buffer = c.noise;
  const f = ctx.createBiquadFilter();
  f.type = o.type ?? "bandpass";
  f.Q.value = o.q ?? 1;
  const start = ctx.currentTime + t;
  f.frequency.setValueAtTime(o.from ?? 800, start);
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, start + dur);
  const g = ctx.createGain();
  const vol = o.vol ?? 0.2;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + (o.attack ?? dur * 0.3));
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(f);
  f.connect(g);
  g.connect(out);
  src.start(start, Math.random());
  src.stop(start + dur + 0.05);
}

/** Harp glissando over a major pentatonic. */
function gliss(c: Ctx, t: number, root: number, n = 8, step = 0.06, vol = 0.09, down = false) {
  const scale = [0, 2, 4, 7, 9];
  for (let i = 0; i < n; i++) {
    const k = down ? n - 1 - i : i;
    const note = root + scale[k % 5] + 12 * Math.floor(k / 5);
    tone(c, midi(note), t + i * step, { type: "triangle", vol, decay: 1.6 });
  }
}

/** The soft major chord every opening ends on. */
function reveal(c: Ctx, t: number, root = 60) {
  [0, 4, 7, 12, 16].forEach((iv, i) => tone(c, midi(root + iv), t + i * 0.035, { type: "triangle", vol: 0.07, decay: 2.6 }));
  bell(c, midi(root + 24), t + 0.2, 0.05);
}

const SOUNDS: Record<CoverKind, (c: Ctx) => void> = {
  envelope: (c) => {
    noise(c, 0, 0.18, { from: 3000, q: 0.8, vol: 0.15 });
    noise(c, 0.25, 0.3, { from: 2200, to: 4000, q: 0.7, vol: 0.12 });
    noise(c, 0.75, 0.6, { from: 1500, to: 3000, q: 0.6, vol: 0.1 });
    [72, 76, 79].forEach((n, i) => bell(c, midi(n), 0.9 + i * 0.15));
    reveal(c, 1.5, 60);
  },
  doors: (c) => {
    // Low wooden creak.
    tone(c, 70, 0.1, { type: "sawtooth", vol: 0.05, decay: 1.1, attack: 0.25, glideTo: 95 });
    noise(c, 0.1, 1.1, { from: 400, to: 900, q: 6, vol: 0.06, attack: 0.3 });
    gliss(c, 0.35, 60, 12, 0.07, 0.08);
    reveal(c, 1.4, 60);
  },
  curtains: (c) => {
    noise(c, 0.05, 1.6, { type: "lowpass", from: 300, to: 2400, vol: 0.18, attack: 0.6 });
    noise(c, 0.3, 1.3, { from: 1200, to: 600, q: 0.5, vol: 0.06, attack: 0.5 });
    [84, 88, 91, 95, 96].forEach((n, i) => bell(c, midi(n), 0.7 + i * 0.12, 0.04));
    reveal(c, 1.6, 62);
  },
  gatefold: (c) => {
    noise(c, 0.15, 0.25, { from: 2500, q: 0.8, vol: 0.14 });
    noise(c, 0.3, 0.25, { from: 2800, q: 0.8, vol: 0.14 });
    gliss(c, 0.5, 64, 8, 0.05, 0.07);
    reveal(c, 1.3, 64);
  },
  book: (c) => {
    [0.2, 0.5, 0.75].forEach((t, i) => noise(c, t, 0.22, { from: 2000 + i * 500, to: 5000, q: 0.6, vol: 0.12, attack: 0.05 }));
    [67, 71, 74].forEach((n, i) => tone(c, midi(n), 0.9 + i * 0.1, { type: "triangle", vol: 0.08, decay: 1.8 }));
    reveal(c, 1.4, 55);
  },
  scroll: (c) => {
    tone(c, midi(79), 0, { type: "triangle", vol: 0.08, decay: 0.4 }); // ribbon
    noise(c, 0.5, 1.4, { type: "lowpass", from: 180, to: 500, vol: 0.2, attack: 0.3 }); // unrolling rumble
    // Small royal fanfare.
    [[60, 0.9], [64, 1.05], [67, 1.2], [72, 1.45]].forEach(([n, t]) => {
      tone(c, midi(n), t, { type: "sawtooth", vol: 0.035, decay: 0.9 });
      tone(c, midi(n), t, { type: "triangle", vol: 0.07, decay: 1.2 });
    });
    reveal(c, 1.8, 60);
  },
  seal: (c) => {
    noise(c, 0.05, 0.12, { type: "highpass", from: 2500, vol: 0.3, attack: 0.005 }); // crack
    tone(c, 220, 0.05, { vol: 0.15, decay: 0.15, glideTo: 90 });
    noise(c, 0.6, 1.2, { type: "highpass", from: 3000, to: 8000, vol: 0.05, attack: 0.4 }); // shimmer
    gliss(c, 0.7, 72, 10, 0.05, 0.05);
    reveal(c, 1.5, 60);
  },
  shutters: (c) => {
    [0.45, 0.6].forEach((t) => {
      tone(c, 180, t, { vol: 0.12, decay: 0.12, glideTo: 120 });
      noise(c, t, 0.08, { from: 1500, q: 2, vol: 0.1, attack: 0.005 });
    });
    // Santoor-like plucks, desi pentatonic.
    [62, 64, 67, 69, 71, 74, 76].forEach((n, i) => {
      tone(c, midi(n), 0.75 + i * 0.09, { type: "sawtooth", vol: 0.025, decay: 0.8 });
      tone(c, midi(n) * 2, 0.75 + i * 0.09, { vol: 0.04, decay: 0.9 });
    });
    reveal(c, 1.5, 62);
  },
  giftbox: (c) => {
    tone(c, 600, 0, { vol: 0.18, decay: 0.18, glideTo: 180 }); // pop
    noise(c, 0, 0.08, { from: 1800, vol: 0.12, attack: 0.005 });
    noise(c, 0.35, 0.6, { from: 1500, to: 3500, q: 0.6, vol: 0.08 }); // ribbon swish
    [84, 88, 91, 96, 100].forEach((n, i) => bell(c, midi(n), 0.9 + i * 0.08, 0.05)); // sparkle
    reveal(c, 1.6, 60);
  },
  petals: (c) => {
    noise(c, 0.2, 1.3, { type: "bandpass", from: 600, to: 2600, q: 0.5, vol: 0.09, attack: 0.5 });
    [79, 84, 86, 88, 91, 93, 96, 98].forEach((n, i) => bell(c, midi(n), 0.3 + i * 0.11 + Math.random() * 0.04, 0.04));
    reveal(c, 1.5, 65);
  },
  portal: (c) => {
    tone(c, midi(48), 0, { type: "sine", vol: 0.12, decay: 1.6, attack: 0.9, glideTo: midi(60) }); // swell
    tone(c, midi(55), 0.05, { type: "triangle", vol: 0.05, decay: 1.5, attack: 0.9, glideTo: midi(67) });
    noise(c, 0, 1.3, { type: "bandpass", from: 300, to: 3000, q: 0.8, vol: 0.08, attack: 1.0 });
    tone(c, 60, 1.25, { vol: 0.2, decay: 0.6, glideTo: 40 }); // soft boom
    reveal(c, 1.3, 60);
  },
  veil: (c) => {
    noise(c, 0.1, 1.5, { type: "highpass", from: 2000, to: 6000, vol: 0.07, attack: 0.6 });
    [76, 79, 83, 86, 88].forEach((n, i) => bell(c, midi(n), 0.4 + i * 0.16, 0.045));
    reveal(c, 1.6, 64);
  },
  blinds: (c) => {
    // Quick run of slat clicks, then a rising arpeggio.
    for (let i = 0; i < 10; i++) noise(c, 0.2 + i * 0.07, 0.05, { from: 2500 + i * 150, q: 3, vol: 0.08, attack: 0.004 });
    gliss(c, 0.9, 62, 7, 0.06, 0.07);
    reveal(c, 1.5, 62);
  },
  mosaic: (c) => {
    // Tiles tinkle away like glass chimes.
    [84, 86, 88, 91, 93, 96, 98, 100, 103].forEach((n, i) => bell(c, midi(n), 0.2 + i * 0.09 + Math.random() * 0.03, 0.035));
    noise(c, 0.2, 1.0, { type: "highpass", from: 4000, to: 7000, vol: 0.04, attack: 0.3 });
    reveal(c, 1.6, 60);
  },
  flip: (c) => {
    noise(c, 0.1, 0.5, { from: 600, to: 3000, q: 0.7, vol: 0.12, attack: 0.2 }); // whoosh
    tone(c, midi(67), 0.55, { type: "triangle", vol: 0.08, decay: 1.2, glideTo: midi(79) });
    [79, 83, 86].forEach((n, i) => bell(c, midi(n), 0.9 + i * 0.1, 0.05));
    reveal(c, 1.3, 67);
  },
  iris: (c) => {
    tone(c, midi(55), 0, { vol: 0.08, decay: 1.4, attack: 0.6, glideTo: midi(67) }); // swell
    noise(c, 0.2, 1.1, { type: "bandpass", from: 500, to: 4000, q: 1.2, vol: 0.07, attack: 0.8 });
    bell(c, midi(84), 1.0, 0.07);
    reveal(c, 1.3, 60);
  },
  accordion: (c) => {
    [0.2, 0.36, 0.52, 0.68].forEach((t, i) => noise(c, t, 0.16, { from: 1800 + i * 400, q: 1, vol: 0.1, attack: 0.02 }));
    gliss(c, 0.8, 57, 9, 0.055, 0.07);
    reveal(c, 1.6, 57);
  },
};

/** Play the opening sound for a cover's animation. */
export function playOpeningSound(kind: CoverKind) {
  try {
    const c = setup();
    if (c) SOUNDS[kind](c);
  } catch {
    /* audio not available */
  }
}
