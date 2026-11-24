"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Shows a long list `step` items at a time. With `auto`, attach `sentinel` to an element after the
 * list: when it comes near the screen, the next items appear; otherwise only `showMore()` adds them.
 * Changing `resetKey` (e.g. a filter) starts over.
 */
export function useShowMore(items, step = 12, resetKey = "", auto = true) {
  const [shown, setShown] = useState(step);
  const sentinel = useRef(null);
  const more = shown < items.length;

  useEffect(() => setShown(step), [resetKey, step]);

  useEffect(() => {
    const el = sentinel.current;
    if (!auto || !el || !more) return;
    // Starts loading well before the end is visible, so scrolling never hits an empty space.
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setShown((n) => n + step), { rootMargin: "1200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [auto, more, shown, step]);

  return { visible: items.slice(0, shown), shown: Math.min(shown, items.length), more, left: items.length - shown, showMore: () => setShown((n) => n + step), sentinel };
}
