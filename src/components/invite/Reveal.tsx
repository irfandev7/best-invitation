"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LineIcon } from "./LineIcon";
import { word, type Lang, type T } from "@/lib/i18n";
import type { EventFunction, Palette } from "@/lib/types";
import { formatTime, hasUrdu, mapsUrl } from "@/lib/utils";

/*
 * The guest page's story after the cover opens:
 *   HeroReveal   – quote, host line, names written in, title wiped in
 *   DateReveal   – weekday / rolling day number in a drawn ring / month & year
 *   EventsScroller, DressCode, PhotoStory (pre-wedding shoot), LocationCard
 */

const SOFT = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ helpers */

function dateParts(date: string, lang: Lang) {
  const d = new Date(`${date}T00:00:00`);
  if (!date || isNaN(d.getTime())) return null;
  const loc = lang === "ur" ? "ur-PK" : "en-US";
  return {
    day: d.getDate(),
    weekday: d.toLocaleDateString(loc, { weekday: "long" }),
    month: d.toLocaleDateString(loc, { month: "long" }),
    monthShort: d.toLocaleDateString(loc, { month: "short" }),
    year: d.getFullYear(),
  };
}

/** Functions in the order they happen (undated ones keep their place at the end). */
export const byDate = (fns: EventFunction[]) =>
  [...fns].sort((a, b) => (a.date ? `${a.date}T${a.time || "00:00"}` : "9999").localeCompare(b.date ? `${b.date}T${b.time || "00:00"}` : "9999"));

export function gcalUrl(title: string, fn: EventFunction, details: string) {
  const start = `${fn.date.replace(/-/g, "")}T${(fn.time || "19:00").replace(":", "")}00`;
  const endDate = new Date(`${fn.date}T${fn.time || "19:00"}:00`);
  endDate.setHours(endDate.getHours() + 3);
  const pad = (n: number) => String(n).padStart(2, "0");
  const end = `${endDate.getFullYear()}${pad(endDate.getMonth() + 1)}${pad(endDate.getDate())}T${pad(endDate.getHours())}${pad(endDate.getMinutes())}00`;
  const q = new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${start}/${end}`, details, location: [fn.venue, fn.address].filter(Boolean).join(", ") });
  return `https://calendar.google.com/calendar/render?${q}`;
}

