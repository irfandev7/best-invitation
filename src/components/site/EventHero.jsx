"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { InvitationCard } from "@/components/card/InvitationCard";
import { useLang } from "@/components/i18n/LangProvider";
import { INTRO_EVENT, INTRO_KEY } from "@/lib/hero";
import { defaultData } from "@/lib/utils";

const EVERY = 3500; // how long each event stays

const pad2 = (n) => String(n).padStart(2, "0");

const Arrow = ({ back = false }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={back ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
  </svg>
);

/**
 * The home page hero: a full-screen stage that walks through the events. Each slide takes the
 * event's colour, shows its name in giant letters and one of its invitation cards in front.
 * It moves on by itself; the arrows, the small cards and a swipe jump to another event.
 *
 * `slides` come from heroSlides() in lib/hero.js: [{ category, template, count, bg }].
 */
export function EventHero({ slides, total }) {
  const { lang, t } = useLang();
  const n = slides.length;
  const [cur, setCur] = useState(0);
  const [prev, setPrev] = useState(-1);
  const [dir, setDir] = useState(1);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [auto, setAuto] = useState(true);
  const [tick, setTick] = useState(0); // restarts the timer and the progress bar
  const curRef = useRef(0);
  const touchX = useRef(null);

  // Sample details are made once per event (the date is "a month from today").
  const samples = useMemo(() => slides.map((s) => defaultData(s.category)), [slides]);

  const go = useCallback(
    (to, direction) => {
      const next = ((to % n) + n) % n;
      const from = curRef.current;
      if (next !== from) {
        curRef.current = next;
        setPrev(from);
        setDir(direction ?? (next > from ? 1 : -1));
        setCur(next);
      }
      setTick((x) => x + 1);
    },
    [n],
  );

  // Wait for the opening curtain (when it plays) so the first slide's entrance is seen.
  useEffect(() => {
    setAuto(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    let seen = false;
    try {
      seen = !!sessionStorage.getItem(INTRO_KEY);
    } catch {}
    if (seen) {
      setReady(true);
      return;
    }
    const start = () => setReady(true);
    window.addEventListener(INTRO_EVENT, start, { once: true });
    const fallback = setTimeout(start, 5000);
    return () => {
      window.removeEventListener(INTRO_EVENT, start);
      clearTimeout(fallback);
    };
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      setPaused(document.hidden);
      if (!document.hidden) setTick((x) => x + 1);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (!ready || paused || !auto || n < 2) return;
    const id = setTimeout(() => go(curRef.current + 1, 1), EVERY);
    return () => clearTimeout(id);
  }, [ready, paused, auto, tick, n, go]);

  if (!n) return null;

  const state = (i) => (!ready ? "" : i === cur ? " is-on" : i === prev ? " is-out" : "");
  const nameOf = (s) => (lang === "ur" && s.category.nameUr ? s.category.nameUr : s.category.name);

  // The event's name as it is written in giant letters.
  const wordOf = (s) => {
    const urdu = lang === "ur" && !!s.category.nameUr;
    // Only the first name of a double event ("Mehndi & Mayun") is written large.
    const word = nameOf(s).replace(urdu ? /\s+اور\s.*$/ : /\s*&.*$/, "");
    // Urdu letters join, so an Urdu name moves as one piece instead of letter by letter.
    return { urdu, n: Math.max(word.length, 4), parts: urdu ? [word] : [...word] };
  };
  const letters = (parts) =>
    parts.map((c, k) => (
      <span key={k} style={{ "--k": k }}>
        {c === " " ? "\u00a0" : c}
      </span>
    ));

  return (
    <section
      className={`eh${ready ? " is-ready" : ""}`}
      data-dir={dir}
      style={{ "--eh-bg": slides[cur].bg, "--eh-every": `${EVERY}ms` }}
      suppressHydrationWarning
      aria-roledescription="carousel"
      aria-label={t("Invitation cards for every event", "ہر تقریب کے دعوت نامے")}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      }}
    >
      <div className="eh-words" aria-hidden="true">
        {slides.map((s, i) => {
          const w = wordOf(s);
          return (
            <p key={s.category.id} lang={w.urdu ? "ur" : "en"} className={`eh-word${state(i)}`} style={{ "--n": w.n }}>
              {letters(w.parts)}
            </p>
          );
        })}
      </div>

      <div className="eh-cards native-colors" aria-hidden="true">
        {slides.map((s, i) => (
          <div key={s.category.id} className={`eh-card${state(i)}`}>
            <div className="eh-card__paper">
              <InvitationCard template={s.template} data={samples[i]} />
            </div>
          </div>
        ))}
      </div>

      {/* The letters the card covers, drawn again on the card as an outline in the card's own colour.
          Each "lens" sits exactly over the card and shows only what falls inside it. */}
      <div aria-hidden="true">
        {slides.map((s, i) => {
          const w = wordOf(s);
          // Joined Urdu letters overlap, so an outline of them shows the joins: Urdu keeps the solid word only.
          if (w.urdu) return null;
          return (
            <div key={s.category.id} className={`eh-lens${ready && i === cur ? " is-on" : ""}`} style={{ "--eh-stroke": s.template.palette.primary }}>
              <div className="eh-lens__in">
                <div className="eh-words">
                  <p className="eh-word is-on" style={{ "--n": w.n }}>
                    {letters(w.parts)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="eh-info">
        <h1 className="eh-h1">{t("Digital invitation cards for every celebration", "ہر خوشی کے لیے ڈیجیٹل دعوت نامے")}</h1>
        <div className="eh-copies" aria-live="polite">
          {slides.map((s, i) => {
            const on = i === cur;
            return (
              <div key={s.category.id} className={`eh-copy${state(i)}`} aria-hidden={!on}>
                <h2 className="eh-name">{nameOf(s)}</h2>
                <p className="eh-kicker">{t(`${s.count} designs · ${s.template.name}`, `${s.count} ڈیزائن · ${s.template.name}`)}</p>
                <Link href={`/categories/${s.category.slug}`} className="eh-pill" tabIndex={on ? 0 : -1}>
                  {t("Create your invitation", "اپنا دعوت نامہ بنائیں")} <Arrow />
                </Link>
              </div>
            );
          })}
        </div>
        <div className="eh-links">
          <Link href="/templates">{t(`Browse all ${total} designs`, `تمام ${total} ڈیزائن دیکھیں`)}</Link>
          <Link href="/design">{t("Design your own card", "اپنا کارڈ خود ڈیزائن کریں")}</Link>
        </div>
      </div>

      <div className="eh-nav">
        <button type="button" className="eh-round" onClick={() => go(cur - 1, -1)} aria-label={t("Previous event", "پچھلی تقریب")}>
          <Arrow back />
        </button>
        <div className="eh-thumbs native-colors">
          {slides.map((s, i) => (
            <button
              key={s.category.id}
              type="button"
              className={`eh-thumb${i === cur ? " is-on" : ""}`}
              style={{ background: `linear-gradient(160deg, ${s.template.palette.bg}, ${s.template.palette.bg2})`, "--eh-line": s.template.palette.primary }}
              onClick={() => go(i)}
              aria-label={nameOf(s)}
              aria-current={i === cur}
            >
              {/* The real card, drawn at 4x and scaled down so its details stay sharp. */}
              <span className="eh-thumb__card" aria-hidden="true">
                <InvitationCard template={s.template} data={samples[i]} />
              </span>
            </button>
          ))}
        </div>
        <button type="button" className="eh-round" onClick={() => go(cur + 1, 1)} aria-label={t("Next event", "اگلی تقریب")}>
          <Arrow />
        </button>
        <p className="eh-count">
          <b>{pad2(cur + 1)}</b> / {pad2(n)}
        </p>
      </div>

      {ready && auto && n > 1 ? <i key={tick} className={`eh-bar${paused ? " is-paused" : ""}`} /> : null}
    </section>
  );
}
