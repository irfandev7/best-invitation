import "server-only";
import { ready } from "./dbSetup";
import { T } from "./schema";
import { query, selectRows } from "./sql";

const KEEP_DAYS = 120;
/** At most this many page views are loaded for the admin visitor reports. */
const MAX_VIEWS = 100_000;
/** A single heartbeat may add at most this much active time (guards against bad clients). */
const MAX_DELTA_MS = 35_000;
/** Total active time a single page view can reach. */
const MAX_VIEW_MS = 6 * 60 * 60 * 1000;

const g = globalThis;

const run = async (sql, params) => (await ready(), query(sql, params));

/** Drops page views older than KEEP_DAYS (and anonymous visitors left without any). At most once an hour. */
async function prune() {
  if (g.__biPruned && Date.now() - g.__biPruned < 3600_000) return;
  g.__biPruned = Date.now();
  const cutoff = new Date(Date.now() - KEEP_DAYS * 86400_000);
  await run("DELETE FROM page_views WHERE at < ?", [cutoff]);
  await run("DELETE FROM visitors WHERE name = '' AND last_seen < ? AND NOT EXISTS (SELECT 1 FROM page_views p WHERE p.visitor_id = visitors.id)", [cutoff]);
}

function parseUA(ua) {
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

const clip = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
// Ids become object keys in the admin reports, so names like "__proto__" are refused.
const validId = (v) => typeof v === "string" && /^[A-Za-z0-9_-]{8,40}$/.test(v) && !/^(__proto__|constructor|prototype)$/.test(v);

export async function recordView(input) {
  const { vid, sid, pvid } = input;
  if (!validId(vid) || !validId(sid) || !validId(pvid)) return;
  const now = new Date();
  const pagePath = clip(input.path, 300) || "/";
  const ua = parseUA(input.ua);
  await run(
    "INSERT IGNORE INTO visitors (id, first_seen, last_seen, device, browser, os, source, landing, name, phone, slugs, views, active_ms, sessions) VALUES (?, ?, ?, ?, ?, ?, ?, ?, '', '', '[]', 0, 0, 0)",
    [vid, now, now, ua.device, ua.browser, ua.os, clip(input.source, 120) || "Direct", pagePath],
  );
  const firstInSession = !(await run("SELECT 1 FROM page_views WHERE visitor_id = ? AND session_id = ? LIMIT 1", [vid, sid])).length;
  // The same page view sent twice (e.g. a retry) is ignored.
  const added = await run("INSERT IGNORE INTO page_views (id, visitor_id, session_id, path, title, at, last_ping, active_ms) VALUES (?, ?, ?, ?, ?, ?, ?, 0)", [
    pvid, vid, sid, pagePath, clip(input.title, 160), now, now,
  ]);
  if (!added.affectedRows) return;
  await run("UPDATE visitors SET last_seen = ?, views = views + 1, sessions = sessions + ? WHERE id = ?", [now, firstInSession ? 1 : 0, vid]);
  await prune();
}

export async function recordTime(input) {
  if (!validId(input.vid) || !validId(input.pvid)) return;
  const ms = Math.max(0, Math.min(MAX_DELTA_MS, Math.round(Number(input.ms) || 0)));
  const [pv] = await run("SELECT visitor_id, active_ms, title FROM page_views WHERE id = ?", [input.pvid]);
  if (!pv || pv.visitor_id !== input.vid) return;
  const add = Math.max(0, Math.min(ms, MAX_VIEW_MS - Number(pv.active_ms)));
  const now = new Date();
  const title = typeof input.title === "string" && input.title && !pv.title ? clip(input.title, 160) : pv.title;
  await run("UPDATE page_views SET active_ms = active_ms + ?, last_ping = ?, title = ? WHERE id = ?", [add, now, title, input.pvid]);
  await run("UPDATE visitors SET active_ms = active_ms + ?, last_seen = ? WHERE id = ?", [add, now, input.vid]);
}

/** Attach a real customer (name, phone, invitation) to an anonymous visitor. */
export async function identifyVisitor(vid, info) {
  if (!validId(vid)) return;
  const [v] = await run("SELECT slugs FROM visitors WHERE id = ?", [vid]);
  if (!v) return;
  const slugs = JSON.parse(v.slugs || "[]");
  const set = {};
  if (info.name) set.name = info.name.slice(0, 80);
  if (info.phone) set.phone = info.phone.slice(0, 30);
  if (info.slug && !slugs.includes(info.slug)) set.slugs = JSON.stringify([...slugs, info.slug]);
  const cols = Object.keys(set);
  if (cols.length) await run(`UPDATE visitors SET ${cols.map((c) => `${c} = ?`).join(", ")} WHERE id = ?`, [...Object.values(set), vid]);
}

/**
 * Visitors keyed by id, plus their page views (oldest first) from the last KEEP_DAYS days.
 * Pass `views: false` when only the visitors are needed, or `visitor` for one visitor's history.
 */
export async function getAnalytics({ views = true, visitor } = {}) {
  await ready();
  const list = visitor ? await selectRows(T.visitors, "WHERE id = ?", [visitor]) : await selectRows(T.visitors);
  const visitors = Object.fromEntries(list.map((v) => [v.id, { ...v, slugs: v.slugs ?? [] }]));
  if (!views) return { visitors, views: [] };
  const cutoff = new Date(Date.now() - KEEP_DAYS * 86400_000);
  const recent = visitor
    ? await selectRows(T.pageViews, "WHERE visitor_id = ? ORDER BY at", [visitor])
    : (await selectRows(T.pageViews, "WHERE at >= ? ORDER BY at DESC LIMIT ?", [cutoff, MAX_VIEWS])).reverse();
  return { visitors, views: recent };
}

/** Visitors on the site right now and unique visitors since `since`. */
export async function visitorCounts(since) {
  const [[live], [today]] = await Promise.all([
    run("SELECT COUNT(*) AS n FROM visitors WHERE last_seen >= ?", [new Date(Date.now() - LIVE_MS)]),
    run("SELECT COUNT(DISTINCT visitor_id) AS n FROM page_views WHERE at >= ?", [since]),
  ]);
  return { liveNow: Number(live.n), visitorsToday: Number(today.n) };
}

/** Visitors seen in the last 60 seconds. */
export const LIVE_MS = 60_000;

/** Removes a visitor and all their page views (e.g. on request). */
export async function deleteVisitor(vid) {
  if (typeof vid !== "string") return;
  // page_views go with it (foreign key cascade).
  await run("DELETE FROM visitors WHERE id = ?", [vid]);
}
