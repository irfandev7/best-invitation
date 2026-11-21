import { VisitorsList, type VisitorRow } from "@/components/admin/VisitorsList";
import { getAnalytics, LIVE_MS } from "@/lib/analytics";
import { fmtMs, pageLabel } from "@/lib/analytics-format";
import { readDB } from "@/lib/db";

export const metadata = { title: "Visitors" };

export default async function VisitorsPage() {
  const [a, db] = await Promise.all([getAnalytics(), readDB()]);
  const now = Date.now();
  const names = {
    categories: Object.fromEntries(db.categories.map((c) => [c.id, c.name])),
    templates: Object.fromEntries(db.templates.map((t) => [t.id, t.name])),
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
  const pages = new Map<string, { views: number; ms: number; visitors: Set<string> }>();
  for (const v of a.views) {
    if (Date.parse(v.at) < since) continue;
    const key = v.path.split("?")[0].replace(/^\/edit\/[^/]+$/, "/edit/*").replace(/^\/create\/[^/]+$/, "/create/*");
    const e = pages.get(key) ?? { views: 0, ms: 0, visitors: new Set<string>() };
    e.views++;
    e.ms += v.activeMs;
    e.visitors.add(v.vid);
    pages.set(key, e);
  }
  const top = [...pages.entries()].sort((x, y) => y[1].views - x[1].views).slice(0, 12);

  // Last page each visitor was on.
  const lastPage: Record<string, string> = {};
  for (const v of a.views) lastPage[v.vid] = v.path;

  const rows: VisitorRow[] = visitors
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
    { label: "Live now", value: live.length, icon: "🟢", tint: "from-emerald-500/30" },
    { label: "Visitors today", value: todayVisitors, icon: "👥", tint: "from-violet/30" },
    { label: "Page views today", value: todayViews.length, icon: "📄", tint: "from-sky-500/30" },
    { label: "Avg. time per page", value: fmtMs(avgMs), icon: "⏱️", tint: "from-gold/30" },
    { label: "Identified customers", value: customers.length, icon: "🙋", tint: "from-rose/30" },
    { label: "All visitors (120 days)", value: visitors.length, icon: "🌍", tint: "from-amber-500/30" },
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
          <div key={s.label} className={`rounded-2xl border border-white/5 bg-gradient-to-br ${s.tint} to-transparent p-5`}>
            <div className="text-2xl">{s.icon}</div>
            <div className="mt-3 text-2xl font-semibold text-white">{s.value}</div>
            <div className="text-sm text-white/55">{s.label}</div>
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

      <VisitorsList rows={rows} />
    </div>
  );
}
