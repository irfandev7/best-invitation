"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CARD_H, CARD_W, htmlCardData } from "@/lib/htmlTemplate";

/**
 * A card drawn by an uploaded HTML / CSS / JS template. The page runs in its own sandbox
 * (no access to the site), at CARD_W × CARD_H, scaled to whatever size the card is shown at.
 * The invitation's details are sent in and the template fills them in, live as they change.
 */
export function HtmlCard({ template, data, watermark = false, className = "", style }) {
  const wrap = useRef(null);
  const frame = useRef(null);
  const [scale, setScale] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const payload = useMemo(() => htmlCardData(data), [data]);
  const p = template.palette ?? {};

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / CARD_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const send = useCallback(() => {
    // The frame has no origin of its own (sandboxed), so "*" is the only target that reaches it.
    frame.current?.contentWindow?.postMessage({ type: "dastak:data", data: payload }, "*");
  }, [payload]);

  useEffect(() => {
    send();
    const onMessage = (e) => {
      if (e.source === frame.current?.contentWindow && e.data?.type === "dastak:ready") send();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [send]);

  return (
    <div
      ref={wrap}
      dir="ltr"
      className={`invite-card relative overflow-hidden select-none ${className}`}
      style={{ aspectRatio: "5 / 7", containerType: "inline-size", background: p.bg ?? "#1a0f0a", color: p.text, ...style }}
    >
      <iframe
        ref={frame}
        src={`/api/print/media/${template.html.id}?card=1`}
        title={template.name || "Invitation card"}
        loading="lazy"
        tabIndex={-1}
        aria-hidden="true"
        onLoad={() => {
          setLoaded(true);
          send();
        }}
        className="pointer-events-none absolute left-0 top-0 border-0"
        style={{ width: CARD_W, height: CARD_H, transform: `scale(${scale})`, transformOrigin: "0 0", visibility: scale ? "visible" : "hidden" }}
      />
      {loaded ? null : (
        // Soft shimmer in the card's colours while the design loads.
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 animate-pulse"
          style={{ background: `radial-gradient(90% 60% at 50% 30%, ${p.bg2 ?? p.bg ?? "#3b2314"}, transparent 70%), linear-gradient(transparent 0 46%, ${p.primary ?? "#d4af37"}22 46% 47%, transparent 47%)` }}
        />
      )}
      {watermark ? (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden">
          <div style={{ transform: "rotate(-30deg)", fontSize: "6cqw", fontWeight: 800, letterSpacing: "0.2em", color: p.text, opacity: 0.16, whiteSpace: "nowrap" }}>
            BEST INVITATION • PREVIEW • BEST INVITATION
          </div>
        </div>
      ) : null}
    </div>
  );
}
