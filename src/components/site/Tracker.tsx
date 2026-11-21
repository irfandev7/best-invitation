"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Records which pages a visitor opens and how long they actively stay
 * (time only counts while the tab is visible).
 */
const rand = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 16);

export function getVisitorId() {
  try {
    let id = localStorage.getItem("bi_vid");
    if (!id) {
      id = rand();
      localStorage.setItem("bi_vid", id);
    }
    return id;
  } catch {
    return "";
  }
}

function getSessionId() {
  try {
    let id = sessionStorage.getItem("bi_sid");
    if (!id) {
      id = rand();
      sessionStorage.setItem("bi_sid", id);
    }
    return id;
  } catch {
    return rand();
  }
}

function send(payload: object, beacon = false) {
  const body = JSON.stringify(payload);
  if (beacon && navigator.sendBeacon) {
    navigator.sendBeacon("/api/track", new Blob([body], { type: "text/plain" }));
  } else {
    fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {});
  }
}

function source() {
  const utm = new URLSearchParams(location.search).get("utm_source");
  if (utm) return utm;
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    if (ref && ref.host !== location.host) return ref.host.replace(/^www\./, "");
  } catch {}
  return "Direct";
}

export function Tracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (navigator.webdriver) return; // skip automated browsers
    const vid = getVisitorId();
    if (!vid) return;
    const sid = getSessionId();
    const pvid = rand();
    const path = pathname + location.search.replace(/([?&])token=[^&]+/, "$1token=•••");

    // Wait a moment so document.title reflects the new page after client-side navigation.
    let started = false;
    const startTimer = setTimeout(() => {
      started = true;
      send({ type: "view", vid, sid, pvid, path, title: document.title, source: source() });
    }, 600);

    let activeSince = document.visibilityState === "visible" ? Date.now() : 0;
    let pending = 0;
    const collect = () => {
      if (activeSince) {
        pending += Date.now() - activeSince;
        activeSince = document.visibilityState === "visible" ? Date.now() : 0;
      }
    };
    const flush = (beacon = false) => {
      collect();
      if (!started || pending < 500) return;
      // Server caps each heartbeat, so send in safe chunks.
      while (pending > 0) {
        const ms = Math.min(pending, 30_000);
        send({ type: "time", vid, pvid, ms, title: document.title }, beacon);
        pending -= ms;
      }
    };

    const beat = setInterval(() => flush(), 15_000);
    const onVis = () => {
      if (document.visibilityState === "hidden") flush(true);
      else activeSince = Date.now();
    };
    const onHide = () => flush(true);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", onHide);

    return () => {
      clearTimeout(startTimer);
      clearInterval(beat);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", onHide);
      flush(true); // route change inside the app
    };
  }, [pathname]);

  return null;
}
