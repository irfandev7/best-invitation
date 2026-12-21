import Link from "next/link";
import { DeleteCustomerButton } from "@/components/admin/DeleteCustomerButton";
import { getAnalytics } from "@/lib/analytics";
import { fmtDateTime, fmtMs, timeAgo } from "@/lib/analytics-format";
import { requireAdmin } from "@/lib/auth";
import { getAllTemplates, getCategories, getSettings, listCustomers, listInvitations, listRequests, listSubscriptions } from "@/lib/db";
import { planDate, subscriptionState } from "@/lib/plans";
import { formatPrice, whatsappShareUrl } from "@/lib/utils";

export const metadata = { title: "Customers" };

export default async function CustomersPage() {
  await requireAdmin();
  const [customers, invitations, requests, templates, categories, settings, a, subscriptions] = await Promise.all([
    listCustomers(),
    listInvitations(),
    listRequests(),
    getAllTemplates(),
    getCategories(true),
    getSettings(),
    getAnalytics({ views: false }),
    listSubscriptions(),
  ]);
  const cur = settings.currency;
  const now = Date.now();

  const rows = customers
    .map((c) => {
      const invs = invitations.filter((i) => i.customerId === c.id);
      const visitor = Object.values(a.visitors).find((v) => v.slugs.some((s) => invs.some((i) => i.slug === s)) || (v.name === c.name && (v.phone === c.phone || v.phone === c.email)));
      return {
        c,
        invs,
        paid: invs.filter((i) => i.paid && i.price > 0).reduce((s, i) => s + i.price, 0),
        due: invs.filter((i) => !i.paid && i.price > 0).reduce((s, i) => s + i.price, 0),
        openRequests: requests.filter((r) => r.customerId === c.id && r.status === "open").length,
        plan: subscriptions.find((s) => s.customerId === c.id && subscriptionState(s, now) === "active"),
        planPending: subscriptions.some((s) => s.customerId === c.id && s.status === "pending"),
        visitor,
      };
    });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-white">Customers</h1>
        <p className="text-sm text-white/50">
          {customers.length} registered • {customers.filter((c) => c.googleId).length} via Google • which designs each customer booked
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-sm text-white/50">No registered customers yet. They appear here once someone signs up or logs in with Google.</div>
      ) : (
        <div className="space-y-4">
          {rows.map(({ c, invs, paid, due, openRequests, visitor, plan, planPending }) => (
            <div key={c.id} className="glass rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  {c.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.avatar} alt="" referrerPolicy="no-referrer" className="h-11 w-11 rounded-full object-cover" />
                  ) : (
                    <div className="grid h-11 w-11 place-items-center rounded-full bg-gold font-semibold text-ink">{c.name.trim()[0]?.toUpperCase()}</div>
                  )}
                  <div>
                    <div className="font-semibold text-white">
                      {c.name} {c.googleId ? <span className="ms-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/70">Google</span> : null}
                    </div>
                    <div className="text-xs text-white/50">
                      {c.email}
                      {c.phone ? ` • ${c.phone}` : ""}
                    </div>
                    <div className="text-[11px] text-white/35">
                      Joined {fmtDateTime(c.createdAt)} • last login {timeAgo(c.lastLoginAt, now)}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-white/5 px-3 py-1 text-white/75">{invs.length} design{invs.length === 1 ? "" : "s"}</span>
                  {paid ? <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-300">Paid {formatPrice(paid, cur)}</span> : null}
                  {due ? <span className="rounded-full bg-amber-500/15 px-3 py-1 text-amber-300">Due {formatPrice(due, cur)}</span> : null}
                  {plan ? (
                    <Link href="/admin/plans" className="rounded-full bg-gold/20 px-3 py-1 text-gold">
                      {plan.planName} plan • till {planDate(plan.expiresAt, "en", true)}
                    </Link>
                  ) : null}
                  {planPending ? (
                    <Link href="/admin/plans" className="rounded-full bg-amber-500/15 px-3 py-1 text-amber-300">
                      Plan request waiting
                    </Link>
                  ) : null}
                  {openRequests ? (
                    <Link href="/admin/requests" className="rounded-full bg-rose/20 px-3 py-1 text-rose">
                      {openRequests} open request{openRequests > 1 ? "s" : ""}
                    </Link>
                  ) : null}
                  {visitor ? (
                    <Link href={`/admin/visitors/${visitor.id}`} className="rounded-full bg-violet/20 px-3 py-1 text-violet-200">
                      {visitor.views} pages • {fmtMs(visitor.activeMs)}
                    </Link>
                  ) : null}
                  {c.phone ? (
                    <a
                      href={whatsappShareUrl(`Assalam o Alaikum ${c.name}! This is Dastak Dai.`, c.phone.replace(/\D/g, "").replace(/^0/, "92"))}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full bg-[#25D366] px-3 py-1 font-semibold text-snow"
                    >
                      WhatsApp
                    </a>
                  ) : null}
                  <DeleteCustomerButton id={c.id} name={c.name} />
                </div>
              </div>
              {invs.length ? (
                <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {invs.map((i) => {
                    const t = templates.find((x) => x.id === i.templateId);
                    const cat = categories.find((x) => x.id === i.categoryId);
                    return (
                      <a key={i.id} href={`/i/${i.slug}`} target="_blank" className="flex items-center gap-3 rounded-xl bg-white/5 p-3 hover:bg-white/10">
                        <span className="h-10 w-8 shrink-0 rounded" style={{ background: t ? `linear-gradient(135deg, ${t.palette.bg2}, ${t.palette.primary})` : "#333" }} />
                        <div className="min-w-0 text-xs">
                          <div className="truncate text-sm text-white">{t?.name ?? "-"}</div>
                          <div className="truncate text-white/50">
                            {cat?.icon} {[i.data.name1, i.data.name2].filter(Boolean).join(" & ")} • {i.price === 0 ? "Free" : i.paid ? "Paid" : "Due"}
                          </div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
