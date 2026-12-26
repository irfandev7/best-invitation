"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { EFFECTS } from "@/lib/seasons";

/** Pages where people are typing or paying: nothing falls over them. */
const QUIET = [/^\/create\//, /^\/edit\//, /^\/design/, /^\/account/, /^\/print\/order/, /^\/login/, /^\/register/];

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** A small off-screen drawing, made once and stamped many times. */
function sprite(size, draw) {
  const c = document.createElement("canvas");
  c.width = c.height = Math.ceil(size * 2);
  const g = c.getContext("2d");
  g.scale(2, 2);
  g.translate(size / 2, size / 2);
  draw(g, size);
  return c;
}

function star(g, r, points, inner) {
  g.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rr = i % 2 ? r * inner : r;
    const a = (i / (points * 2)) * TAU - Math.PI / 2;
    g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.closePath();
}

function crescent(g, r, colour) {
  g.fillStyle = colour;
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.fill();
  g.globalCompositeOperation = "destination-out";
  g.beginPath();
  g.arc(r * 0.38, -r * 0.12, r * 0.84, 0, TAU);
  g.fill();
  g.globalCompositeOperation = "source-over";
}

/**
 * Each effect: how many pieces for a 1440px wide screen, the sprites, and how a piece moves.
 * `rise` pieces float up (kites); the rest fall. All shapes are drawn here, there are no image files.
 */
const MAKERS = {
  snow: () => ({
    count: 70,
    size: [5, 13],
    speed: [22, 60],
    sway: [8, 26],
    spin: 0,
    sprites: [0, 1, 2].map(() =>
      sprite(16, (g) => {
        // White with a soft grey-blue edge, so a flake shows on white pages as well as on colour.
        g.shadowColor = "rgba(70, 95, 130, 0.55)";
        g.shadowBlur = 3;
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(0, 0, 4.4, 0, TAU);
        g.fill();
      }),
    ),
  }),
  petals: () => ({
    count: 34,
    size: [14, 24],
    speed: [28, 62],
    sway: [22, 50],
    spin: 1.3,
    sprites: [["#e7a3b6", "#d4718c"], ["#f3c9d4", "#e59bb0"], ["#c9506f", "#a93755"], ["#f6dde3", "#ecb4c2"]].map(([a, b]) =>
      sprite(24, (g) => {
        const fill = g.createLinearGradient(-8, -8, 8, 8);
        fill.addColorStop(0, a);
        fill.addColorStop(1, b);
        g.fillStyle = fill;
        g.beginPath();
        g.moveTo(0, -10);
        g.bezierCurveTo(9, -8, 9, 6, 0, 10);
        g.bezierCurveTo(-9, 6, -9, -8, 0, -10);
        g.fill();
      }),
    ),
  }),
  kites: () => ({
    count: 12,
    size: [30, 52],
    speed: [14, 30],
    sway: [30, 70],
    spin: 0,
    tilt: 0.35,
    rise: true,
    sprites: [["#f2b705", "#d9480f"], ["#e03131", "#ffd43b"], ["#2f9e44", "#ffe066"], ["#7048e8", "#ff8787"], ["#f76707", "#fff3bf"], ["#1c7ed6", "#ffd43b"]].map(([a, b]) =>
      sprite(48, (g) => {
        const w = 13, top = -19, mid = -4, bottom = 12;
        g.fillStyle = a;
        g.beginPath();
        g.moveTo(0, top); g.lineTo(w, mid); g.lineTo(0, bottom); g.lineTo(-w, mid);
        g.closePath();
        g.fill();
        g.fillStyle = b;
        g.beginPath();
        g.moveTo(0, top); g.lineTo(w, mid); g.lineTo(0, mid);
        g.closePath();
        g.fill();
        g.beginPath();
        g.moveTo(0, mid); g.lineTo(0, bottom); g.lineTo(-w, mid);
        g.closePath();
        g.fill();
        g.strokeStyle = "rgba(40, 30, 20, 0.55)";
        g.lineWidth = 0.7;
        g.beginPath();
        g.moveTo(0, top); g.lineTo(0, bottom);
        g.moveTo(-w, mid); g.lineTo(w, mid);
        g.stroke();
        // tail
        g.strokeStyle = a;
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(0, bottom);
        g.bezierCurveTo(5, 15, -5, 18, 1, 22);
        g.stroke();
      }),
    ),
  }),
  flags: () => ({
    count: 30,
    size: [16, 30],
    speed: [30, 66],
    sway: [14, 34],
    spin: 0,
    tilt: 0.3,
    sprites: [
      sprite(30, (g) => {
        // Pakistan flag: white band at the hoist, crescent and star on green.
        g.shadowColor = "rgba(0, 40, 20, 0.35)";
        g.shadowBlur = 2;
        g.fillStyle = "#ffffff";
        g.fillRect(-13, -9, 7, 18);
        g.fillStyle = "#01411c";
        g.fillRect(-6, -9, 19, 18);
        g.shadowBlur = 0;
        g.save();
        g.translate(3.5, 0);
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(0, 0, 5, 0, TAU);
        g.fill();
        g.fillStyle = "#01411c";
        g.beginPath();
        g.arc(1.7, -1.3, 4.3, 0, TAU);
        g.fill();
        g.fillStyle = "#ffffff";
        g.translate(2.6, -2.4);
        star(g, 1.9, 5, 0.42);
        g.fill();
        g.restore();
      }),
      sprite(14, (g) => {
        g.fillStyle = "#1f7a3d";
        star(g, 6, 5, 0.45);
        g.fill();
      }),
      sprite(14, (g) => {
        g.shadowColor = "rgba(0, 60, 30, 0.5)";
        g.shadowBlur = 2;
        g.fillStyle = "#ffffff";
        star(g, 5.4, 5, 0.45);
        g.fill();
      }),
    ],
  }),
  stars: () => ({
    count: 30,
    size: [12, 26],
    speed: [10, 26],
    sway: [6, 18],
    spin: 0,
    twinkle: true,
    sprites: [
      sprite(24, (g) => crescent(g, 9, "#c9a227")),
      sprite(20, (g) => {
        g.fillStyle = "#d4af37";
        star(g, 8, 4, 0.32);
        g.fill();
      }),
      sprite(20, (g) => {
        g.fillStyle = "#b8892b";
        star(g, 7, 5, 0.45);
        g.fill();
      }),
    ],
  }),
  confetti: () => ({
    count: 60,
    size: [8, 15],
    speed: [45, 110],
    sway: [14, 40],
    spin: 4,
    sprites: ["#e03131", "#f59f00", "#2f9e44", "#1c7ed6", "#ae3ec9", "#f06595"].map((c, i) =>
      sprite(14, (g) => {
        g.fillStyle = c;
        if (i % 2) g.fillRect(-5, -2.2, 10, 4.4);
        else {
          g.beginPath();
          g.arc(0, 0, 3.6, 0, TAU);
          g.fill();
        }
      }),
    ),
  }),
};

/**
 * The running season's effect over the whole page: snow in winter, kites at Basant, flags for
 * 14 August and so on. It never takes clicks, pauses while the tab is hidden, and is left out for
 * visitors who asked their device for less motion.
 *
 * Add `?effect=snow` (or kites, flags ...) to any address to preview an effect out of season.
 */
export function SeasonEffect({ effect = "none" }) {
  const ref = useRef(null);
  const pathname = usePathname();
  const quiet = QUIET.some((r) => r.test(pathname));

  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).get("effect");
    const name = preview in EFFECTS ? preview : effect;
    const make = MAKERS[name];
    const canvas = ref.current;
    if (!make || quiet || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cfg = make();
    const g = canvas.getContext("2d");
    let w = 0, h = 0, frame = 0, last = 0, pieces = [];

    const spawn = (anywhere) => {
      const size = rnd(...cfg.size);
      return {
        x: rnd(-20, w + 20),
        y: anywhere ? rnd(-20, h + 20) : cfg.rise ? h + size : -size,
        size,
        speed: rnd(...cfg.speed) * (size / cfg.size[1] + 0.4),
        sway: rnd(...cfg.sway),
        phase: rnd(0, TAU),
        rate: rnd(0.4, 1.1),
        rot: cfg.spin ? rnd(0, TAU) : 0,
        vr: cfg.spin ? rnd(-cfg.spin, cfg.spin) : 0,
        alpha: rnd(0.65, 1),
        img: pick(cfg.sprites),
      };
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      const want = Math.max(10, Math.round((cfg.count * Math.min(w, 1600)) / 1440));
      pieces = Array.from({ length: want }, (_, i) => pieces[i] ?? spawn(true));
    };

    const draw = (now) => {
      const dt = Math.min((now - last) / 1000 || 0, 0.05);
      last = now;
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i];
        p.phase += p.rate * dt;
        p.y += (cfg.rise ? -p.speed : p.speed) * dt;
        const drift = Math.sin(p.phase) * p.sway;
        p.rot += p.vr * dt;
        if (cfg.rise ? p.y < -p.size * 2 : p.y > h + p.size * 2) pieces[i] = spawn(false);
        const angle = cfg.tilt ? Math.cos(p.phase) * cfg.tilt : p.rot;
        g.globalAlpha = cfg.twinkle ? p.alpha * (0.55 + 0.45 * Math.sin(p.phase * 2.2)) : p.alpha;
        g.save();
        g.translate(p.x + drift, p.y);
        if (angle) g.rotate(angle);
        g.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
        g.restore();
      }
      g.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(frame) : start());

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      g.clearRect(0, 0, w, h);
    };
  }, [effect, quiet]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}
