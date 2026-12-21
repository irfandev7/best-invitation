import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteVisitorButton } from "@/components/admin/DeleteVisitorButton";
import { getAnalytics, LIVE_MS } from "@/lib/analytics";
import { fmtDateTime, fmtMs, pageLabel, timeAgo } from "@/lib/analytics-format";
import { requireAdmin } from "@/lib/auth";
import { getAllTemplates, getCategories, listInvitations } from "@/lib/db";
import { whatsappShareUrl } from "@/lib/utils";

export const metadata = { title: "Visitor details" };

export default async function VisitorPage({ params }) {
  const { id } = await params;
  await requireAdmin();
  const [a, categories, templates] = await Promise.all([getAnalytics({ visitor: id }), getCategories(true), getAllTemplates()]);
  const v = Object.hasOwn(a.visitors, id) ? a.visitors[id] : null;
  if (!v) notFound();
  const now = Date.now();
  const names = {
    categories: Object.fromEntries(categories.map((c) => [c.id, c.name])),
    templates: Object.fromEntries(templates.map((t) => [t.id, t.name])),
  };
  const views = a.views.filter((x) => x.vid === id);
  const live = now - Date.parse(v.lastSeen) < LIVE_MS;

  // Group into visits (sessions), newest first.
  const sessions = new Map();
  for (const pv of views) sessions.set(pv.sid, [...(sessions.get(pv.sid) ?? []), pv]);
  const visits = [...sessions.values()].sort((x, y) => y[0].at.localeCompare(x[0].at));

  // Time per page for this visitor.
  const perPage = new Map();
  for (const pv of views) {
    const label = pageLabel(pv.path, names);
    perPage.set(label, (perPage.get(label) ?? 0) + pv.activeMs);
  }
  const topPages = [...perPage.entries()].sort((x, y) => y[1] - x[1]).slice(0, 8);
  const maxMs = Math.max(1, ...topPages.map(([, ms]) => ms));
  const invitations = await listInvitations({ slugs: v.slugs });
  const intl = v.phone.replace(/\D/g, "").replace(/^0/, "92");

  return (
    <div className="space-y-6">
      <Link href="/admin/visitors" className="text-sm text-gold">← All visitors</Link>

      <div className="glass flex flex-col gap-5 rounded-2xl p-6 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-3xl text-white">{v.name || `Visitor #${v.id.slice(0, 6)}`}</h1>
            {live ? <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs text-emerald-300"><span className="me-1.5 inline-block h-2 w-2 rounded-full bg-emerald-500" />Online now</span> : null}
          </div>
          <div className="mt-1 text-sm text-white/55">
            {v.phone || "Anonymous visitor"} • {v.device} • {v.browser} on {v.os} • came from <span className="text-white/80">{v.source}</span>
          </div>
          <div className="mt-1 text-xs text-white/40">
            First visit {fmtDateTime(v.firstSeen)} • last seen {live ? "now" : timeAgo(v.lastSeen, now)} • landed on {pageLabel(v.landing, names)}
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
        <DeleteVisitorButton id={v.id} />
        {v.phone ? (
          <a
            href={whatsappShareUrl(`Assalam o Alaikum ${v.name}! This is Dastak Dai, can we help you with your invitation?`, intl)}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-snow"
          >
            WhatsApp customer
          </a>
        ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          ["Pages viewed", v.views],
          ["Visits", v.sessions],
          ["Total time on site", fmtMs(v.activeMs)],
          ["Avg. per page", fmtMs(v.views ? v.activeMs / v.views : 0)],
        ].map(([l, val]) => (
          <div key={l} className="glass rounded-2xl p-5">
            <div className="text-2xl font-semibold text-gold">{val}</div>
            <div className="text-sm text-white/50">{l}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {visits.length === 0 ? <p className="text-sm text-white/50">No page views recorded.</p> : null}
          {visits.map((s, k) => {
            const total = s.reduce((t, pv) => t + pv.activeMs, 0);
            return (
              <div key={s[0].sid} className="glass rounded-2xl p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div className="font-semibold text-white">Visit {visits.length - k} • {fmtDateTime(s[0].at)}</div>
                  <div className="text-xs text-white/50">{s.length} pages • {fmtMs(total)}</div>
                </div>
                <ol className="relative space-y-3 border-s border-white/10 ps-5">
                  {s.map((pv) => (
                    <li key={pv.id} className="relative">
                      <span className="absolute -start-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-gold" />
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="text-sm text-white">{pageLabel(pv.path, names)}</div>
                        <div className="text-xs">
                          <span className="text-white/40">{new Date(pv.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} • </span>
                          <span className="font-semibold text-gold">{fmtMs(pv.activeMs)}</span>
                        </div>
                      </div>
                      <div className="font-mono text-[11px] text-white/30">{pv.path}</div>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>

        <div className="space-y-6">
          <div className="glass rounded-2xl p-5">
            <div className="mb-4 font-semibold text-white">Where they spent time</div>
            <div className="space-y-3">
              {topPages.map(([label, ms]) => (
                <div key={label}>
                  <div className="mb-1 flex justify-between gap-3 text-xs">
                    <span className="truncate text-white/75">{label}</span>
                    <span className="shrink-0 text-gold">{fmtMs(ms)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5">
                    <div className="h-2 rounded-full bg-gradient-to-r from-gold/50 to-gold" style={{ width: `${(ms / maxMs) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="glass rounded-2xl p-5">
            <div className="mb-3 font-semibold text-white">Their invitations</div>
            {invitations.length === 0 ? (
              <p className="text-sm text-white/50">No invitation linked yet.</p>
            ) : (
              <div className="space-y-2">
                {invitations.map((i) => (
                  <a key={i.id} href={`/i/${i.slug}`} target="_blank" className="block rounded-xl bg-white/5 px-4 py-3 text-sm hover:bg-white/10">
                    <div className="text-white">{[i.data.name1, i.data.name2].filter(Boolean).join(" & ")}</div>
                    <div className="text-xs text-white/45">
                      {i.data.title} • {i.price === 0 ? "Free" : i.paid ? "Paid" : "Payment due"}
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
