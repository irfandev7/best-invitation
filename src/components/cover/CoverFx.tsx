"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import type { Fx } from "@/lib/covers";
import type { Palette } from "@/lib/types";

/*
 * A looping, video-like animation layer over a closed cover: sparkles twinkle, petals drift down,
 * rays of light turn slowly... Pure CSS keyframes, positions are deterministic (no hydration mismatch),
 * and `lite` halves the particle count for picker grids.
 * The parent must set `container-type: inline-size` so sizes can use cqw.
 */

// Deterministic pseudo-random in [0, 1).
const rnd = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  // Rounded so server and browser (whose Math.sin may differ in the last digits) render identical styles.
  return Math.round((x - Math.floor(x)) * 1000) / 1000;
};

const KEYFRAMES = `
@keyframes fxtw{0%,100%{transform:scale(0) rotate(0);opacity:0}50%{transform:scale(1) rotate(90deg);opacity:1}}
@keyframes fxfall{0%{transform:translateY(-12%)}100%{transform:translateY(112%)}}
@keyframes fxrise{0%{transform:translateY(12%);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateY(-112%);opacity:0}}
@keyframes fxsway{0%,100%{transform:translateX(-2.5cqw) rotate(-25deg)}50%{transform:translateX(2.5cqw) rotate(35deg)}}
@keyframes fxspin{to{transform:translate(-50%,-50%) rotate(360deg)}}
@keyframes fxpulse{0%,100%{opacity:.35}50%{opacity:.8}}
@keyframes fxdrift{0%,100%{transform:translate(0,0);opacity:.25}25%{opacity:1}50%{transform:translate(4cqw,-6cqw);opacity:.5}75%{transform:translate(-3cqw,-2cqw);opacity:1}}
@keyframes fxbokeh{0%,100%{transform:translate(0,0) scale(1);opacity:.25}50%{transform:translate(3cqw,-5cqw) scale(1.25);opacity:.55}}
@keyframes fxflip{0%{transform:rotateX(0) rotateZ(0)}100%{transform:rotateX(720deg) rotateZ(360deg)}}
.cvfx-lite *{filter:none!important;box-shadow:none!important;mix-blend-mode:normal!important}
.cvfx-paused .cvfx *{animation-play-state:paused!important}
@media (prefers-reduced-motion: reduce){.cvfx *{animation:none!important}}
`;

/** A particle that travels the full height of the cover: the wrapper moves, the child sits at x. */
function Lane({ x, dur, delay, dir, children }: { x: number; dur: number; delay: number; dir: "down" | "up"; children: ReactNode }) {
  return (
    <span className="absolute inset-0" style={{ animation: `${dir === "down" ? "fxfall" : "fxrise"} ${dur}s linear ${-delay}s infinite` }}>
      <span className="absolute top-0" style={{ left: `${x}%` }}>
        {children}
      </span>
    </span>
  );
}

