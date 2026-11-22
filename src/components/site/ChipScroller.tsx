"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Horizontal row of chips without a visible scrollbar: gold arrow buttons and
 * soft fades appear on whichever side has more chips, the mouse wheel scrolls
 * sideways, and the active chip (data-active) is centred on load.
 * Works in both LTR and RTL (Urdu).
 */
export function ChipScroller({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const rtl = getComputedStyle(el).direction === "rtl";
    // In RTL browsers report scrollLeft from 0 (start, right edge) down to -max.
    const fromLeft = rtl ? max + el.scrollLeft : el.scrollLeft;
    setEdges({ left: fromLeft > 2, right: fromLeft < max - 2 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const active = el.querySelector<HTMLElement>("[data-active='true']");
    if (active) {
      const target = active.offsetLeft - (el.clientWidth - active.offsetWidth) / 2;
      el.scrollTo({ left: getComputedStyle(el).direction === "rtl" ? target - (el.scrollWidth - el.clientWidth) : target, behavior: "instant" as ScrollBehavior });
    }
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  // Vertical wheel scrolls the row sideways while it still can; otherwise the page scrolls as usual.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      const rtl = getComputedStyle(el).direction === "rtl";
      const fromLeft = rtl ? max + el.scrollLeft : el.scrollLeft;
      if ((e.deltaY < 0 && fromLeft <= 0) || (e.deltaY > 0 && fromLeft >= max)) return;
      e.preventDefault();
      el.scrollBy({ left: e.deltaY });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const go = (dir: -1 | 1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" });
  };

  return (
    <div className={`relative ${className}`}>
      <div ref={ref} onScroll={update} className="no-scrollbar flex gap-2 overflow-x-auto scroll-smooth px-1 py-1">
        {children}
      </div>

      {/* edge fades */}
      <div
        className={`pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-ink via-ink/70 to-transparent transition-opacity duration-300 ${edges.left ? "opacity-100" : "opacity-0"}`}
      />
      <div
        className={`pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-ink via-ink/70 to-transparent transition-opacity duration-300 ${edges.right ? "opacity-100" : "opacity-0"}`}
      />

      {/* arrows */}
      <Arrow side="left" show={edges.left} onClick={() => go(-1)} />
      <Arrow side="right" show={edges.right} onClick={() => go(1)} />
    </div>
  );
}

function Arrow({ side, show, onClick }: { side: "left" | "right"; show: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={side === "left" ? "Scroll left" : "Scroll right"}
      tabIndex={show ? 0 : -1}
      onClick={onClick}
      className={`absolute top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-gold/40 bg-ink-2/90 text-gold shadow-lg shadow-black/40 backdrop-blur transition duration-300 hover:scale-110 hover:border-gold hover:bg-gold hover:text-ink ${
        side === "left" ? "left-0" : "right-0"
      } ${show ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d={side === "left" ? "M15 5 L8 12 L15 19" : "M9 5 L16 12 L9 19"} />
      </svg>
    </button>
  );
}
