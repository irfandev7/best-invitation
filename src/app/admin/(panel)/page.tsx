import Link from "next/link";
import { getAnalytics, LIVE_MS } from "@/lib/analytics";
import { readDB } from "@/lib/db";
import { formatPrice } from "@/lib/utils";

export default async function Dashboard() {
  const [db, analytics] = await Promise.all([readDB(), getAnalytics()]);
  const liveNow = Object.values(analytics.visitors).filter((v) => Date.now() - Date.parse(v.lastSeen) < LIVE_MS).length;
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  const visitorsToday = new Set(analytics.views.filter((v) => Date.parse(v.at) >= dayStart.getTime()).map((v) => v.vid)).size;
  const { invitations, templates, categories, settings } = db;
  const cur = settings.currency;

  const revenue = invitations.filter((i) => i.paid && i.price > 0).reduce((s, i) => s + i.price, 0);
  const pending = invitations.filter((i) => !i.paid && i.price > 0);
  const pendingAmount = pending.reduce((s, i) => s + i.price, 0);
  const views = invitations.reduce((s, i) => s + i.views, 0);
  const rsvps = invitations.reduce((s, i) => s + i.rsvps.length, 0);

  // last 14 days chart
  const days = Array.from({ length: 14 }).map((_, k) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - k));
    const key = d.toISOString().slice(0, 10);
    return { key, label: d.toLocaleDateString("en-US", { day: "numeric", month: "short" }), count: invitations.filter((i) => i.createdAt.slice(0, 10) === key).length };
  });
  const maxDay = Math.max(1, ...days.map((d) => d.count));

  const byCategory = categories
    .map((c) => ({ c, n: invitations.filter((i) => i.categoryId === c.id).length }))
    .sort((a, b) => b.n - a.n);
  const maxCat = Math.max(1, ...byCategory.map((x) => x.n));

  const topTemplates = templates
    .map((t) => ({ t, n: invitations.filter((i) => i.templateId === t.id).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 6);

  const recent = [...invitations].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
  const tName = Object.fromEntries(templates.map((t) => [t.id, t.name]));

  const stats = [
    { label: "Total invitations", value: invitations.length, icon: "💌", tint: "from-violet/30" },
    { label: "Revenue collected", value: `${cur} ${revenue.toLocaleString("en-US")}`, icon: "💰", tint: "from-gold/30" },
    { label: "Pending payments", value: `${pending.length} • ${cur} ${pendingAmount.toLocaleString("en-US")}`, icon: "⏳", tint: "from-rose/30" },
    { label: "Invitation views", value: views.toLocaleString(), icon: "👀", tint: "from-sky-500/30" },
    { label: "Guest RSVPs", value: rsvps, icon: "✅", tint: "from-emerald-500/30" },
    { label: "Templates / Categories", value: `${templates.length} / ${categories.length}`, icon: "🎴", tint: "from-amber-500/30" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-white">Dashboard</h1>
        <p className="text-sm text-white/50">Overview of your invitation business.</p>
      </div>

      <Link href="/admin/visitors" className="glass flex items-center justify-between rounded-2xl p-5 transition hover:border-gold/40">
        <div className="flex items-center gap-4">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400" />
          </span>
          <div>
            <div className="font-semibold text-white">{liveNow} visitor{liveNow === 1 ? "" : "s"} on the website right now</div>
            <div className="text-sm text-white/50">{visitorsToday} visitors today • see who viewed which pages and for how long</div>
          </div>
        </div>
        <span className="text-sm text-gold">Visitors →</span>
      </Link>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className={`relative overflow-hidden rounded-2xl border border-white/5 bg-gradient-to-br ${s.tint} to-transparent p-5`}>
            <div className="text-2xl">{s.icon}</div>
            <div className="mt-3 text-2xl font-semibold text-white">{s.value}</div>
            <div className="text-sm text-white/55">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="glass rounded-2xl p-5 xl:col-span-2">
          <div className="mb-4 font-semibold text-white">Invitations created — last 14 days</div>
          <div className="flex h-48 items-end gap-2">
            {days.map((d) => (
              <div key={d.key} className="flex flex-1 flex-col items-center gap-2">
                <div className="text-[10px] text-white/50">{d.count || ""}</div>
                <div className="w-full rounded-t-md bg-gradient-to-t from-gold/40 to-gold" style={{ height: Math.max(3, (d.count / maxDay) * 140) }} />
                <div className="text-[9px] text-white/40">{d.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="mb-4 font-semibold text-white">By event</div>
          <div className="space-y-3">
            {byCategory.slice(0, 8).map(({ c, n }) => (
              <div key={c.id}>
                <div className="mb-1 flex justify-between text-xs text-white/70">
                  <span>{c.icon} {c.name}</span>
                  <span>{n}</span>
                </div>
                <div className="h-2 rounded-full bg-white/5">
                  <div className="h-2 rounded-full" style={{ width: `${(n / maxCat) * 100}%`, background: c.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="glass overflow-hidden rounded-2xl xl:col-span-2">
          <div className="flex items-center justify-between p-5">
            <div className="font-semibold text-white">Recent invitations</div>
            <Link href="/admin/invitations" className="text-sm text-gold">View all →</Link>
          </div>
          {recent.length === 0 ? (
            <p className="px-5 pb-6 text-sm text-white/50">No invitations yet. They will appear here as customers create them.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-left text-xs uppercase tracking-wider text-white/45">
                  <tr><th className="px-5 py-3">Invitation</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Template</th><th className="px-5 py-3">Payment</th></tr>
                </thead>
                <tbody>
                  {recent.map((i) => (
                    <tr key={i.id} className="border-t border-white/5">
                      <td className="px-5 py-3">
                        <a href={`/i/${i.slug}`} target="_blank" className="text-white hover:text-gold">{[i.data.name1, i.data.name2].filter(Boolean).join(" & ")}</a>
                        <div className="text-xs text-white/45">{i.data.title}</div>
                      </td>
                      <td className="px-5 py-3 text-white/70">{i.ownerName}<div className="text-xs text-white/40">{i.ownerPhone}</div></td>
                      <td className="px-5 py-3 text-white/70">{tName[i.templateId] ?? "—"}</td>
                      <td className="px-5 py-3">
                        {i.price === 0 ? <span className="text-emerald-300">Free</span> : i.paid ? <span className="text-emerald-300">Paid {formatPrice(i.price, cur)}</span> : <span className="text-amber-300">Due {formatPrice(i.price, cur)}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="mb-4 font-semibold text-white">Top templates</div>
          {topTemplates.length === 0 ? (
            <p className="text-sm text-white/50">No sales yet.</p>
          ) : (
            <ol className="space-y-3">
              {topTemplates.map(({ t, n }, k) => (
                <li key={t.id} className="flex items-center gap-3 text-sm">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-white/5 text-xs text-gold">{k + 1}</span>
                  <span className="h-6 w-6 rounded-md" style={{ background: `linear-gradient(135deg, ${t.palette.bg2}, ${t.palette.primary})` }} />
                  <span className="flex-1 text-white/80">{t.name}</span>
                  <span className="text-white/50">{n}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
