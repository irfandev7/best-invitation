"use client";

import { useEffect, useRef } from "react";

/**
 * Looping, silent background video for the home hero (made in code: scripts/hero-video).
 * The poster shows at once; visitors who prefer reduced motion keep just the poster.
 * `rtl` (Urdu) uses the version with the cards on the left, away from the right-aligned text.
 */
export function HeroVideo({ className = "", rtl = false }) {
  const name = rtl ? "hero-rtl" : "hero";
  const ref = useRef(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // React doesn't put `muted` in the server HTML, and browsers only autoplay muted video.
    v.muted = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().catch(() => undefined);
  }, []);

  return (
    <video
      ref={ref}
      className={className}
      poster={`/hero/${name}-poster.jpg`}
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
    >
      <source src={`/hero/${name}.webm`} type="video/webm" />
      <source src={`/hero/${name}.mp4`} type="video/mp4" />
    </video>
  );
}
