import { AdminIcon } from "@/components/admin/AdminIcon";
import { VisitorsList } from "@/components/admin/VisitorsList";
import { getAnalytics, LIVE_MS } from "@/lib/analytics";
import { fmtMs, pageLabel } from "@/lib/analytics-format";
import { requireAdmin } from "@/lib/auth";
import { getAllTemplates, getCategories } from "@/lib/db";

export const metadata = { title: "Visitors" };

export default async function VisitorsPage() {
  await requireAdmin();
  const [a, categories, templates] = await Promise.all([getAnalytics(), getCategories(true), getAllTemplates()]);
  const now = Date.now();
  const names = {
    categories: Object.fromEntries(categories.map((c) => [c.id, c.name])),
    templates: Object.fromEntries(templates.map((t) => [t.id, t.name])),
  };

  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  const todayViews = a.views.filter((v) => Date.parse(v.at) >= dayStart.getTime());
  const todayVisitors = new Set(todayViews.map((v) => v.vid)).size;
  const timed = a.views.filter((v) => v.activeMs > 0);
  const avgMs = timed.length ? timed.reduce((s, v) => s + v.activeMs, 0) / timed.length : 0;
  const visitors = Object.values(a.visitors);
  const live = visitors.filter((v) => now - Date.parse(v.lastSeen) < LIVE_MS);
  const customers = visitors.filter((v) => v.name);

  // Top pages (last 30 days), grouped by path without query.
  const since = now - 30 * 86400_000;
  const pages = new Map();
  for (const v of a.views) {
    if (Date.parse(v.at) < since) continue;
    const key = v.path.split("?")[0].replace(/^\/edit\/[^/]+$/, "/edit/*").replace(/^\/create\/[^/]+$/, "/create/*");
    const e = pages.get(key) ?? { views: 0, ms: 0, visitors: new Set() };
    e.views++;
    e.ms += v.activeMs;
    e.visitors.add(v.vid);
    pages.set(key, e);
  }
  const top = [...pages.entries()].sort((x, y) => y[1].views - x[1].views).slice(0, 12);

  // Last page each visitor was on.
  const lastPage = {};
  for (const v of a.views) lastPage[v.vid] = v.path;

  const rows = visitors
    .sort((x, y) => y.lastSeen.localeCompare(x.lastSeen))
    .slice(0, 1000)
    .map((v) => ({
      id: v.id,
      name: v.name,
      phone: v.phone,
      slugs: v.slugs,
      device: v.device,
      browser: v.browser,
      os: v.os,
      source: v.source,
      views: v.views,
      activeMs: v.activeMs,
      sessions: v.sessions,
      firstSeen: v.firstSeen,
      lastSeen: v.lastSeen,
      live: now - Date.parse(v.lastSeen) < LIVE_MS,
      currentPage: pageLabel(lastPage[v.id] ?? v.landing, names),
    }));

  const stats = [
    { label: "Live now", value: live.length, icon: "visitors", live: true },
    { label: "Visitors today", value: todayVisitors, icon: "customers" },
    { label: "Page views today", value: todayViews.length, icon: "views" },
    { label: "Avg. time per page", value: fmtMs(avgMs), icon: "pending" },
    { label: "Identified customers", value: customers.length, icon: "rsvp" },
    { label: "All visitors (120 days)", value: visitors.length, icon: "catalogue" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-white">Visitors</h1>
        <p className="text-sm text-white/50">
          Who visited which pages and how long they actively stayed. Visitors become “customers” with a name once they create or open their invitation.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-white/[0.08] bg-ink p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-white/50">
                {s.live ? <span className="h-2 w-2 rounded-full bg-emerald-500" /> : null}
                {s.label}
              </div>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gold/[0.08] text-gold">
                <AdminIcon name={s.icon} className="h-[18px] w-[18px]" />
              </span>
            </div>
            <div className="mt-1 text-2xl font-semibold tabular-nums text-white">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="glass overflow-x-auto rounded-2xl">
        <div className="p-5 font-semibold text-white">Most visited pages (last 30 days)</div>
        {top.length === 0 ? (
          <p className="px-5 pb-6 text-sm text-white/50">No visits recorded yet.</p>
        ) : (
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-white/5 text-left text-xs uppercase tracking-wider text-white/45">
              <tr>
                <th className="px-5 py-3">Page</th>
                <th className="px-5 py-3">Views</th>
                <th className="px-5 py-3">Visitors</th>
                <th className="px-5 py-3">Avg. time</th>
                <th className="px-5 py-3">Total time</th>
              </tr>
            </thead>
            <tbody>
              {top.map(([path, e]) => (
                <tr key={path} className="border-t border-white/5">
                  <td className="px-5 py-3">
                    <div className="text-white">{path === "/edit/*" ? "Managing an invitation" : path === "/create/*" ? "Customising a card" : pageLabel(path, names)}</div>
                    <div className="font-mono text-[11px] text-white/35">{path}</div>
                  </td>
                  <td className="px-5 py-3 text-white/80">{e.views}</td>
                  <td className="px-5 py-3 text-white/80">{e.visitors.size}</td>
                  <td className="px-5 py-3 text-gold">{fmtMs(e.ms / e.views)}</td>
                  <td className="px-5 py-3 text-white/60">{fmtMs(e.ms)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <VisitorsList rows={rows} serverNow={now} />
    </div>
  );
}
