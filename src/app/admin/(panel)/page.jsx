import Link from "next/link";
import { AdminIcon } from "@/components/admin/AdminIcon";
import { visitorCounts } from "@/lib/analytics";
import { requireAdmin } from "@/lib/auth";
import { activePlanCustomerIds, getAllTemplates, getCategories, getSettings, invitationStats, listInvitations, salesTotals } from "@/lib/db";
import { formatPrice } from "@/lib/utils";

const panel = "rounded-xl border border-white/[0.08] bg-ink";

export default async function Dashboard() {
  await requireAdmin();
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  const [invitations, templates, categories, settings, { liveNow, visitorsToday }, sales, planCustomers] = await Promise.all([
    listInvitations(),
    getAllTemplates(),
    getCategories(true),
    getSettings(),
    visitorCounts(dayStart),
    salesTotals(),
    activePlanCustomerIds(),
  ]);
  const counts = await invitationStats(invitations.map((i) => i.id));
  const cur = settings.currency;
  const money = (n) => `${cur} ${n.toLocaleString("en-US")}`;

  // Premium cards of a customer whose plan is running are paid for by the plan, not one by one.
  const inPlan = (i) => !i.paid && i.price > 0 && planCustomers.has(i.customerId);
  const cardRevenue = invitations.filter((i) => i.paid && i.price > 0).reduce((s, i) => s + i.price, 0);
  const revenue = cardRevenue + sales.print.paid + sales.plans.paid;
  const paidCount = invitations.filter((i) => i.paid && i.price > 0).length;
  const freeCount = invitations.filter((i) => i.price === 0).length;
  const pending = invitations.filter((i) => !i.paid && i.price > 0 && !inPlan(i));
  const pendingAmount = pending.reduce((s, i) => s + i.price, 0);
  const views = invitations.reduce((s, i) => s + i.views, 0);
  const rsvps = [...counts.values()].reduce((s, x) => s + x.rsvps, 0);

  // last 14 days chart
  const days = Array.from({ length: 14 }).map((_, k) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - k));
    const key = d.toISOString().slice(0, 10);
    return { key, label: d.toLocaleDateString("en-US", { day: "numeric", month: "short" }), count: invitations.filter((i) => i.createdAt.slice(0, 10) === key).length };
  });
  const maxDay = Math.max(1, ...days.map((d) => d.count));
  const lastWeek = days.slice(-7).reduce((s, d) => s + d.count, 0);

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
    { label: "Invitations", value: invitations.length.toLocaleString(), note: `${lastWeek} in the last 7 days`, icon: "invitations" },
    { label: "Revenue collected", value: money(revenue), note: `Cards ${money(cardRevenue)} · Print ${money(sales.print.paid)} · Plans ${money(sales.plans.paid)}`, icon: "revenue" },
    { label: "Pending payments", value: money(pendingAmount), note: `${pending.length} invitation${pending.length === 1 ? "" : "s"} unpaid · ${paidCount} paid · ${freeCount} free`, icon: "pending", warn: pending.length > 0 },
    { label: "Print orders", value: money(sales.print.paid), note: `${sales.print.paidCount} paid · ${sales.print.dueCount} unpaid (${money(sales.print.due)})`, icon: "print", warn: sales.print.dueCount > 0, href: "/admin/print" },
    { label: "Plans", value: money(sales.plans.paid), note: `${sales.plans.running} running now · ${sales.plans.pendingCount} waiting for confirmation`, icon: "plans", warn: sales.plans.pendingCount > 0, href: "/admin/plans" },
    { label: "Invitation views", value: views.toLocaleString(), note: "Times guests opened a card", icon: "views" },
    { label: "Guest RSVPs", value: rsvps.toLocaleString(), note: "Replies from families", icon: "rsvp" },
    { label: "Catalogue", value: templates.length.toLocaleString(), note: `templates across ${categories.length} events`, icon: "catalogue" },
  ];
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-white">Dashboard</h1>
          <p className="mt-1 text-sm text-white/50">Overview of your invitation business · {today}</p>
        </div>
        <Link href="/admin/invitations" className="btn-gold rounded-lg px-4 py-2 text-sm">
          View invitations
        </Link>
      </div>

      <Link href="/admin/visitors" className={`${panel} flex items-center justify-between gap-4 px-5 py-4 transition hover:border-gold/40`}>
        <div className="flex items-center gap-4">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </span>
          <div className="text-sm">
            <span className="font-semibold text-white">
              {liveNow} visitor{liveNow === 1 ? "" : "s"} on the website now
            </span>
            <span className="text-white/50"> · {visitorsToday} today</span>
          </div>
        </div>
        <span className="text-sm text-gold">Visitors →</span>
      </Link>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={`${panel} relative p-5 ${s.href ? "transition hover:border-gold/40" : ""}`}>
            {s.href ? <Link href={s.href} aria-label={s.label} className="absolute inset-0 rounded-xl" /> : null}
            <div className="flex items-start justify-between gap-3">
              <div className="text-xs font-medium uppercase tracking-[0.12em] text-white/50">{s.label}</div>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gold/[0.08] text-gold">
                <AdminIcon name={s.icon} className="h-[18px] w-[18px]" />
              </span>
            </div>
            <div className="mt-1 text-2xl font-semibold tabular-nums text-white">{s.value}</div>
            <div className={`mt-1 text-xs ${s.warn ? "text-amber-300" : "text-white/45"}`}>{s.note}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className={`${panel} p-5 xl:col-span-2`}>
          <div className="flex items-baseline justify-between">
            <div className="font-semibold text-white">Invitations created</div>
            <div className="text-xs text-white/45">Last 14 days</div>
          </div>
          <div className="mt-6 flex h-48 items-end gap-2">
            {days.map((d) => (
              <div key={d.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                <div className="text-[10px] tabular-nums text-white/50">{d.count || ""}</div>
                <div className="relative w-full flex-1 rounded-md bg-white/[0.04]">
                  <div
                    className="absolute inset-x-0 bottom-0 rounded-md bg-gold transition group-hover:bg-gold-2"
                    style={{ height: `${d.count ? Math.max(6, (d.count / maxDay) * 100) : 0}%` }}
                  />
                </div>
                <div className="text-[9px] text-white/40">{d.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className={`${panel} p-5`}>
          <div className="flex items-baseline justify-between">
            <div className="font-semibold text-white">By event</div>
            <Link href="/admin/categories" className="text-xs text-gold">
              All events →
            </Link>
          </div>
          <div className="mt-5 space-y-3.5">
            {byCategory.slice(0, 8).map(({ c, n }) => (
              <div key={c.id}>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="text-white/75">{c.name}</span>
                  <span className="tabular-nums text-white/50">{n}</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/[0.06]">
                  <div className="h-1.5 rounded-full bg-gold" style={{ width: `${(n / maxCat) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className={`${panel} overflow-hidden xl:col-span-2`}>
          <div className="flex items-center justify-between px-5 py-4">
            <div className="font-semibold text-white">Recent invitations</div>
            <Link href="/admin/invitations" className="text-xs text-gold">
              View all →
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="border-t border-white/[0.08] px-5 py-10 text-center text-sm text-white/50">No invitations yet. They will appear here as customers create them.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-y border-white/[0.08] bg-ink-2 text-left text-[11px] uppercase tracking-[0.1em] text-white/45">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">Invitation</th>
                    <th className="px-5 py-2.5 font-medium">Customer</th>
                    <th className="px-5 py-2.5 font-medium">Template</th>
                    <th className="px-5 py-2.5 font-medium">Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((i) => (
                    <tr key={i.id} className="border-t border-white/[0.06] first:border-0 hover:bg-ink-2/60">
                      <td className="px-5 py-3">
                        <a href={`/i/${i.slug}`} target="_blank" className="font-medium text-white hover:text-gold">
                          {[i.data.name1, i.data.name2].filter(Boolean).join(" & ")}
                        </a>
                        <div className="text-xs text-white/45">{i.data.title}</div>
                      </td>
                      <td className="px-5 py-3 text-white/75">
                        {i.ownerName}
                        <div className="text-xs text-white/40">{i.ownerPhone}</div>
                      </td>
                      <td className="px-5 py-3 text-white/75">{tName[i.templateId] ?? "-"}</td>
                      <td className="px-5 py-3">
                        {i.price === 0 ? (
                          <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-xs text-white/60">Free</span>
                        ) : i.paid ? (
                          <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300">Paid · {formatPrice(i.price, cur)}</span>
                        ) : inPlan(i) ? (
                          <span className="rounded-full bg-sky-500/10 px-2.5 py-1 text-xs text-sky-300">In plan</span>
                        ) : (
                          <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs text-amber-300">Due · {formatPrice(i.price, cur)}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className={`${panel} p-5`}>
          <div className="font-semibold text-white">Top templates</div>
          {topTemplates.length === 0 ? (
            <p className="mt-4 text-sm text-white/50">No sales yet.</p>
          ) : (
            <ol className="mt-3 divide-y divide-white/[0.06]">
              {topTemplates.map(({ t, n }, k) => (
                <li key={t.id} className="flex items-center gap-3 py-2.5 text-sm">
                  <span className="w-4 text-xs tabular-nums text-white/40">{k + 1}</span>
                  <span className="h-7 w-5 shrink-0 rounded" style={{ background: `linear-gradient(135deg, ${t.palette.bg2}, ${t.palette.primary})` }} />
                  <span className="flex-1 truncate text-white/80">{t.name}</span>
                  <span className="tabular-nums text-white/50">{n}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
