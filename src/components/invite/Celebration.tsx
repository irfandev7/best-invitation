"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import type { Palette } from "@/lib/types";

/*
 * Celebration effects for the opened invitation: a burst of petals & confetti,
 * gently falling petals, a shimmer and twinkles on the card, an animated names
 * heading, flip-style countdown numbers and a scroll hint.
 * Everything is skipped or toned down when the guest prefers reduced motion.
 */

const PETAL = "M0 -10 C 7 -8 9 0 0 10 C -9 0 -7 -8 0 -10 Z";
const STAR = "M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2 Z";

/** Petals + confetti burst out from the card, then drift down and fade. Plays once. */
export function Burst({ p }: { p: Palette }) {
  const reduce = useReducedMotion();
  const [done, setDone] = useState(false);
  const bits = useMemo(() => {
    const colors = [p.primary, p.accent, "#ffffff", "#f4a6b6", "#ffd166"];
    return Array.from({ length: 70 }).map((_, i) => {
      const a = (i / 70) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 140 + Math.random() * 260;
      return {
        x: Math.cos(a) * dist,
        y: Math.sin(a) * dist * 0.75 - 80,
        fall: 300 + Math.random() * 400,
        rot: (Math.random() - 0.5) * 720,
        s: 0.6 + Math.random() * 0.9,
        c: colors[i % colors.length],
        k: i % 3,
        delay: Math.random() * 0.25,
      };
    });
  }, [p.primary, p.accent]);

  useEffect(() => {
    const id = setTimeout(() => setDone(true), 4800);
    return () => clearTimeout(id);
  }, []);
  if (reduce || done) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      <div className="absolute left-1/2 top-[38%]">
        {bits.map((b, i) => (
          <motion.svg
            key={i}
            viewBox="-12 -12 24 24"
            className="absolute"
            style={{ width: 18 * b.s, height: 18 * b.s, marginLeft: -9 * b.s, marginTop: -9 * b.s }}
            initial={{ x: 0, y: 0, rotate: 0, opacity: 0, scale: 0.3 }}
            animate={{ x: [0, b.x, b.x * 1.1], y: [0, b.y, b.y + b.fall], rotate: [0, b.rot / 2, b.rot], opacity: [0, 1, 0], scale: [0.3, 1, 0.9] }}
            transition={{ duration: 3.6, delay: b.delay, times: [0, 0.28, 1], ease: "easeOut" }}
          >
            {b.k === 0 ? <path d={PETAL} fill={b.c} /> : b.k === 1 ? <path d={STAR} fill={b.c} /> : <rect x="-6" y="-3" width="12" height="6" rx="1.5" fill={b.c} />}
          </motion.svg>
        ))}
      </div>
    </div>
  );
}

/** Slow falling petals in the background while the invitation is open. */
export function FallingPetals({ p }: { p: Palette }) {
  const reduce = useReducedMotion();
  const petals = useMemo(
    () =>
      Array.from({ length: 16 }).map((_, i) => ({
        left: (i * 61) % 100,
        dur: 11 + (i % 5) * 2.5,
        delay: (i * 1.3) % 12,
        size: 10 + (i % 4) * 4,
        sway: 30 + (i % 3) * 25,
        c: i % 3 === 0 ? p.accent : i % 3 === 1 ? p.primary : "#f4a6b6",
      })),
    [p.primary, p.accent],
  );
  if (reduce) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {petals.map((pt, i) => (
        <svg
          key={i}
          viewBox="-12 -12 24 24"
          className="absolute -top-8"
          style={{
            left: `${pt.left}%`,
            width: pt.size,
            height: pt.size,
            opacity: 0.55,
            animation: `petalfall ${pt.dur}s linear ${pt.delay}s infinite`,
            ["--sway" as string]: `${pt.sway}px`,
          }}
        >
          <path d={PETAL} fill={pt.c} />
        </svg>
      ))}
      <style>{`@keyframes petalfall{0%{transform:translate(0,-5vh) rotate(0deg)}25%{transform:translate(var(--sway),25vh) rotate(90deg)}50%{transform:translate(0,55vh) rotate(180deg)}75%{transform:translate(calc(var(--sway) * -1),80vh) rotate(270deg)}100%{transform:translate(0,110vh) rotate(360deg)}}`}</style>
    </div>
  );
}

