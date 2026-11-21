"use client";

import { useRef, type ReactNode } from "react";

/** Wraps children in an interactive 3D tilt with a moving glare. */
export function TiltCard({ children, max = 14, className = "" }: { children: ReactNode; max?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const glare = useRef<HTMLDivElement>(null);

  function onMove(e: React.PointerEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.transform = `rotateY(${(x - 0.5) * max * 2}deg) rotateX(${(0.5 - y) * max * 2}deg) translateZ(0)`;
    if (glare.current) {
      glare.current.style.opacity = "1";
      glare.current.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.35), transparent 55%)`;
    }
  }
  function onLeave() {
    if (ref.current) ref.current.style.transform = "rotateY(0deg) rotateX(0deg)";
    if (glare.current) glare.current.style.opacity = "0";
  }

  return (
    <div className={`perspective ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={ref} className="preserve-3d relative transition-transform duration-200 ease-out will-change-transform">
        {children}
        <div ref={glare} className="pointer-events-none absolute inset-0 z-30 opacity-0 mix-blend-soft-light transition-opacity duration-300" />
      </div>
    </div>
  );
}
