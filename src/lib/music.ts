/**
 * Background music for invitations, synthesised live with the Web Audio API
 * (no audio files, no copyright issues). A custom https audio URL is also supported.
 */
export const MUSIC_OPTIONS = [
  { id: "none", label: "No music" },
  { id: "musicbox", label: "Music box lullaby" },
  { id: "chimes", label: "Soft wind chimes" },
  { id: "sitar", label: "Sitar & tanpura (desi)" },
] as const;

export interface Player {
  start(): void;
  stop(): void;
}

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

function makeReverb(ctx: AudioContext) {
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

function pluck(ctx: AudioContext, dest: AudioNode, freq: number, t: number, opts: { type?: OscillatorType; decay?: number; vol?: number; bend?: number } = {}) {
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

function synthPlayer(kind: string): Player {
  let ctx: AudioContext | null = null;
  let timer: ReturnType<typeof setInterval> | null = null;
  let drones: OscillatorNode[] = [];

  return {
    start() {
      if (ctx) return;
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
          while (next < ctx!.currentTime + 0.4) {
            const n = tune[step % tune.length];
            if (n) pluck(ctx!, rv.input, midi(n), next, { type: "triangle", decay: 1.6, vol: 0.12 });
            if (step % 8 === 0) pluck(ctx!, rv.input, midi(bass[(step / 8) % bass.length]), next, { decay: 2.6, vol: 0.1 });
            next += beat;
            step++;
          }
        }, 100);
      } else if (kind === "chimes") {
        const notes = [72, 76, 79, 83, 84, 88, 91, 95];
        timer = setInterval(() => {
          while (next < ctx!.currentTime + 0.4) {
            if (Math.random() < 0.55) {
              pluck(ctx!, rv.input, midi(notes[Math.floor(Math.random() * notes.length)]), next, { decay: 3.5, vol: 0.08 });
              pluck(ctx!, rv.input, midi(notes[Math.floor(Math.random() * notes.length)]) * 2.01, next, { decay: 1.5, vol: 0.02 });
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
          const o = ctx!.createOscillator();
          o.type = "sawtooth";
          o.frequency.value = midi(m);
          o.connect(lp);
          o.start();
          return o;
        });
        const scale = [0, 2, 4, 6, 7, 9, 11, 12, 14, 16];
        const phrase = [7, 6, 4, 2, 4, 0, 2, 4, 6, 7, 9, 7, 6, 4, 2, 0];
        timer = setInterval(() => {
          while (next < ctx!.currentTime + 0.4) {
            const deg = phrase[step % phrase.length] + (Math.floor(step / phrase.length) % 2 ? 2 : 0);
            const n = sa + 12 + (scale.includes(deg) ? deg : deg - 1);
            pluck(ctx!, rv.input, midi(n), next, { type: "sawtooth", decay: 1.1, vol: 0.05, bend: 0.03 });
            pluck(ctx!, rv.input, midi(n) * 2, next, { decay: 0.6, vol: 0.03 });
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

export function createPlayer(music: string): Player | null {
  if (!music || music === "none") return null;
  if (/^https:\/\//.test(music)) {
    let audio: HTMLAudioElement | null = null;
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
  return synthPlayer(music);
}
