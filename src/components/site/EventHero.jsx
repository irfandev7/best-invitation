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
 * The home page hero: the season calendar on top, the heading and buttons on one side and, on the
 * other, a card for each event in turn, each on that event's colour. It moves on by itself; the
 * arrows, the small cards and a swipe jump to another event.
 *
 * `slides`  from heroSlides() in lib/hero.js: [{ category, template, count, bg }]
 * `hero`    the words and buttons from Admin > Hero & seasons, already in the visitor's language:
 *           { kicker, title, text, cta1: { label, href }, cta2, facts: [text] }
 * `seasons` what is on now and what comes next, soonest first: [{ id, name, when, href, now }]
 */
export function EventHero({ slides, hero, seasons = [] }) {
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
      <div className="eh-wrap">
        {seasons.length ? (
          <div className="eh-seasons">
            <span className="eh-seasons__label">{t("Event calendar", "تقریبات کا کیلنڈر")}</span>
            <ul>
              {seasons.map((s) => {
                const inner = (
                  <>
                    {s.name} <span>{s.when}</span>
                  </>
                );
                const cls = `eh-season${s.now ? " is-now" : ""}`;
                return (
                  <li key={s.id}>
                    {s.href ? (
                      <Link href={s.href} className={cls} title={s.note || undefined}>
                        {inner}
                      </Link>
                    ) : (
                      <span className={cls}>{inner}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        <div className="eh-main">
          <div className="eh-info">
            {hero.kicker ? <p className="eh-kick">{hero.kicker}</p> : null}
            <h1 className="eh-title font-display">{hero.title}</h1>
            {hero.text ? <p className="eh-text">{hero.text}</p> : null}
            <div className="eh-actions">
              <Link href={hero.cta1.href} className="eh-pill">
                {hero.cta1.label} <Arrow />
              </Link>
              {hero.cta2 ? (
                <Link href={hero.cta2.href} className="eh-ghost">
                  {hero.cta2.label}
                </Link>
              ) : null}
            </div>
            {hero.facts.length ? (
              <ul className="eh-facts">
                {hero.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            ) : null}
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
        </div>

        <div className="eh-foot">
          <div className="eh-copies" aria-live="polite">
            {slides.map((s, i) => {
              const on = i === cur;
              return (
                <div key={s.category.id} className={`eh-copy${state(i)}`} aria-hidden={!on}>
                  <h2 className="eh-name font-display">{nameOf(s)}</h2>
                  <Link href={`/categories/${s.category.slug}`} className="eh-meta" tabIndex={on ? 0 : -1}>
                    {t(`See ${s.count} designs`, `${s.count} ڈیزائن دیکھیں`)}
                  </Link>
                </div>
              );
            })}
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
        </div>
      </div>

      {ready && auto && n > 1 ? <i key={tick} className={`eh-bar${paused ? " is-paused" : ""}`} /> : null}
    </section>
  );
}