function Clock({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function Btn({ href, children, p }: { href: string; children: ReactNode; p: Palette }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition hover:-translate-y-0.5"
      style={{ background: `${p.primary}1f`, border: `1px solid ${p.primary}55`, color: p.text }}
    >
      {children}
    </a>
  );
}

/** Section heading with a small ornament that draws itself. */
export function Heading({ p, children, sub }: { p: Palette; children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-5 text-center">
      <motion.div
        initial={{ opacity: 0, letterSpacing: "0.15em" }}
        whileInView={{ opacity: 1, letterSpacing: "0.35em" }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: SOFT }}
        className="text-xs uppercase"
        style={{ color: p.primary }}
      >
        {children}
      </motion.div>
      <svg viewBox="0 0 120 12" className="mx-auto mt-2 w-28">
        <motion.path d="M4 6 H48 M72 6 H116" stroke={p.primary} strokeWidth="1" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.2 }} />
        <motion.path d="M60 1 L65 6 L60 11 L55 6 Z" fill={p.primary} initial={{ scale: 0, rotate: -90 }} whileInView={{ scale: 1, rotate: 0 }} viewport={{ once: true }} transition={{ delay: 0.6, type: "spring", stiffness: 200, damping: 12 }} style={{ transformOrigin: "60px 6px" }} />
      </svg>
      {sub ? <div className="mt-2 text-sm opacity-70">{sub}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ 1. hero */

/** Seconds until the hero has finished writing itself in (the date reveal starts then). */
export const heroDuration = (names: string) => 1.1 + Array.from(names).length * 0.045 + 0.9;

export function HeroReveal({ quote, hostLine, names, title, kicker, p }: { quote: string; hostLine: string; names: string; title: string; kicker: string; p: Palette }) {
  const letters = Array.from(names);
  const namesAt = 1.0;
  const titleAt = namesAt + letters.length * 0.045 + 0.35;
  const script = (s: string) => (hasUrdu(s) ? "font-[family-name:var(--font-urdu)]" : "font-[family-name:var(--font-script)]");

  return (
    <div className="mb-8 text-center">
      {quote ? (
        <motion.div
          dir="auto"
          initial={{ opacity: 0, scale: 0.85, filter: "blur(8px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ delay: 0.15, duration: 1, ease: SOFT }}
          className={`text-xl ${hasUrdu(quote) ? "font-[family-name:var(--font-urdu)] leading-loose" : "font-[family-name:var(--font-elegant)] italic"}`}
          style={{ color: p.primary }}
        >
          {quote}
        </motion.div>
      ) : null}
      <motion.div initial={{ opacity: 0, letterSpacing: "0.1em" }} animate={{ opacity: 0.85, letterSpacing: "0.4em" }} transition={{ delay: 0.45, duration: 1.2 }} className="mt-3 text-[11px] uppercase" style={{ color: p.primary }}>
        {kicker}
      </motion.div>
      {hostLine ? (
        <motion.p dir="auto" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 0.8, y: 0 }} transition={{ delay: 0.65, duration: 0.8 }} className="mx-auto mt-2 max-w-sm text-sm">
          {hostLine}
        </motion.p>
      ) : null}

      {names ? (
        <div dir="auto" className={`mt-3 text-5xl leading-tight sm:text-6xl ${script(names)}`} style={{ color: p.primary, textShadow: `0 0 28px ${p.primary}66` }}>
          {letters.map((ch, i) => (
            <motion.span
              key={i}
              className="inline-block"
              initial={{ opacity: 0, y: 24, rotate: -8, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, rotate: 0, filter: "blur(0px)" }}
              transition={{ delay: namesAt + i * 0.045, duration: 0.6, ease: SOFT }}
            >
              {ch === " " ? " " : ch}
            </motion.span>
          ))}
        </div>
      ) : null}

      {title ? (
        <div className="mt-3 flex items-center justify-center gap-3">
          <motion.span className="h-px w-10 origin-right" style={{ background: p.primary }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: titleAt + 0.3, duration: 0.7 }} />
          <motion.div
            dir="auto"
            initial={{ clipPath: "inset(0 50% 0 50%)", opacity: 0 }}
            animate={{ clipPath: "inset(0 0% 0 0%)", opacity: 1 }}
            transition={{ delay: titleAt, duration: 0.9, ease: SOFT }}
            className="font-display text-sm uppercase tracking-[0.3em] sm:text-base"
            style={{ color: p.text }}
          >
            {title}
          </motion.div>
          <motion.span className="h-px w-10 origin-left" style={{ background: p.primary }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: titleAt + 0.3, duration: 0.7 }} />
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ 2. date */

/** One digit that rolls up through 0–9 and lands on its value, like a slot machine. */
function RollingDigit({ digit, delay }: { digit: number; delay: number }) {
  return (
    <span className="relative inline-block h-[1em] w-[0.62em] overflow-hidden align-top leading-none">
      <motion.span className="absolute inset-x-0 top-0 flex flex-col" initial={{ y: "0%" }} animate={{ y: `-${(digit + 10) * 5}%` }} transition={{ delay, duration: 1.4, ease: [0.16, 1, 0.3, 1] }}>
        {Array.from({ length: 20 }).map((_, i) => (
          <span key={i} className="block h-[1em] text-center leading-none">
            {i % 10}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export function DateReveal({ date, time, p, lang, t, delay }: { date: string; time: string; p: Palette; lang: Lang; t: T; delay: number }) {
  const parts = dateParts(date, lang);
  if (!parts) return null;
  const digits = String(parts.day).padStart(2, "0").split("").map(Number);

  return (
    <motion.div className="relative mx-auto mb-10 max-w-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay, duration: 0.4 }}>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.7 }} className="mb-4 text-center text-[11px] uppercase tracking-[0.45em]" style={{ color: p.primary }}>
        {t("Save the date", "تاریخ یاد رکھیں")}
      </motion.div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3" dir="ltr">
        {/* weekday slides in from the left */}
        <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: delay + 0.5, duration: 0.9, ease: SOFT }} className="text-right">
          <div className="border-y py-2 font-display text-sm uppercase tracking-[0.25em] sm:text-base" style={{ borderColor: `${p.primary}66`, color: p.text }}>
            {parts.weekday}
          </div>
        </motion.div>

        {/* the day: a ring draws itself while the digits roll in */}
        <div className="relative grid h-28 w-28 place-items-center sm:h-32 sm:w-32">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
            <motion.circle cx="50" cy="50" r="46" fill="none" stroke={p.primary} strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: delay + 0.2, duration: 1.4, ease: "easeInOut" }} />
            <motion.circle cx="50" cy="50" r="41" fill="none" stroke={p.primary} strokeOpacity="0.4" strokeWidth="0.6" strokeDasharray="2 4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: delay + 0.5, duration: 1.4, ease: "easeInOut" }} />
          </svg>
          <motion.div className="absolute inset-3 rounded-full" style={{ background: `radial-gradient(circle, ${p.primary}33, transparent 70%)` }} initial={{ scale: 0 }} animate={{ scale: [0, 1.15, 1] }} transition={{ delay: delay + 1.3, duration: 0.8 }} />
          <div className="relative font-display text-6xl tabular-nums sm:text-7xl" style={{ color: p.primary, textShadow: `0 0 20px ${p.primary}88` }}>
            {digits.map((dg, i) => (
              <RollingDigit key={i} digit={dg} delay={delay + 0.3 + i * 0.15} />
            ))}
          </div>
        </div>

        {/* month & year slide in from the right */}
        <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: delay + 0.5, duration: 0.9, ease: SOFT }} className="text-left">
          <div className="border-y py-2 font-display text-sm uppercase tracking-[0.25em] sm:text-base" style={{ borderColor: `${p.primary}66`, color: p.text }}>
            {parts.month}
          </div>
          <div className="mt-1 text-xs tracking-[0.4em] opacity-70">{parts.year}</div>
        </motion.div>
      </div>
      {time ? (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: delay + 1.5, duration: 0.7 }} className="mt-4 flex items-center justify-center gap-2 text-sm tracking-widest" style={{ color: p.primary }}>
          <Clock /> <span dir="ltr">{formatTime(time)}</span>
        </motion.div>
      ) : null}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ 3. events */

export function EventsScroller({ fns: list, p, lang, t, names, details }: { fns: EventFunction[]; p: Palette; lang: Lang; t: T; names: string; details: string }) {
  const fns = useMemo(() => byDate(list), [list]);
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const many = fns.length > 1;

  useEffect(() => {
    const el = ref.current;
    if (!el || !many) return;
    const onScroll = () => {
      const cards = Array.from(el.children) as HTMLElement[];
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      cards.forEach((c, i) => {
        if (Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) < Math.abs(cards[best].offsetLeft + cards[best].offsetWidth / 2 - mid)) best = i;
      });
      setActive(best);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [many]);

  const go = (i: number) => {
    const el = ref.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={ref}
        className={`-mx-6 flex gap-4 px-6 pb-2 ${many ? "snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : "justify-center"}`}
        style={{ scrollPaddingInline: "1.5rem" }}
      >
        {fns.map((fn, i) => (
          <motion.div
            key={fn.id}
            className={`shrink-0 snap-center ${many ? "w-[84%] sm:w-[74%]" : "w-full"}`}
            initial={{ opacity: 0, y: 40, rotateY: many ? -20 : 0 }}
            whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ delay: Math.min(i, 3) * 0.12, duration: 0.8, ease: SOFT }}
            style={{ transformPerspective: 900 }}
          >
            <motion.div animate={{ scale: !many || active === i ? 1 : 0.94, opacity: !many || active === i ? 1 : 0.65 }} transition={{ duration: 0.4 }}>
              <EventCard fn={fn} index={many ? i + 1 : 0} p={p} lang={lang} t={t} calTitle={`${fn.name} — ${names}`} details={details} />
            </motion.div>
          </motion.div>
        ))}
      </div>
      {many ? (
        <div className="mt-4 flex items-center justify-center gap-3">
          <button onClick={() => go(Math.max(0, active - 1))} disabled={active === 0} className="grid h-8 w-8 place-items-center rounded-full disabled:opacity-30" style={{ border: `1px solid ${p.primary}66`, color: p.primary }} aria-label={t("Previous", "پچھلا")}>
            ‹
          </button>
          <div className="flex gap-1.5" dir="ltr">
            {fns.map((f, i) => (
              <button key={f.id} onClick={() => go(i)} aria-label={f.name} className="h-2 rounded-full transition-all duration-300" style={{ width: active === i ? 22 : 8, background: active === i ? p.primary : `${p.primary}55` }} />
            ))}
          </div>
          <button onClick={() => go(Math.min(fns.length - 1, active + 1))} disabled={active === fns.length - 1} className="grid h-8 w-8 place-items-center rounded-full disabled:opacity-30" style={{ border: `1px solid ${p.primary}66`, color: p.primary }} aria-label={t("Next", "اگلا")}>
            ›
          </button>
        </div>
      ) : null}
    </div>
  );
}

function EventCard({ fn, index, p, lang, t, calTitle, details }: { fn: EventFunction; index: number; p: Palette; lang: Lang; t: T; calTitle: string; details: string }) {
  const parts = dateParts(fn.date, lang);
  return (
    <div className="relative overflow-hidden rounded-2xl" style={{ background: `linear-gradient(160deg, ${p.bg2}, ${p.bg})`, border: `1px solid ${p.primary}55`, boxShadow: `0 24px 50px -24px #000c, inset 0 1px 0 ${p.primary}33` }}>
      {/* soft glow + corner ornament */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full" style={{ background: `radial-gradient(circle, ${p.primary}33, transparent 70%)` }} />
      <svg viewBox="0 0 40 40" className="pointer-events-none absolute left-2 top-2 h-8 w-8 opacity-60">
        <path d="M2 20 V2 H20 M6 14 V6 H14" fill="none" stroke={p.primary} strokeWidth="1" />
      </svg>

      <div className="relative p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            {index ? (
              <div className="text-[10px] uppercase tracking-[0.35em] opacity-60">
                {t("Function", "فنکشن")} {index}
              </div>
            ) : null}
            <div dir="auto" className={`truncate text-3xl ${hasUrdu(fn.name) ? "font-[family-name:var(--font-urdu)]" : "font-[family-name:var(--font-script)]"}`} style={{ color: p.primary }}>
              {word(lang, fn.name)}
            </div>
          </div>
          {parts ? (
            <div className="shrink-0 rounded-xl px-3 py-2 text-center" style={{ background: p.primary, color: p.bg }}>
              <div className="text-[10px] font-semibold uppercase tracking-widest">{parts.monthShort}</div>
              <div className="font-display text-2xl leading-none">{parts.day}</div>
            </div>
          ) : null}
        </div>

        <div className="my-4 h-px" style={{ background: `linear-gradient(90deg, ${p.primary}88, transparent)` }} />

        <div className="space-y-2.5 text-sm">
          {parts ? (
            <div className="flex items-center gap-2.5">
              <span style={{ color: p.primary }}><LineIcon name="calendar" className="h-4 w-4" /></span>
              <span>
                {parts.weekday}, {parts.day} {parts.month} {parts.year}
              </span>
            </div>
          ) : null}
          {fn.time ? (
            <div className="flex items-center gap-2.5">
              <span style={{ color: p.primary }}><Clock /></span>
              <span dir="ltr">{formatTime(fn.time)}</span>
            </div>
          ) : null}
          {fn.venue || fn.address ? (
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5" style={{ color: p.primary }}><LineIcon name="pin" className="h-4 w-4" /></span>
              <span>
                {fn.venue ? <span className="font-semibold">{fn.venue}</span> : null}
                {fn.address ? <span className="block opacity-70">{fn.address}</span> : null}
              </span>
            </div>
          ) : null}
          {fn.dressCode ? (
            <div className="flex items-center gap-2.5">
              <span style={{ color: p.primary }}><LineIcon name="hanger" className="h-4 w-4" /></span>
              <span className="rounded-full px-2.5 py-0.5 text-xs" style={{ background: `${p.primary}22`, color: p.primary }}>
                {fn.dressCode}
              </span>
            </div>
          ) : null}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Btn p={p} href={mapsUrl(fn)}>
            <LineIcon name="pin" className="h-3.5 w-3.5" /> {t("Directions", "راستہ")}
          </Btn>
          {fn.date ? (
            <Btn p={p} href={gcalUrl(calTitle, fn, details)}>
              <LineIcon name="calendar" className="h-3.5 w-3.5" /> {t("Add to calendar", "کیلنڈر میں شامل کریں")}
            </Btn>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 4. dress code */

const COLOURS: [RegExp, string[]][] = [
  [/\b(red|crimson|scarlet)\b|لال|سرخ/i, ["#c0392b"]],
  [/\b(maroon|burgundy|wine)\b|مہرون/i, ["#6b1424"]],
  [/\b(pink|rose|blush)\b|گلابی/i, ["#f4a6c1"]],
  [/\bpeach\b/i, ["#ffcba4"]],
  [/\borange\b|نارنجی/i, ["#f28c28"]],
  [/\b(yellow|haldi)\b|پیلا|زرد/i, ["#f6d32d"]],
  [/\bmustard\b/i, ["#d4a017"]],
  [/\b(gold|golden)\b|سنہری|سنہرا/i, ["#d4af37"]],
  [/\bsilver\b|چاندی/i, ["#c0c0c0"]],
  [/\b(green|mehndi)\b|سبز|ہرا/i, ["#2e7d32"]],
  [/\bemerald\b/i, ["#0b6e4f"]],
  [/\bmint\b/i, ["#98e2c6"]],
  [/\bolive\b/i, ["#708238"]],
  [/\bteal\b|فیروزی/i, ["#128283"]],
  [/\b(blue)\b|نیلا/i, ["#1e5aa8"]],
  [/\bnavy\b/i, ["#1f2f5c"]],
  [/\bsky\b/i, ["#87ceeb"]],
  [/\b(purple|violet|plum)\b|جامنی/i, ["#6a3d9a"]],
  [/\b(lilac|lavender)\b/i, ["#c8a2c8"]],
  [/\bwhite\b|سفید/i, ["#ffffff"]],
  [/\b(ivory|cream|off-?white)\b/i, ["#f5ecd7"]],
  [/\bbeige\b/i, ["#e8d9b5"]],
  [/\bblack\b|کالا|سیاہ/i, ["#111111"]],
  [/\b(grey|gray)\b/i, ["#8a8a8a"]],
  [/\bbrown\b|بھورا/i, ["#6f4e37"]],
  [/\bpastels?\b/i, ["#f8c8dc", "#c8e6c9", "#cfe0ff", "#fff3b0"]],
];

function swatches(text: string) {
  const out: string[] = [];
  for (const [re, cols] of COLOURS) if (re.test(text)) out.push(...cols);
  return out.slice(0, 5);
}

export function DressCode({ fns, p, lang, t }: { fns: EventFunction[]; p: Palette; lang: Lang; t: T }) {
  const list = byDate(fns).filter((f) => f.dressCode);
  if (!list.length) return null;
  return (
    <div>
      <Heading p={p} sub={t("A little guide so everyone shines together", "تاکہ سب ایک ساتھ خوبصورت لگیں")}>
        {t("Dress code", "ڈریس کوڈ")}
      </Heading>
      <div className={`grid gap-3 ${list.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {list.map((fn, i) => {
          const cols = swatches(fn.dressCode);
          return (
            <motion.div
              key={fn.id}
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.7, ease: SOFT }}
              className="relative overflow-hidden rounded-2xl p-4"
              style={{ background: `${p.bg}88`, border: `1px solid ${p.primary}44` }}
            >
              <div className="flex items-center gap-3">
                <motion.div
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full"
                  style={{ background: `${p.primary}22`, color: p.primary }}
                  initial={{ rotate: -30 }}
                  whileInView={{ rotate: [-30, 12, -6, 0] }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.1, duration: 1 }}
                >
                  <LineIcon name="hanger" className="h-6 w-6" />
                </motion.div>
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-[0.3em] opacity-60">{word(lang, fn.name)}</div>
                  <div dir="auto" className="font-display text-lg" style={{ color: p.primary }}>
                    {fn.dressCode}
                  </div>
                </div>
              </div>
              {cols.length ? (
                <div className="mt-3 flex gap-2">
                  {cols.map((c, k) => (
                    <motion.span
                      key={k}
                      className="h-7 w-7 rounded-full"
                      style={{ background: c, boxShadow: `0 0 0 2px ${p.bg}, 0 0 0 3px ${p.primary}88` }}
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.5 + i * 0.1 + k * 0.08, type: "spring", stiffness: 260, damping: 14 }}
                    />
                  ))}
                </div>
              ) : null}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 5. photo story (pre-wedding shoot) */

export function PhotoStory({ images, title, names, p, t }: { images: string[]; title: string; names: string; p: Palette; t: T }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [zoom, setZoom] = useState<number | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const n = images.length;

  useEffect(() => {
    if (paused || n < 2 || zoom !== null) return;
    const id = setTimeout(() => setI((v) => (v + 1) % n), 4200);
    return () => clearTimeout(id);
  }, [i, paused, n, zoom]);

  useEffect(() => {
    const thumb = strip.current?.children[i] as HTMLElement | undefined;
    if (thumb && strip.current) strip.current.scrollTo({ left: thumb.offsetLeft - strip.current.clientWidth / 2 + thumb.offsetWidth / 2, behavior: "smooth" });
  }, [i]);

  // Each slide drifts in a different direction (Ken Burns).
  const pan = useMemo(() => images.map((_, k) => ({ x: k % 2 ? "-3%" : "3%", y: k % 3 ? "2%" : "-2%" })), [images]);
  if (!n) return null;

  return (
    <div>
      <Heading p={p} sub={names}>
        {title}
      </Heading>
      <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        {/* gold frame corners */}
        {(["left-0 top-0 border-l border-t", "right-0 top-0 border-r border-t", "left-0 bottom-0 border-l border-b", "right-0 bottom-0 border-r border-b"] as const).map((c) => (
          <span key={c} className={`pointer-events-none absolute z-10 h-8 w-8 ${c}`} style={{ borderColor: p.primary, margin: -6 }} />
        ))}
        <button className="relative block aspect-[4/5] max-h-[72vh] w-full overflow-hidden rounded-xl" onClick={() => setZoom(i)} aria-label={t("Open photo", "تصویر کھولیں")}>
          <AnimatePresence initial={false}>
            <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1, ease: "easeInOut" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <motion.img src={images[i]} alt="" className="h-full w-full object-cover" initial={{ scale: 1.15, x: pan[i].x, y: pan[i].y }} animate={{ scale: 1.02, x: "0%", y: "0%" }} transition={{ duration: 5.5, ease: "linear" }} />
            </motion.div>
          </AnimatePresence>
          <div className="pointer-events-none absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 60%, ${p.bg}cc)` }} />
          {n > 1 ? (
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5" dir="ltr">
              {images.map((_, k) => (
                <span key={k} className="h-1 overflow-hidden rounded-full" style={{ width: k === i ? 28 : 10, background: `${p.primary}55`, transition: "width .3s" }}>
                  {k === i ? <motion.span key={`${i}-${paused}`} className="block h-full" style={{ background: p.primary }} initial={{ width: "0%" }} animate={{ width: paused ? "0%" : "100%" }} transition={{ duration: 4.2, ease: "linear" }} /> : null}
                </span>
              ))}
            </div>
          ) : null}
        </button>
        {n > 1 ? (
          <>
            <button onClick={() => setI((i - 1 + n) % n)} className="absolute left-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-xl backdrop-blur" style={{ background: `${p.bg}99`, color: p.primary }} aria-label={t("Previous", "پچھلا")}>
              ‹
            </button>
            <button onClick={() => setI((i + 1) % n)} className="absolute right-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-xl backdrop-blur" style={{ background: `${p.bg}99`, color: p.primary }} aria-label={t("Next", "اگلا")}>
              ›
            </button>
          </>
        ) : null}
      </div>
      {n > 1 ? (
        <div ref={strip} className="mt-2 flex gap-2 overflow-x-auto p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" dir="ltr">
          {images.map((src, k) => (
            <button key={k} onClick={() => setI(k)} className="h-16 w-14 shrink-0 overflow-hidden rounded-lg transition" style={{ outline: k === i ? `2px solid ${p.primary}` : "none", outlineOffset: 2, opacity: k === i ? 1 : 0.55 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      <AnimatePresence>
        {zoom !== null ? (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setZoom(null)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <motion.img key={zoom} src={images[zoom]} alt="" className="max-h-[85vh] max-w-full rounded-xl" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.4 }} />
            <button className="absolute right-5 top-5 text-3xl text-white" aria-label={t("Close", "بند کریں")}>
              ✕
            </button>
            {n > 1 ? (
              <>
                <button className="absolute left-3 top-1/2 -translate-y-1/2 text-4xl text-white" onClick={(e) => { e.stopPropagation(); setZoom((zoom - 1 + n) % n); }}>‹</button>
                <button className="absolute right-3 top-1/2 -translate-y-1/2 text-4xl text-white" onClick={(e) => { e.stopPropagation(); setZoom((zoom + 1) % n); }}>›</button>
              </>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ 6. location */

export function LocationCard({ fns, p, lang, t }: { fns: EventFunction[]; p: Palette; lang: Lang; t: T }) {
  // One entry per distinct place, listing the functions held there.
  const places = useMemo(() => {
    const map = new Map<string, { fn: EventFunction; names: string[] }>();
    for (const f of byDate(fns)) {
      if (!f.venue && !f.address) continue;
      const key = `${f.venue}|${f.address}`.toLowerCase();
      const hit = map.get(key);
      if (hit) hit.names.push(f.name);
      else map.set(key, { fn: f, names: [f.name] });
    }
    return Array.from(map.values());
  }, [fns]);
  const [sel, setSel] = useState(0);
  if (!places.length) return null;
  const { fn, names } = places[Math.min(sel, places.length - 1)];
  const query = [fn.venue, fn.address].filter(Boolean).join(", ");

  return (
    <div>
      <Heading p={p}>{t("Location", "مقام")}</Heading>
      {places.length > 1 ? (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          {places.map((pl, k) => (
            <button key={k} onClick={() => setSel(k)} className="rounded-full px-3 py-1.5 text-xs transition" style={sel === k ? { background: p.primary, color: p.bg, fontWeight: 600 } : { background: `${p.primary}18`, color: p.text, border: `1px solid ${p.primary}44` }}>
              {pl.names.map((n) => word(lang, n)).join(" · ")}
            </button>
          ))}
        </div>
      ) : null}
      <motion.div
        initial={{ opacity: 0, y: 30, rotateX: 12 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: SOFT }}
        style={{ transformPerspective: 1000, background: `linear-gradient(160deg, ${p.bg2}, ${p.bg})`, border: `1px solid ${p.primary}55`, boxShadow: `0 30px 60px -28px #000d` }}
        className="overflow-hidden rounded-2xl"
      >
        <div className="relative h-56 sm:h-64">
          <AnimatePresence mode="wait">
            <motion.iframe
              key={query}
              title={fn.venue || t("Map", "نقشہ")}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`}
              className="absolute inset-0 h-full w-full"
              style={{ border: 0, filter: "saturate(0.85) contrast(1.05)" }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            />
          </AnimatePresence>
          <div className="pointer-events-none absolute inset-0" style={{ boxShadow: `inset 0 0 0 1px ${p.primary}44, inset 0 -50px 40px -30px ${p.bg}` }} />
        </div>
        <div className="relative p-5">
          {/* the pin badge bobs on the seam between map and details */}
          <motion.div
            className="absolute -top-7 left-5 grid h-14 w-14 place-items-center rounded-full"
            style={{ background: p.primary, color: p.bg, boxShadow: `0 10px 24px -8px #000c, 0 0 0 4px ${p.bg}` }}
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
          >
            <LineIcon name="pin" className="h-7 w-7" />
            <motion.span className="absolute inset-0 rounded-full" style={{ border: `2px solid ${p.primary}` }} animate={{ scale: [1, 1.6], opacity: [0.7, 0] }} transition={{ repeat: Infinity, duration: 1.8 }} />
          </motion.div>
          <div className="ps-16">
            <div dir="auto" className="font-display text-xl" style={{ color: p.primary }}>
              {fn.venue || fn.address}
            </div>
            {fn.venue && fn.address ? (
              <div dir="auto" className="text-sm opacity-75">
                {fn.address}
              </div>
            ) : null}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {names.map((n) => (
              <span key={n} className="rounded-full px-2.5 py-0.5 text-[11px]" style={{ background: `${p.primary}22`, color: p.primary }}>
                {word(lang, n)}
              </span>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <a href={mapsUrl(fn)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition hover:brightness-110" style={{ background: p.primary, color: p.bg }}>
              <LineIcon name="pin" className="h-4 w-4" /> {t("Get directions", "راستہ دیکھیں")}
            </a>
            <button
              onClick={() => navigator.clipboard?.writeText(query)}
              className="flex items-center justify-center gap-2 rounded-xl py-3 text-sm transition active:scale-95"
              style={{ background: `${p.primary}1f`, border: `1px solid ${p.primary}55`, color: p.text }}
            >
              ⧉ {t("Copy address", "پتہ کاپی کریں")}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