export function CoverFx({ fx, p, lite = false }: { fx: Fx; p: Palette; lite?: boolean }) {
  // Purely decorative: draw the particles only in the browser, so server HTML never has to match them.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (fx === "none" || !mounted) return null;
  const n = (full: number) => (lite ? Math.ceil(full / 2.5) : full);
  const glow = (col: string, r = 1.2): CSSProperties => ({ boxShadow: `0 0 ${r}cqw ${col}, 0 0 ${r * 2.5}cqw ${col}` });
  let body: ReactNode = null;

  switch (fx) {
    case "sparkles":
      body = Array.from({ length: n(16) }).map((_, i) => {
        const s = 3 + rnd(i, 1) * 4;
        return (
          <svg
            key={i}
            viewBox="-10 -10 20 20"
            className="absolute"
            style={{ left: `${rnd(i, 2) * 92 + 2}%`, top: `${rnd(i, 3) * 92 + 2}%`, width: `${s}cqw`, height: `${s}cqw`, animation: `fxtw ${2 + rnd(i, 4) * 2.5}s ease-in-out ${-rnd(i, 5) * 4}s infinite`, filter: `drop-shadow(0 0 1cqw ${p.accent})` }}
          >
            <path d="M0 -10 L2 -2 L10 0 L2 2 L0 10 L-2 2 L-10 0 L-2 -2 Z" fill={i % 3 ? p.primary : "#fff"} />
          </svg>
        );
      });
      break;

    case "petals":
      body = Array.from({ length: n(14) }).map((_, i) => (
        <Lane key={i} x={rnd(i, 1) * 96} dur={7 + rnd(i, 2) * 6} delay={rnd(i, 3) * 12} dir="down">
          <span className="block" style={{ animation: `fxsway ${2.5 + rnd(i, 4) * 2}s ease-in-out ${-rnd(i, 5) * 3}s infinite` }}>
            <span
              className="block"
              style={{
                width: `${3 + rnd(i, 6) * 2.5}cqw`,
                height: `${2 + rnd(i, 7) * 1.5}cqw`,
                borderRadius: "100% 0 100% 0",
                background: `linear-gradient(135deg, ${i % 2 ? p.accent : p.primary}, ${p.bg2})`,
                opacity: 0.85,
                boxShadow: "0 0.4cqw 0.8cqw #0003",
              }}
            />
          </span>
        </Lane>
      ));
      break;

    case "rays":
      body = (
        <>
          <span
            className="absolute left-1/2 top-[42%] block aspect-square w-[190%]"
            style={{
              background: `repeating-conic-gradient(from 0deg, ${p.primary}2e 0deg 5deg, transparent 5deg 18deg)`,
              mask: "radial-gradient(circle, #000 10%, transparent 62%)",
              WebkitMask: "radial-gradient(circle, #000 10%, transparent 62%)",
              animation: "fxspin 26s linear infinite",
              mixBlendMode: "screen",
            }}
          />
          <span className="absolute left-1/2 top-[42%] block aspect-square w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: `radial-gradient(circle, ${p.accent}55, transparent 65%)`, animation: "fxpulse 3.5s ease-in-out infinite" }} />
        </>
      );
      break;

    case "fireflies":
      body = Array.from({ length: n(18) }).map((_, i) => (
        <span
          key={i}
          className="absolute block rounded-full"
          style={{
            left: `${rnd(i, 1) * 94 + 3}%`,
            top: `${rnd(i, 2) * 94 + 3}%`,
            width: `${0.9 + rnd(i, 3) * 1.1}cqw`,
            height: `${0.9 + rnd(i, 3) * 1.1}cqw`,
            background: i % 2 ? p.accent : p.primary,
            ...glow(i % 2 ? p.accent : p.primary),
            animation: `fxdrift ${5 + rnd(i, 4) * 5}s ease-in-out ${-rnd(i, 5) * 8}s infinite`,
          }}
        />
      ));
      break;

    case "snowfall":
      body = Array.from({ length: n(26) }).map((_, i) => (
        <Lane key={i} x={rnd(i, 1) * 98} dur={6 + rnd(i, 2) * 7} delay={rnd(i, 3) * 12} dir="down">
          <span className="block" style={{ animation: `fxsway ${3 + rnd(i, 4) * 2}s ease-in-out ${-rnd(i, 5) * 3}s infinite` }}>
            <span className="block rounded-full bg-white" style={{ width: `${0.7 + rnd(i, 6) * 1.4}cqw`, height: `${0.7 + rnd(i, 6) * 1.4}cqw`, opacity: 0.6 + rnd(i, 7) * 0.4, boxShadow: "0 0 1cqw #fff" }} />
          </span>
        </Lane>
      ));
      break;

    case "glitter":
      body = Array.from({ length: n(24) }).map((_, i) => (
        <Lane key={i} x={rnd(i, 1) * 98} dur={5 + rnd(i, 2) * 6} delay={rnd(i, 3) * 10} dir="up">
          <span className="block rounded-full" style={{ width: `${0.5 + rnd(i, 4) * 0.9}cqw`, height: `${0.5 + rnd(i, 4) * 0.9}cqw`, background: i % 4 ? p.primary : "#fff", ...glow(p.primary, 0.8) }} />
        </Lane>
      ));
      break;

    case "hearts":
      body = Array.from({ length: n(12) }).map((_, i) => {
        const s = 3 + rnd(i, 4) * 3.5;
        return (
          <Lane key={i} x={rnd(i, 1) * 92} dur={7 + rnd(i, 2) * 5} delay={rnd(i, 3) * 12} dir="up">
            <span className="block" style={{ animation: `fxsway ${3 + rnd(i, 5) * 2}s ease-in-out infinite` }}>
              <svg viewBox="0 0 24 22" style={{ width: `${s}cqw`, height: `${s}cqw`, filter: `drop-shadow(0 0 1cqw ${p.accent})` }}>
                <path d="M12 21 C 4 15 0 11 0 6 a6 6 0 0 1 12 -2 a6 6 0 0 1 12 2 C 24 11 20 15 12 21 Z" fill={i % 2 ? p.accent : p.primary} opacity="0.85" />
              </svg>
            </span>
          </Lane>
        );
      });
      break;

    case "bokeh":
      body = Array.from({ length: n(10) }).map((_, i) => {
        const s = 9 + rnd(i, 3) * 16;
        return (
          <span
            key={i}
            className="absolute block rounded-full"
            style={{
              left: `${rnd(i, 1) * 90}%`,
              top: `${rnd(i, 2) * 90}%`,
              width: `${s}cqw`,
              height: `${s}cqw`,
              background: `radial-gradient(circle, ${i % 2 ? p.accent : p.primary}88, ${i % 2 ? p.accent : p.primary}00 70%)`,
              filter: "blur(0.6cqw)",
              mixBlendMode: "screen",
              animation: `fxbokeh ${6 + rnd(i, 4) * 6}s ease-in-out ${-rnd(i, 5) * 8}s infinite`,
            }}
          />
        );
      });
      break;

    case "confetti": {
      const cols = [p.primary, p.accent, "#ffd166", "#8ecae6", "#f28482", "#b5e48c"];
      body = Array.from({ length: n(22) }).map((_, i) => (
        <Lane key={i} x={rnd(i, 1) * 96} dur={5 + rnd(i, 2) * 5} delay={rnd(i, 3) * 10} dir="down">
          <span className="block" style={{ animation: `fxsway ${2 + rnd(i, 4) * 2}s ease-in-out infinite` }}>
            <span
              className="block"
              style={{
                width: `${1.2 + rnd(i, 5) * 1.2}cqw`,
                height: `${i % 3 ? 2.4 : 1.2}cqw`,
                borderRadius: i % 3 ? "0.2cqw" : "50%",
                background: cols[i % cols.length],
                animation: `fxflip ${1.2 + rnd(i, 6) * 1.5}s linear infinite`,
              }}
            />
          </span>
        </Lane>
      ));
      break;
    }
  }

  return (
    <div className={`cvfx ${lite ? "cvfx-lite" : ""} pointer-events-none absolute inset-0 overflow-hidden rounded-xl`}>
      {body}
      <style>{KEYFRAMES}</style>
    </div>
  );
}
