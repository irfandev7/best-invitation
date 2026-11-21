import "server-only";
import { promises as fs } from "fs";
import path from "path";

/**
 * Visitor analytics: which visitor opened which page and how long they actively stayed.
 * Kept in its own file (data/analytics.json), held in memory and flushed every few
 * seconds, because heartbeats arrive far more often than normal data changes.
 */

export interface Visitor {
  id: string;
  firstSeen: string;
  lastSeen: string;
  device: "Mobile" | "Tablet" | "Desktop";
  browser: string;
  os: string;
  /** Where they first came from (referrer host or utm_source). */
  source: string;
  landing: string;
  /** Filled once the visitor creates/edits an invitation. */
  name: string;
  phone: string;
  slugs: string[];
  views: number;
  activeMs: number;
  sessions: number;
}

export interface PageView {
  id: string;
  vid: string;
  sid: string;
  path: string;
  title: string;
  at: string;
  lastPing: string;
  activeMs: number;
}

interface Store {
  visitors: Record<string, Visitor>;
  views: PageView[];
}

const FILE = path.join(process.cwd(), "data", "analytics.json");
const MAX_VIEWS = 100_000;
const KEEP_DAYS = 120;
/** A single heartbeat may add at most this much active time (guards against bad clients). */
const MAX_DELTA_MS = 35_000;
/** Total active time a single page view can reach. */
const MAX_VIEW_MS = 6 * 60 * 60 * 1000;

const g = globalThis as unknown as { __biAnalytics?: Promise<Store>; __biAnalyticsTimer?: ReturnType<typeof setTimeout> | null };

function load(): Promise<Store> {
  if (!g.__biAnalytics) {
    g.__biAnalytics = (async () => {
      try {
        return JSON.parse(await fs.readFile(FILE, "utf8")) as Store;
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "ENOENT") console.error("analytics.json unreadable, starting fresh", e);
        return { visitors: {}, views: [] };
      }
    })();
  }
  return g.__biAnalytics;
}

function prune(s: Store) {
  const cutoff = Date.now() - KEEP_DAYS * 86400_000;
  if (s.views.length > MAX_VIEWS || (s.views[0] && Date.parse(s.views[0].at) < cutoff)) {
    s.views = s.views.filter((v) => Date.parse(v.at) >= cutoff).slice(-MAX_VIEWS);
    const alive = new Set(s.views.map((v) => v.vid));
    for (const [id, v] of Object.entries(s.visitors)) if (!alive.has(id) && !v.name) delete s.visitors[id];
  }
}

function scheduleFlush() {
  if (g.__biAnalyticsTimer) return;
  g.__biAnalyticsTimer = setTimeout(async () => {
    g.__biAnalyticsTimer = null;
    const s = await load();
    prune(s);
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    const tmp = `${FILE}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(s), "utf8");
    await fs.rename(tmp, FILE);
  }, 4000);
}

function parseUA(ua: string): Pick<Visitor, "device" | "browser" | "os"> {
  const device = /iPad|Tablet/i.test(ua) ? "Tablet" : /Mobi|Android|iPhone/i.test(ua) ? "Mobile" : "Desktop";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\/|Opera/.test(ua)
      ? "Opera"
      : /SamsungBrowser/.test(ua)
        ? "Samsung Internet"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Firefox\//.test(ua)
            ? "Firefox"
            : /Safari\//.test(ua)
              ? "Safari"
              : "Other";
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad|iOS/.test(ua) ? "iOS" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "Other";
  return { device, browser, os };
}

const clip = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");
const validId = (v: unknown): v is string => typeof v === "string" && /^[A-Za-z0-9_-]{8,40}$/.test(v);

export async function recordView(input: { vid: unknown; sid: unknown; pvid: unknown; path: unknown; title: unknown; source: unknown; ua: string }) {
  const { vid, sid, pvid } = input;
  if (!validId(vid) || !validId(sid) || !validId(pvid)) return;
  const s = await load();
  const now = new Date().toISOString();
  const pagePath = clip(input.path, 300) || "/";
  let v = s.visitors[vid];
  if (!v) {
    v = s.visitors[vid] = {
      id: vid,
      firstSeen: now,
      lastSeen: now,
      ...parseUA(input.ua),
      source: clip(input.source, 120) || "Direct",
      landing: pagePath,
      name: "",
      phone: "",
      slugs: [],
      views: 0,
      activeMs: 0,
      sessions: 0,
    };
  }
  const recent = s.views.slice(-3000);
  if (recent.some((x) => x.id === pvid)) return;
  if (!recent.some((x) => x.vid === vid && x.sid === sid)) v.sessions += 1;
  v.lastSeen = now;
  v.views += 1;
  s.views.push({ id: pvid, vid, sid, path: pagePath, title: clip(input.title, 160), at: now, lastPing: now, activeMs: 0 });
  scheduleFlush();
}

export async function recordTime(input: { vid: unknown; pvid: unknown; ms: unknown; title?: unknown }) {
  if (!validId(input.vid) || !validId(input.pvid)) return;
  const ms = Math.max(0, Math.min(MAX_DELTA_MS, Math.round(Number(input.ms) || 0)));
  const s = await load();
  // Recent views are at the end — search backwards.
  for (let i = s.views.length - 1; i >= Math.max(0, s.views.length - 5000); i--) {
    const pv = s.views[i];
    if (pv.id !== input.pvid) continue;
    if (pv.vid !== input.vid) return;
    const add = Math.min(ms, MAX_VIEW_MS - pv.activeMs);
    pv.activeMs += add;
    pv.lastPing = new Date().toISOString();
    if (typeof input.title === "string" && input.title && !pv.title) pv.title = clip(input.title, 160);
    const v = s.visitors[pv.vid];
    if (v) {
      v.activeMs += add;
      v.lastSeen = pv.lastPing;
    }
    scheduleFlush();
    return;
  }
}

/** Attach a real customer (name, phone, invitation) to an anonymous visitor. */
export async function identifyVisitor(vid: unknown, info: { name?: string; phone?: string; slug?: string }) {
  if (!validId(vid)) return;
  const s = await load();
  const v = s.visitors[vid];
  if (!v) return;
  if (info.name) v.name = info.name.slice(0, 80);
  if (info.phone) v.phone = info.phone.slice(0, 30);
  if (info.slug && !v.slugs.includes(info.slug)) v.slugs.push(info.slug);
  scheduleFlush();
}

export async function getAnalytics() {
  return load();
}

/** Visitors seen in the last 60 seconds. */
export const LIVE_MS = 60_000;

/** Removes a visitor and all their page views (e.g. on request). */
export async function deleteVisitor(vid: string) {
  const s = await load();
  delete s.visitors[vid];
  s.views = s.views.filter((v) => v.vid !== vid);
  scheduleFlush();
}
