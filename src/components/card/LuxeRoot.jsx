"use client";

import { useEffect, useRef } from "react";

/**
 * "3D Luxe" cards: sets --lx / --ly (-1..1) on the card from the pointer, or from the phone's
 * tilt, so the card's layers (artwork, sparkles, text) can each move by a different amount.
 */
export function LuxeRoot({ children }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const card = el.parentElement ?? el;
    const set = (x, y) => {
      el.style.setProperty("--lx", String(Math.max(-1, Math.min(1, x)).toFixed(3)));
      el.style.setProperty("--ly", String(Math.max(-1, Math.min(1, y)).toFixed(3)));
    };
    const onMove = (e) => {
      const r = card.getBoundingClientRect();
      if (!r.width) return;
      set(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
    };
    const onLeave = () => set(0, 0);
    const onTilt = (e) => {
      if (e.gamma == null || e.beta == null) return;
      set(e.gamma / 25, (e.beta - 40) / 25);
    };
    // iOS asks for permission to read the tilt; the first tap on the card is that moment.
    const onTap = () => {
      const D = window.DeviceOrientationEvent;
      if (D && typeof D.requestPermission === "function") D.requestPermission().catch(() => {});
    };
    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerleave", onLeave);
    card.addEventListener("pointerdown", onTap, { once: true });
    window.addEventListener("deviceorientation", onTilt);
    return () => {
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", onLeave);
      card.removeEventListener("pointerdown", onTap);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, []);

  return (
    <div ref={ref} className="absolute inset-0" style={{ "--lx": 0, "--ly": 0 }}>
      {children}
    </div>
  );
}

/** One layer of a 3D Luxe card; `depth` is how far it moves (in % of the card width). */
export function LuxeLayer({ depth, className = "", children }) {
  return (
    <div
      className={`absolute inset-0 transition-transform duration-300 ease-out ${className}`}
      style={{ transform: `translate3d(calc(var(--lx) * ${depth}cqw), calc(var(--ly) * ${depth}cqw), 0)` }}
    >
      {children}
    </div>
  );
}
