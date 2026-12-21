"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { INTRO_EVENT, INTRO_KEY } from "@/lib/hero";

const MIN_TIME = 1500; // the count from 000 to 100
const FONT_WAIT = 3200; // longest we wait for the fonts
const LIFT_TIME = 1300; // the curtain's own transition (see .intro in globals.css)
const LATE = 6000; // the page took this long to load: the curtain is about to fade by itself

/**
 * The opening curtain of the home page: the site's name rises letter by letter, a counter runs
 * to 100, then the curtain lifts. Shown once per visit (sessionStorage): when it has already
 * played, the script from introSkipScript() (lib/hero.js) hides it before the page paints.
 */
export function IntroLoader({ name }) {
  const { t } = useLang();
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);
  const num = useRef(null);
  const bar = useRef(null);

  useEffect(() => {
    const announce = () => window.dispatchEvent(new Event(INTRO_EVENT));
    let seen = false;
    try {
      seen = !!sessionStorage.getItem(INTRO_KEY);
    } catch {}
    // On a very slow load the curtain has already faded by itself (see .intro in globals.css): don't replay it.
    const late = performance.now() > LATE;
    if (seen || late || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (late) {
        try {
          sessionStorage.setItem(INTRO_KEY, "1");
        } catch {}
      }
      setGone(true);
      announce();
      return;
    }

    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    let fontsReady = !document.fonts;
    document.fonts?.ready.then(() => (fontsReady = true));
    const t0 = performance.now();
    let frame = 0;
    let lift = 0;
    let remove = 0;
    let nudge = 0;

    const finish = () => {
      root.style.overflow = overflow;
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {}
      setDone(true);
      announce();
      remove = setTimeout(() => setGone(true), LIFT_TIME + 100);
      // If the hero's own script is slow to load it never hears the event: show its first slide anyway.
      nudge = setTimeout(() => {
        const hero = document.querySelector(".eh");
        if (hero && !hero.classList.contains("is-ready")) hero.setAttribute("data-seen", "");
      }, 700);
    };
    const step = (now) => {
      const elapsed = now - t0;
      let p = Math.min(1, elapsed / MIN_TIME);
      if (!fontsReady && elapsed < FONT_WAIT) p = Math.min(p, 0.92);
      const eased = 1 - Math.pow(1 - p, 3);
      if (num.current) num.current.textContent = String(Math.round(eased * 100)).padStart(3, "0");
      if (bar.current) bar.current.style.transform = `scaleX(${eased.toFixed(3)})`;
      if (p >= 1) lift = setTimeout(finish, 200);
      else frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(lift);
      clearTimeout(remove);
      clearTimeout(nudge);
      root.style.overflow = overflow;
    };
  }, []);

  if (gone) return null;

  return (
    <div id="bi-intro" className={`intro${done ? " is-done" : ""}`} aria-hidden="true" suppressHydrationWarning>
      <p className="intro-word">
        {[...name.toUpperCase()].map((c, k) => (
          <span key={k} style={{ "--k": k }}>
            {c}
          </span>
        ))}
      </p>
      <p className="intro-sub">{t("Digital invitations", "ڈیجیٹل دعوت نامے")}</p>
      <div className="intro-foot">
        <span>{t("Wedding · Nikah · Mehndi", "شادی · نکاح · مہندی")}</span>
        <span ref={num} className="intro-num">
          000
        </span>
      </div>
      <i ref={bar} className="intro-bar" />
    </div>
  );
}
