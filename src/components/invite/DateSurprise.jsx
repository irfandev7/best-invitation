"use client";

import { motion, useAnimationControls } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { mix } from "@/components/card/tone";
import { REVEAL_SKINS, revealOf } from "@/lib/design";
import { formatDateParts, formatTime } from "@/lib/utils";

/**
 * "How guests see the date": the big date hides under a panel. `mode` is a reveal id from
 * lib/design.js ("scratch.gold", "doors.emerald", … or the older "scratch" / "tap").
 */
export function DateSurprise({ date, time, p, t, mode = "scratch.gold", className = "" }) {
  const [shown, setShown] = useState(false);
  const r = revealOf(mode);
  const skin = skinOf(r.skin, p);
  const dp = formatDateParts(date);
  if (!date) return null;

  const hint = {
    scratch: t("Scratch to see the date", "تاریخ دیکھنے کے لیے کھرچیں"),
    tap: t("Tap to see the date", "تاریخ دیکھنے کے لیے ٹیپ کریں"),
    doors: t("Tap to open the doors", "دروازے کھولنے کے لیے ٹیپ کریں"),
    slide: t("Slide the panel to see the date", "تاریخ دیکھنے کے لیے پردہ سرکائیں"),
    hold: t("Press and hold to see the date", "تاریخ دیکھنے کے لیے دبا کر رکھیں"),
    shatter: t("Tap to break the seal", "مہر توڑنے کے لیے ٹیپ کریں"),
  }[r.mode];
  const cover = { skin, onDone: () => setShown(true), label: hint };

  return (
    <div className={`mx-auto mb-10 w-full max-w-sm ${className}`}>
      <div className="mb-3 text-center text-[11px] uppercase tracking-[0.45em]" style={{ color: p.primary }}>
        {shown ? t("Save the date", "تاریخ یاد رکھیں") : hint}
      </div>
      <div className="relative overflow-hidden rounded-2xl" style={{ perspective: 900 }}>
        <motion.div
          className="rounded-2xl px-4 py-6 text-center"
          style={{ background: `radial-gradient(120% 90% at 50% 0%, ${p.bg2}, ${p.bg})`, border: `1px solid ${p.primary}66`, color: p.text }}
          animate={shown ? { scale: [0.96, 1.04, 1] } : {}}
          transition={{ duration: 0.7 }}
        >
          <div className="font-display text-sm uppercase tracking-[0.3em] opacity-80">{dp.weekday}</div>
          <div className="my-1 font-display text-7xl leading-none tabular-nums" style={{ color: p.primary, textShadow: `0 0 24px ${p.primary}88` }} dir="ltr">
            {dp.day}
          </div>
          <div className="font-display text-base uppercase tracking-[0.3em]">
            {dp.month} <span className="opacity-70">{dp.year}</span>
          </div>
          {time ? (
            <div className="mt-2 text-sm tracking-widest" style={{ color: p.primary }} dir="ltr">
              {formatTime(time)}
            </div>
          ) : null}
        </motion.div>

        {r.mode === "scratch" ? <ScratchCover {...cover} /> : null}
        {r.mode === "tap" ? <TapCover {...cover} open={shown} /> : null}
        {r.mode === "doors" ? <DoorsCover {...cover} open={shown} /> : null}
        {r.mode === "slide" ? <SlideCover {...cover} open={shown} /> : null}
        {r.mode === "hold" ? <HoldCover {...cover} open={shown} /> : null}
        {r.mode === "shatter" ? <ShatterCover {...cover} open={shown} /> : null}
        {shown ? <Sparks p={p} /> : null}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- finishes */

function skinOf(id, p) {
  const row = REVEAL_SKINS.find((s) => s[0] === id) ?? REVEAL_SKINS[0];
  const stops = row[3] ?? [p.primary, mix(p.primary, "#ffffff", 0.6), p.primary, p.accent];
  const n = parseInt(stops[2].slice(1), 16);
  const light = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.6;
  const sprinkle = {
    glitter: "radial-gradient(rgba(255,255,255,.85) 1px, transparent 1.6px), radial-gradient(rgba(255,240,180,.7) .8px, transparent 1.3px)",
    confetti: "radial-gradient(#ff4d8d 2px, transparent 2.6px), radial-gradient(#36cfc9 2px, transparent 2.6px), radial-gradient(#ffb703 1.6px, transparent 2.2px)",
    hearts: "radial-gradient(rgba(255,255,255,.55) 2px, transparent 2.8px)",
    stars: "radial-gradient(#ffffff 1px, transparent 1.6px), radial-gradient(rgba(255,230,150,.9) 1.2px, transparent 1.8px)",
  }[row[4]];
  const bg = `${sprinkle ? sprinkle + ", " : ""}linear-gradient(135deg, ${stops[0]} 0%, ${stops[1]} 42%, ${stops[2]} 58%, ${stops[3]} 100%)`;
  const size = sprinkle ? (row[4] === "confetti" ? "37px 29px, 23px 41px, 31px 19px, 100% 100%" : "19px 23px, 29px 17px, 100% 100%") : "100% 100%";
  return { stops, bg, size, ink: light ? "#2a1f0a" : "#fff8e6", sprinkle: row[4] };
}

const face = (skin, extra = {}) => ({ backgroundImage: skin.bg, backgroundSize: skin.size, color: skin.ink, ...extra });

function Label({ skin, children }) {
  return (
    <span className="rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.3em]" style={{ background: skin.ink === "#fff8e6" ? "rgba(0,0,0,.25)" : "rgba(255,255,255,.45)" }}>
      {children}
    </span>
  );
}

/* ---------------------------------------------------------------- 1. scratch */

function ScratchCover({ skin, label, onDone }) {
  const ref = useRef(null);
  const [gone, setGone] = useState(false);
  const drawing = useRef(false);
  const done = useRef(false);
  const last = useRef(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    c.width = r.width * dpr;
    c.height = r.height * dpr;
    const ctx = c.getContext("2d");
    ctx.scale(dpr, dpr);
    const g = ctx.createLinearGradient(0, 0, r.width, r.height);
    [0, 0.42, 0.58, 1].forEach((o, i) => g.addColorStop(o, skin.stops[i]));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, r.width, r.height);
    const dots = skin.sprinkle === "confetti" ? ["#ff4d8d", "#36cfc9", "#ffb703"] : ["rgba(255,255,255,0.8)", "rgba(255,240,180,0.7)"];
    for (let i = 0; i < (skin.sprinkle ? 260 : 140); i++) {
      ctx.fillStyle = dots[i % dots.length];
      const s = skin.sprinkle ? 2 + (i % 3) : 1.5;
      ctx.fillRect((i * 97) % r.width, (i * 53 + i * i) % r.height, s, s);
    }
    ctx.fillStyle = skin.ink;
    ctx.globalAlpha = 0.85;
    ctx.font = "600 13px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`✦  ${label}  ✦`, r.width / 2, r.height / 2 + 5);
    ctx.globalAlpha = 1;
    // Paint once per finish: `skin` is a fresh object on every render, so depend on its look only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skin.bg, label]);

  function scratch(e) {
    if (!drawing.current || done.current) return;
    const c = ref.current;
    const r = c.getBoundingClientRect();
    const ctx = c.getContext("2d");
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    // Clear a continuous stroke from the last point, so a quick swipe clears a whole strip.
    const from = last.current ?? { x, y };
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = 60;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(x + 0.1, y);
    ctx.stroke();
    last.current = { x, y };
    const { data } = ctx.getImageData(0, 0, c.width, c.height);
    let clear = 0;
    let n = 0;
    for (let i = 3; i < data.length; i += 4 * 40) {
      n++;
      if (data[i] === 0) clear++;
    }
    // A little scratching is enough: the rest of the panel then fades away by itself.
    if (clear / n > 0.15) {
      done.current = true;
      setGone(true);
      onDone();
    }
  }

  return (
    <canvas
      ref={ref}
      className="absolute inset-0 h-full w-full cursor-pointer touch-none rounded-2xl transition-opacity duration-700"
      style={{ opacity: gone ? 0 : 1, pointerEvents: gone ? "none" : "auto" }}
      onPointerDown={(e) => {
        drawing.current = true;
        last.current = null;
        e.currentTarget.setPointerCapture(e.pointerId);
        scratch(e);
      }}
      onPointerMove={scratch}
      onPointerUp={() => (drawing.current = false)}
      aria-label={label}
      role="img"
    />
  );
}

/* ---------------------------------------------------------------- 2. tap: a door swings open */

function TapCover({ skin, label, open, onDone }) {
  return (
    <motion.button
      type="button"
      onClick={onDone}
      className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl"
      style={face(skin, { transformOrigin: "left center", pointerEvents: open ? "none" : "auto" })}
      animate={open ? { rotateY: -110, opacity: 0 } : { rotateY: 0, opacity: 1 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      aria-label={label}
    >
      <motion.span
        className="grid h-14 w-14 place-items-center rounded-full text-2xl"
        style={{ background: "rgba(255,255,255,.25)", boxShadow: "inset 0 0 0 2px rgba(255,255,255,.5), 0 6px 18px -4px #0006" }}
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ repeat: Infinity, duration: 1.8 }}
      >
        ✦
      </motion.span>
      <Label skin={skin}>{label}</Label>
    </motion.button>
  );
}

/* ---------------------------------------------------------------- 3. double doors */

function DoorsCover({ skin, label, open, onDone }) {
  return (
    <button type="button" onClick={onDone} className="absolute inset-0 flex" style={{ pointerEvents: open ? "none" : "auto" }} aria-label={label}>
      {[0, 1].map((i) => (
        <motion.span
          key={i}
          className="relative block h-full w-1/2"
          style={face(skin, { transformOrigin: i ? "right center" : "left center", borderRight: i ? "none" : "1px solid rgba(0,0,0,.25)", backgroundSize: skin.size.replace(/100% 100%$/, "200% 100%"), backgroundPosition: i ? "right" : "left" })}
          animate={open ? { rotateY: i ? 105 : -105, opacity: 0 } : { rotateY: 0, opacity: 1 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full" style={{ [i ? "left" : "right"]: 10, background: skin.ink, opacity: 0.7 }} />
        </motion.span>
      ))}
      {!open ? (
        <span className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
          <Label skin={skin}>{label}</Label>
        </span>
      ) : null}
    </button>
  );
}

/* ---------------------------------------------------------------- 4. slide */

function SlideCover({ skin, label, open, onDone }) {
  const ref = useRef(null);
  const controls = useAnimationControls();
  return (
    <div ref={ref} className="absolute inset-0" style={{ pointerEvents: open ? "none" : "auto" }}>
      <motion.div
        drag="x"
        dragConstraints={ref}
        dragElastic={0.6}
        animate={controls}
        onDragEnd={(_, info) => {
          const w = ref.current?.offsetWidth ?? 300;
          if (Math.abs(info.offset.x) > w * 0.35) {
            controls.start({ x: info.offset.x > 0 ? w * 1.1 : -w * 1.1, opacity: 0, transition: { duration: 0.5 } });
            onDone();
          } else controls.start({ x: 0 });
        }}
        className="absolute inset-0 flex cursor-grab touch-none flex-col items-center justify-center gap-3 rounded-2xl active:cursor-grabbing"
        style={face(skin)}
        aria-label={label}
        role="button"
      >
        <motion.span className="text-3xl" animate={{ x: [-10, 10, -10] }} transition={{ repeat: Infinity, duration: 1.6 }}>
          ⇆
        </motion.span>
        <Label skin={skin}>{label}</Label>
      </motion.div>
    </div>
  );
}

/* ---------------------------------------------------------------- 5. press & hold */

function HoldCover({ skin, label, open, onDone }) {
  const [held, setHeld] = useState(false);
  const timer = useRef(null);
  const start = () => {
    setHeld(true);
    timer.current = setTimeout(onDone, 1300);
  };
  const stop = () => {
    setHeld(false);
    clearTimeout(timer.current);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <motion.button
      type="button"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onDone()}
      className="absolute inset-0 flex touch-none select-none flex-col items-center justify-center gap-3 rounded-2xl"
      style={face(skin, { pointerEvents: open ? "none" : "auto" })}
      animate={open ? { opacity: 0, scale: 1.15 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
      aria-label={label}
    >
      <svg viewBox="0 0 60 60" className="h-16 w-16 -rotate-90">
        <circle cx="30" cy="30" r="26" fill="none" stroke={skin.ink} strokeOpacity="0.25" strokeWidth="4" />
        <motion.circle cx="30" cy="30" r="26" fill="none" stroke={skin.ink} strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: held || open ? 1 : 0 }} transition={{ duration: held ? 1.3 : 0.3, ease: "linear" }} />
      </svg>
      <Label skin={skin}>{label}</Label>
    </motion.button>
  );
}

/* ---------------------------------------------------------------- 6. shatter */

function ShatterCover({ skin, label, open, onDone }) {
  const cols = 6;
  const rows = 4;
  return (
    <button type="button" onClick={onDone} className="absolute inset-0" style={{ pointerEvents: open ? "none" : "auto" }} aria-label={label}>
      {Array.from({ length: cols * rows }).map((_, i) => {
        const x = i % cols;
        const y = Math.floor(i / cols);
        return (
          <motion.span
            key={i}
            className="absolute block"
            style={{
              left: `${(x * 100) / cols}%`,
              top: `${(y * 100) / rows}%`,
              width: `${100 / cols + 0.4}%`,
              height: `${100 / rows + 0.4}%`,
              backgroundImage: skin.bg,
              backgroundSize: skin.size.replace(/100% 100%$/, `${cols * 100}% ${rows * 100}%`),
              backgroundPosition: `${(x * 100) / (cols - 1)}% ${(y * 100) / (rows - 1)}%`,
            }}
            animate={open ? { y: 260 + ((i * 37) % 120), x: ((i * 53) % 80) - 40, rotate: ((i * 71) % 180) - 90, opacity: 0 } : { y: 0, x: 0, rotate: 0, opacity: 1 }}
            transition={{ duration: 1.1, delay: open ? ((i * 13) % 10) / 40 : 0, ease: "easeIn" }}
          />
        );
      })}
      {!open ? (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center" style={{ color: skin.ink }}>
          <Label skin={skin}>{label}</Label>
        </span>
      ) : null}
    </button>
  );
}

function Sparks({ p }) {
  return (
    <div className="pointer-events-none absolute inset-0">
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full"
            style={{ background: i % 2 ? p.primary : p.accent }}
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{ x: Math.cos(a) * 140, y: Math.sin(a) * 80, opacity: 0 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          />
        );
      })}
    </div>
  );
}