/** A gold sheen that sweeps across the card every few seconds, plus twinkling stars. */
export function CardMagic({ p }: { p: Palette }) {
  const reduce = useReducedMotion();
  const stars = useMemo(
    () => Array.from({ length: 9 }).map((_, i) => ({ x: (i * 37 + 11) % 92 + 4, y: (i * 53 + 7) % 90 + 5, d: (i * 0.7) % 4, s: 8 + (i % 3) * 4 })),
    [],
  );
  if (reduce) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(110deg, transparent 35%, rgba(255,255,255,0.28) 47%, rgba(255,255,255,0.05) 53%, transparent 62%)", backgroundSize: "300% 100%", animation: "cardshine 6s ease-in-out 1.2s infinite" }}
      />
      {stars.map((s, i) => (
        <svg key={i} viewBox="-10 -10 20 20" className="absolute" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animation: `twinkle 3.2s ease-in-out ${s.d}s infinite` }}>
          <path d={STAR} fill={i % 2 ? p.accent : "#ffffff"} />
        </svg>
      ))}
      <style>{`@keyframes cardshine{0%{background-position:150% 0}45%,100%{background-position:-50% 0}}@keyframes twinkle{0%,100%{opacity:0;transform:scale(.3) rotate(0)}50%{opacity:.95;transform:scale(1) rotate(45deg)}}`}</style>
    </div>
  );
}

/** Soft glow that breathes behind the card. */
export function Aura({ p }: { p: Palette }) {
  return (
    <div
      className="pointer-events-none absolute -inset-10 -z-10 rounded-[3rem] blur-3xl"
      style={{ background: `radial-gradient(closest-side, ${p.primary}55, ${p.accent}22, transparent)`, animation: "aura 5s ease-in-out infinite" }}
    >
      <style>{`@keyframes aura{0%,100%{opacity:.55;transform:scale(.95)}50%{opacity:1;transform:scale(1.04)}}`}</style>
    </div>
  );
}

/** The couple's names written in letter by letter, with a gold flourish that draws itself. */
export function NamesHero({ names, kicker, p }: { names: string; kicker: string; p: Palette }) {
  const letters = Array.from(names);
  return (
    <div className="mb-6 text-center">
      <motion.div
        initial={{ opacity: 0, letterSpacing: "0.1em" }}
        animate={{ opacity: 0.8, letterSpacing: "0.4em" }}
        transition={{ delay: 0.3, duration: 1.2 }}
        className="text-[11px] uppercase"
        style={{ color: p.primary }}
      >
        {kicker}
      </motion.div>
      <div dir="auto" className="mt-2 font-[family-name:var(--font-script)] text-4xl leading-tight sm:text-5xl" style={{ color: p.primary, textShadow: `0 0 24px ${p.primary}66` }}>
        {letters.map((ch, i) => (
          <motion.span
            key={i}
            className="inline-block"
            initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.5 + i * 0.045, duration: 0.5 }}
          >
            {ch === " " ? " " : ch}
          </motion.span>
        ))}
      </div>
      <svg viewBox="0 0 220 20" className="mx-auto mt-1 w-48">
        <motion.path
          d="M10 10 C 50 -2 80 22 110 10 C 140 -2 170 22 210 10"
          fill="none"
          stroke={p.primary}
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ delay: 0.6 + letters.length * 0.045, duration: 1.2, ease: "easeInOut" }}
        />
        <motion.circle cx="110" cy="10" r="3" fill={p.primary} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.6 + letters.length * 0.045 }} />
      </svg>
    </div>
  );
}

/** Countdown number that flips when it changes. */
export function FlipNumber({ value, color }: { value: number; color: string }) {
  const text = String(value).padStart(2, "0");
  return (
    <div className="relative h-9 overflow-hidden" style={{ perspective: 300 }}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={text}
          initial={{ rotateX: -90, y: -14, opacity: 0 }}
          animate={{ rotateX: 0, y: 0, opacity: 1 }}
          exit={{ rotateX: 90, y: 14, opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="font-display text-3xl tabular-nums"
          style={{ color }}
        >
          {text}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/** Bouncing "scroll for details" hint under the card; hides once the guest scrolls. */
export function ScrollHint({ p, label }: { p: Palette; label: string }) {
  const [show, setShow] = useState(true);
  useEffect(() => {
    const onScroll = () => window.scrollY > 120 && setShow(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <AnimatePresence>
      {show ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 2.2 }} className="mt-6 flex flex-col items-center gap-1 text-[11px] uppercase tracking-[0.3em]" style={{ color: p.primary }}>
          {label}
          <motion.span animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.6 }} className="text-lg">
            ⌄
          </motion.span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
