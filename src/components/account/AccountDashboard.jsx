"use client";

import Link from "next/link";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { InvitationCard } from "@/components/card/InvitationCard";
import { MY_KEY } from "@/components/editor/Editor";
import { useLang } from "@/components/i18n/LangProvider";
import { getVisitorId } from "@/components/site/Tracker";
import { WhatsIcon } from "@/components/site/WhatsIcon";
import { IconInput } from "@/components/ui/IconInput";
import { longDate, price } from "@/lib/i18n";
import { inviteShareText, whatsappShareUrl } from "@/lib/utils";
import { AccountIcon } from "./AccountIcon";
import { claimDeviceInvitations } from "./AuthForm";
import { CustomDesigns } from "./CustomDesigns";
import { currentPlan, MyPlan } from "./MyPlan";
import { PERIODS, daysUntil, planDate } from "@/lib/plans";
import { PrintOrders } from "./PrintOrders";

const DAY = 86_400_000;

export function AccountDashboard({
  me,
  invitations,
  requests,
  customDesigns,
  printDesigns = [],
  categories,
  siteUrl,
  currency,
  adminWhatsapp,
  printOrders = [],
  printAccounts = [],
  printTemplateNames = {},
  plans = [],
  subscriptions = [],
  now,
  initialTab,
}) {
  const { lang, t } = useLang();
  const router = useRouter();
  const [tab, setTab] = useState(initialTab ?? "overview");
  const [requestFor, setRequestFor] = useState(null);
  const [unclaimed, setUnclaimed] = useState(0);
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    // Link this browser's visitor analytics to the customer.
    const vid = getVisitorId();
    if (vid) fetch("/api/track", { method: "POST", body: JSON.stringify({ type: "identify-me", vid }) }).catch(() => {});
    // Invitations made on this device before logging in.
    try {
      const mine = new Set(invitations.map((i) => i.slug));
      const local = JSON.parse(localStorage.getItem(MY_KEY) || "[]");
      setUnclaimed(local.filter((l) => !mine.has(l.slug)).length);
    } catch {}
  }, [invitations]);

  async function logout() {
    await fetch("/api/account/login", { method: "DELETE" });
    router.push("/");
    router.refresh();
  }

  const go = (k) => {
    setTab(k);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openRequests = requests.filter((r) => r.status === "open").length;
  const activePrint = printOrders.filter((o) => !["delivered", "cancelled"].includes(o.status)).length;
  const firstName = me.name.split(" ")[0];
  const plan = currentPlan(subscriptions, now);

  const NAV = [
    ["overview", "home", t("Overview", "خلاصہ"), 0],
    ["designs", "card", t("My invitations", "میرے دعوت نامے"), invitations.length],
    ["custom", "palette", t("Custom designs", "خصوصی ڈیزائن"), customDesigns.length + printDesigns.length],
    ["print", "box", t("Print orders", "پرنٹ آرڈر"), printOrders.length],
    ["plan", "sparkle", t("Plans & purchases", "پلان اور خریداری"), plan.pending ? 1 : 0],
    ["requests", "chat", t("Help & requests", "مدد اور درخواستیں"), openRequests],
    ["profile", "user", t("Profile", "پروفائل"), 0],
  ];
  const current = NAV.find((n) => n[0] === tab) ?? NAV[0];

  return (
    <div className="relative">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-gradient-to-b from-gold/[0.07] to-transparent" />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 pb-20 pt-24 sm:px-5 grid-cols-[minmax(0,1fr)] lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-8 lg:pt-28">
        {/* ---------- side menu ---------- */}
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="glass overflow-hidden rounded-3xl">
            <div className="relative bg-gradient-to-br from-[#6f8440] via-[#556b2f] to-[#3b4a1f] px-5 pb-5 pt-6 text-snow">
              <div aria-hidden="true" className="absolute -end-10 -top-10 h-32 w-32 rounded-full bg-snow/10" />
              <div aria-hidden="true" className="absolute -bottom-12 end-8 h-24 w-24 rounded-full bg-snow/[0.06]" />
              <div className="relative flex items-center gap-3 lg:flex-col lg:items-start">
                {me.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={me.avatar} alt="" referrerPolicy="no-referrer" className="h-14 w-14 rounded-2xl object-cover ring-2 ring-snow/40" />
                ) : (
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-snow/15 font-display text-2xl ring-2 ring-snow/30">{me.name.trim()[0]?.toUpperCase()}</div>
                )}
                <div className="min-w-0 flex-1 lg:w-full">
                  <div className="truncate font-display text-xl leading-tight">{me.name}</div>
                  <div dir="ltr" className="truncate text-xs text-snow/70">{me.email}</div>
                  {plan.active ? (
                    <button onClick={() => go("plan")} className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-full bg-snow/15 px-2.5 py-1 text-[11px] font-semibold hover:bg-snow/25">
                      <AccountIcon name="sparkle" className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {lang === "ur" && plan.active.planNameUr ? plan.active.planNameUr : plan.active.planName} · {t("till", "تک")} {planDate(plan.active.expiresAt, lang, true)}
                      </span>
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            {/* menu: a list on large screens, scrolling chips on phones */}
            <nav className="flex gap-1 overflow-x-auto p-2 lg:flex-col lg:overflow-visible" aria-label={t("Account", "اکاؤنٹ")}>
              {NAV.map(([k, icon, label, n]) => (
                <button
                  key={k}
                  onClick={() => go(k)}
                  aria-current={tab === k ? "page" : undefined}
                  className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition lg:w-full ${
                    tab === k ? "bg-gold/10 font-semibold text-gold" : "text-white/65 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <AccountIcon name={icon} className="h-[18px] w-[18px] shrink-0" />
                  <span className="whitespace-nowrap">{label}</span>
                  {n ? (
                    <span className={`ms-auto rounded-full px-2 py-0.5 text-[11px] font-semibold ${tab === k ? "bg-gold text-snow" : "bg-white/10 text-white/60"}`}>{n}</span>
                  ) : null}
                </button>
              ))}
            </nav>

            <div className="hidden space-y-2 border-t border-white/10 p-3 lg:block">
              <Link href="/categories" className="btn-gold flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm">
                <AccountIcon name="plus" className="h-4 w-4" /> {t("New invitation", "نیا دعوت نامہ")}
              </Link>
              {adminWhatsapp ? (
                <a href={whatsappShareUrl("Assalam o Alaikum! I need help with my account.", adminWhatsapp)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm text-white/65 hover:bg-white/5 hover:text-white">
                  <WhatsIcon className="h-4 w-4 text-[#25D366]" /> {t("WhatsApp support", "واٹس ایپ پر مدد")}
                </a>
              ) : null}
              <button onClick={logout} className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm text-white/55 hover:bg-red-400/10 hover:text-red-300">
                <AccountIcon name="logout" className="h-4 w-4" /> {t("Log out", "لاگ آؤٹ")}
              </button>
            </div>
          </div>
        </aside>

        {/* ---------- main ---------- */}
        <main className="min-w-0">
          <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">{t("My account", "میرا اکاؤنٹ")}</div>
              <h1 className="mt-1 font-display text-3xl text-white sm:text-4xl">
                {tab === "overview" ? t(`Salam, ${firstName}!`, `السلام علیکم، ${firstName}!`) : current[2]}
              </h1>
              <p className="mt-1 text-sm text-white/55">{SUBTITLE(t)[tab]}</p>
            </div>
            <div className="flex gap-2 lg:hidden">
              <Link href="/categories" className="btn-gold flex items-center gap-1.5 rounded-full px-4 py-2 text-sm">
                <AccountIcon name="plus" className="h-4 w-4" /> {t("New", "نیا")}
              </Link>
              <button onClick={logout} aria-label={t("Log out", "لاگ آؤٹ")} className="btn-ghost grid h-9 w-9 place-items-center rounded-full text-white/70">
                <AccountIcon name="logout" className="h-4 w-4" />
              </button>
            </div>
          </header>

          {unclaimed > 0 ? (
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gold/30 bg-gold/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 text-sm text-white/80">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold/15 text-gold"><AccountIcon name="sparkle" className="h-4 w-4" /></span>
                {t(`${unclaimed} invitation(s) made on this device aren't in your account yet.`, `اس ڈیوائس پر بنائے گئے ${unclaimed} دعوت نامے ابھی آپ کے اکاؤنٹ میں نہیں ہیں۔`)}
              </div>
              <button
                onClick={async () => {
                  await claimDeviceInvitations();
                  router.refresh();
                }}
                className="btn-gold shrink-0 rounded-full px-4 py-2 text-sm"
              >
                {t("Add to my account", "اکاؤنٹ میں شامل کریں")}
              </button>
            </div>
          ) : null}

          {tab === "overview" ? (
            <Overview
              plan={plan}
              now={now}
              invitations={invitations}
              requests={requests}
              printOrders={printOrders}
              activePrint={activePrint}
              customCount={customDesigns.length + printDesigns.length}
              today={today}
              currency={currency}
              go={go}
            />
          ) : null}
          {tab === "designs" ? (
            <Invitations
              invitations={invitations}
              today={today}
              siteUrl={siteUrl}
              currency={currency}
              adminWhatsapp={adminWhatsapp}
              onRequest={(slug) => {
                setRequestFor(slug);
                go("requests");
              }}
            />
          ) : null}
          {tab === "custom" ? (
            <CustomDesigns designs={customDesigns} printDesigns={printDesigns} onOpenOrders={() => go("print")} categories={categories} requests={requests.filter((r) => r.kind === "design")} currency={currency} />
          ) : null}
          {tab === "plan" ? (
            <MyPlan plans={plans} subscriptions={subscriptions} invitations={invitations} accounts={printAccounts} currency={currency} adminWhatsapp={adminWhatsapp} now={now} onOpenInvitations={() => go("designs")} />
          ) : null}
          {tab === "print" ? <PrintOrders orders={printOrders} accounts={printAccounts} currency={currency} templateNames={printTemplateNames} /> : null}
          {tab === "requests" ? <Requests invitations={invitations} requests={requests} initialSlug={requestFor} /> : null}
          {tab === "profile" ? <Profile me={me} /> : null}
        </main>
      </div>
    </div>
  );
}

const SUBTITLE = (t) => ({
  overview: t("Everything for your events in one place.", "آپ کی تقریبات کی ہر چیز ایک جگہ۔"),
  designs: t("The invitations you've made, with their status, guests and replies.", "آپ کے بنائے ہوئے دعوت نامے، ان کی صورتحال، مہمان اور جوابات۔"),
  custom: t("Designs our team made only for you, and new design requests.", "ہماری ٹیم کے صرف آپ کے لیے بنائے گئے ڈیزائن، اور نئی درخواستیں۔"),
  print: t("Printed cards and boxes you've ordered, from payment to delivery.", "آپ کے منگوائے ہوئے چھپے کارڈ اور ڈبے، ادائیگی سے ترسیل تک۔"),
  plan: t("Your weekly, monthly or yearly plan with its start and expiry dates, and the premium cards you bought.", "آپ کا ہفتہ وار، ماہانہ یا سالانہ پلان اس کی شروع اور اختتام کی تاریخوں کے ساتھ، اور خریدے ہوئے پریمیم کارڈ۔"),
  requests: t("Ask us for a change or help, we reply right here.", "تبدیلی یا مدد کے لیے لکھیں، ہم یہیں جواب دیتے ہیں۔"),
  profile: t("Your name, WhatsApp number and password.", "آپ کا نام، واٹس ایپ نمبر اور پاس ورڈ۔"),
});

// ---------- invitation status ----------

/** Where an invitation stands, for the customer. */
const STATUS = {
  live: { en: "Live", ur: "فعال", badge: "bg-emerald-500/15 text-emerald-300", dot: "bg-emerald-400", hintEn: "Guests can open it. Share your link.", hintUr: "مہمان اسے کھول سکتے ہیں۔ اپنا لنک شیئر کریں۔" },
  due: { en: "Payment due", ur: "ادائیگی باقی", badge: "bg-amber-500/15 text-amber-300", dot: "bg-amber-400", hintEn: "Pay to activate it and remove the preview mark.", hintUr: "فعال کرنے اور پری ویو نشان ہٹانے کے لیے ادائیگی کریں۔" },
  over: { en: "Event over", ur: "تقریب ختم", badge: "bg-white/10 text-white/60", dot: "bg-white/40", hintEn: "The event date has passed. Your guests' replies and duas are kept.", hintUr: "تقریب کی تاریخ گزر چکی۔ مہمانوں کے جوابات اور دعائیں محفوظ ہیں۔" },
  disabled: { en: "Disabled", ur: "بند", badge: "bg-red-500/15 text-red-300", dot: "bg-red-400", hintEn: "Guests can't open it right now. Please contact us.", hintUr: "مہمان ابھی اسے نہیں کھول سکتے۔ براہ کرم ہم سے رابطہ کریں۔" },
};
const STATUS_ORDER = ["live", "due", "over", "disabled"];

const eventDates = (i) => [i.data.date, ...(i.data.functions ?? []).map((f) => f.date)].filter(Boolean).sort();

function inviteStatus(i, today) {
  if (i.status === "disabled") return "disabled";
  if (i.price > 0 && !i.paid && !i.covered) return "due";
  const last = eventDates(i).at(-1);
  return last && last < today ? "over" : "live";
}

const namesOf = (i) => [i.data.name1, i.data.name2].filter(Boolean).join(" & ") || "-";

function StatusBadge({ s, t }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${s.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {t(s.en, s.ur)}
    </span>
  );
}

// ---------- overview ----------

function Overview({ plan, now, invitations, requests, printOrders, activePrint, customCount, today, currency, go }) {
  const { lang, t } = useLang();
  const sum = (k) => invitations.reduce((n, i) => n + (i[k] ?? 0), 0);

  // The nearest coming date of a live invitation (main event or one of its functions).
  const upcoming = invitations
    .filter((i) => inviteStatus(i, today) === "live")
    .map((i) => ({ i, date: eventDates(i).find((d) => d >= today) }))
    .filter((x) => x.date)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const daysLeft = upcoming ? Math.round((new Date(`${upcoming.date}T00:00:00`) - new Date(`${today}T00:00:00`)) / DAY) : 0;

  const planLeft = plan.active ? daysUntil(plan.active.expiresAt, now) : null;
  const todo = [
    ...(plan.active && !plan.next && planLeft <= 7
      ? [{ key: "plan-end", icon: "sparkle", tone: "amber", text: t(`Your ${plan.active.planName} plan ends in ${planLeft} day(s), renew it`, `آپ کا ${plan.active.planNameUr || plan.active.planName} پلان ${planLeft} دن میں ختم ہو گا، دوبارہ لیں`), to: "plan" }]
      : []),
    ...(plan.pending ? [{ key: "plan-wait", icon: "wallet", tone: "gold", text: t(`We're confirming your ${plan.pending.planName} plan payment`, `ہم آپ کے ${plan.pending.planNameUr || plan.pending.planName} پلان کی ادائیگی کی تصدیق کر رہے ہیں`), to: "plan" }] : []),
    ...invitations
      .filter((i) => inviteStatus(i, today) === "due")
      .map((i) => ({ key: `pay-${i.slug}`, icon: "wallet", tone: "amber", text: t(`Pay ${price(lang, i.price, currency)} to activate “${namesOf(i)}”`, `”${namesOf(i)}“ فعال کرنے کے لیے ${price(lang, i.price, currency)} ادا کریں`), to: "designs" })),
    ...printOrders
      .filter((o) => o.status === "awaiting_payment")
      .map((o) => ({ key: `po-${o.id}`, icon: "box", tone: "amber", text: t(`Add payment for print order ${o.orderNo}`, `پرنٹ آرڈر ${o.orderNo} کی ادائیگی لگائیں`), to: "print" })),
    ...requests
      .filter((r) => r.reply && r.status === "done")
      .slice(0, 3)
      .map((r) => ({ key: `rq-${r.id}`, icon: "reply", tone: "gold", text: t("We replied to your request", "ہم نے آپ کی درخواست کا جواب دیا"), to: r.kind === "design" ? "custom" : "requests" })),
    ...invitations
      .filter((i) => i.pendingWishes > 0)
      .map((i) => ({ key: `w-${i.slug}`, icon: "heart", tone: "gold", text: t(`${i.pendingWishes} new dua(s) on “${namesOf(i)}”`, `”${namesOf(i)}“ پر ${i.pendingWishes} نئی دعائیں`), href: `/edit/${i.slug}?token=${i.editToken}` })),
  ];

  const stats = [
    ["card", t("Invitations", "دعوت نامے"), invitations.length, "designs"],
    ...(plan.active ? [["sparkle", t(`${PERIODS[plan.active.period]?.en ?? ""} plan · days left`, `${PERIODS[plan.active.period]?.ur ?? ""} پلان · باقی دن`), Math.max(planLeft, 0), "plan"]] : []),
    ["eye", t("Card views", "کارڈ دیکھے گئے"), sum("views"), "designs"],
    ["users", t("Guests coming", "آنے والے مہمان"), sum("guestsComing"), "designs"],
    ["box", t("Active print orders", "جاری پرنٹ آرڈر"), activePrint, "print"],
  ];

  if (!invitations.length && !printOrders.length && !customCount && !plan.active && !plan.pending) {
    return (
      <div className="glass overflow-hidden rounded-3xl">
        <div className="grid items-center gap-8 p-8 sm:p-10 md:grid-cols-[1fr_auto]">
          <div>
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/10 text-gold"><AccountIcon name="sparkle" /></div>
            <h2 className="mt-4 font-display text-3xl text-white">{t("Let's make your first invitation", "آئیے آپ کا پہلا دعوت نامہ بنائیں")}</h2>
            <p className="mt-2 max-w-md text-sm text-white/60">
              {t("Pick a design, add your names, date and venue, and share one link on WhatsApp. Guests reply in a tap.", "ڈیزائن چنیں، نام، تاریخ اور جگہ لکھیں، اور واٹس ایپ پر ایک لنک بھیجیں۔ مہمان ایک ٹیپ میں جواب دیں۔")}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/categories" className="btn-gold rounded-full px-6 py-3 text-sm">{t("Choose a design", "ڈیزائن منتخب کریں")}</Link>
              <Link href="/print" className="btn-ghost rounded-full px-6 py-3 text-sm text-white">{t("Printed cards & boxes", "چھپے کارڈ اور ڈبے")}</Link>
            </div>
          </div>
          <div aria-hidden="true" className="mx-auto hidden h-40 w-32 rotate-6 rounded-2xl bg-gradient-to-br from-[#6f8440] to-[#3b4a1f] shadow-xl md:block">
            <div className="m-3 h-[calc(100%-1.5rem)] rounded-xl border border-snow/40" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* numbers */}
      <div className={`grid grid-cols-2 gap-3 ${stats.length > 4 ? "sm:grid-cols-3 xl:grid-cols-5" : "xl:grid-cols-4"}`}>
        {stats.map(([icon, label, n, to]) => (
          <button key={label} onClick={() => go(to)} className="glass group flex items-center gap-3 rounded-2xl p-4 text-start transition hover:-translate-y-0.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold/10 text-gold transition group-hover:bg-gold group-hover:text-snow">
              <AccountIcon name={icon} />
            </span>
            <span className="min-w-0">
              <span className="block text-2xl font-semibold leading-none tabular-nums text-white">{n.toLocaleString("en-US")}</span>
              <span className="mt-1 block truncate text-xs text-white/55">{label}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {/* next event */}
        {upcoming ? (
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#6f8440] via-[#556b2f] to-[#2f3b18] p-6 text-snow shadow-[0_24px_48px_-28px_rgba(59,74,31,0.8)] sm:p-7">
            <div aria-hidden="true" className="absolute -end-16 -top-16 h-56 w-56 rounded-full bg-snow/[0.07]" />
            <div className="relative grid items-center gap-6 sm:grid-cols-[1fr_128px]">
              <div className="min-w-0">
                <div className="text-xs font-semibold uppercase tracking-[0.25em] text-snow/70">{t("Your next event", "آپ کی اگلی تقریب")}</div>
                <div className="mt-2 truncate font-display text-3xl">{namesOf(upcoming.i)}</div>
                <div className="mt-1 text-sm text-snow/75">
                  {upcoming.i.data.title} · {longDate(upcoming.date, lang)}
                </div>
                <div className="mt-5 flex items-end gap-2">
                  <span suppressHydrationWarning className="text-6xl font-semibold leading-none tabular-nums tracking-tight">{daysLeft}</span>
                  <span suppressHydrationWarning className="pb-1 text-sm text-snow/75">
                    {daysLeft === 0 ? t("Today!", "آج!") : daysLeft === 1 ? t("day to go", "دن باقی") : t("days to go", "دن باقی")}
                  </span>
                </div>
                <div className="mt-5 flex flex-wrap gap-4 text-sm">
                  <span className="flex items-center gap-1.5"><AccountIcon name="users" className="h-4 w-4 text-snow/70" /> {upcoming.i.guestsComing} {t("coming", "آ رہے ہیں")}</span>
                  <span className="flex items-center gap-1.5"><AccountIcon name="reply" className="h-4 w-4 text-snow/70" /> {upcoming.i.rsvps} {t("replies", "جوابات")}</span>
                  <span className="flex items-center gap-1.5"><AccountIcon name="eye" className="h-4 w-4 text-snow/70" /> {upcoming.i.views} {t("views", "بار دیکھا")}</span>
                </div>
                <Link href={`/edit/${upcoming.i.slug}?token=${upcoming.i.editToken}`} className="mt-6 inline-flex items-center gap-2 rounded-full bg-snow px-5 py-2.5 text-sm font-semibold text-gold transition hover:gap-3">
                  {t("Manage guests & replies", "مہمان اور جوابات")} <AccountIcon name="arrow" className="h-4 w-4 rtl:rotate-180" />
                </Link>
              </div>
              <div className="mx-auto hidden w-32 overflow-hidden rounded-xl shadow-2xl ring-1 ring-snow/20 sm:block">
                <InvitationCard template={upcoming.i.template} data={upcoming.i.data} />
              </div>
            </div>
          </div>
        ) : (
          <div className="glass flex flex-col justify-center rounded-3xl p-7">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-gold/10 text-gold"><AccountIcon name="calendar" /></div>
            <div className="mt-4 font-display text-2xl text-white">{t("No upcoming events", "کوئی آنے والی تقریب نہیں")}</div>
            <p className="mt-1 text-sm text-white/55">{t("Planning something? Make an invitation in a few minutes.", "کچھ منصوبہ ہے؟ چند منٹ میں دعوت نامہ بنائیں۔")}</p>
            <Link href="/categories" className="btn-gold mt-5 w-fit rounded-full px-5 py-2.5 text-sm">{t("New invitation", "نیا دعوت نامہ")}</Link>
          </div>
        )}

        {/* things to do */}
        <div className="glass rounded-3xl p-6">
          <div className="flex items-center gap-2 font-semibold text-white">
            <AccountIcon name="bell" className="h-[18px] w-[18px] text-gold" /> {t("Needs your attention", "آپ کی توجہ درکار")}
          </div>
          {todo.length ? (
            <ul className="mt-4 space-y-2">
              {todo.slice(0, 6).map((x) => {
                const inner = (
                  <>
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${x.tone === "amber" ? "bg-amber-400/15 text-amber-300" : "bg-gold/10 text-gold"}`}>
                      <AccountIcon name={x.icon} className="h-4 w-4" />
                    </span>
                    <span dir="auto" className="min-w-0 flex-1 text-sm text-white/80">{x.text}</span>
                    <AccountIcon name="arrow" className="h-4 w-4 shrink-0 text-white/30 transition group-hover:text-gold rtl:rotate-180" />
                  </>
                );
                const cls = "group flex w-full items-center gap-3 rounded-2xl bg-white/[0.03] p-2.5 text-start transition hover:bg-white/[0.06]";
                return <li key={x.key}>{x.href ? <Link href={x.href} className={cls}>{inner}</Link> : <button onClick={() => go(x.to)} className={cls}>{inner}</button>}</li>;
              })}
            </ul>
          ) : (
            <div className="mt-6 flex flex-col items-center py-6 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-emerald-400/15 text-emerald-300"><AccountIcon name="check" /></span>
              <p className="mt-3 text-sm text-white/60">{t("All caught up, nothing needs you right now.", "سب ٹھیک ہے، ابھی کچھ کرنا باقی نہیں۔")}</p>
            </div>
          )}
        </div>
      </div>

      {/* recent invitations */}
      {invitations.length ? (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <div className="font-semibold text-white">{t("Recent invitations", "حالیہ دعوت نامے")}</div>
            <button onClick={() => go("designs")} className="flex items-center gap-1 text-sm font-medium text-gold hover:gap-2">
              {t("See all", "سب دیکھیں")} <AccountIcon name="arrow" className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {invitations.slice(0, 4).map((i) => {
              const s = STATUS[inviteStatus(i, today)];
              return (
                <Link key={i.slug} href={`/edit/${i.slug}?token=${i.editToken}`} className="glass group overflow-hidden rounded-2xl transition hover:-translate-y-1">
                  <div className="relative overflow-hidden bg-ink-2 p-3 pb-0">
                    <div className="mx-auto w-[78%] translate-y-2 overflow-hidden rounded-t-lg shadow-lg transition group-hover:translate-y-0">
                      <InvitationCard template={i.template} data={i.data} watermark={s === STATUS.due} />
                    </div>
                    <span className="absolute start-2 top-2"><StatusBadge s={s} t={t} /></span>
                  </div>
                  <div className="p-3">
                    <div dir="auto" className="truncate text-sm font-semibold text-white">{namesOf(i)}</div>
                    <div className="truncate text-xs text-white/50">{i.data.title} · {longDate(i.data.date, lang)}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* shortcuts */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["/categories", "card", t("New invitation", "نیا دعوت نامہ"), t("Digital card with RSVP", "آر ایس وی پی کے ساتھ ڈیجیٹل کارڈ")],
          ["/print", "box", t("Order printed cards", "چھپے کارڈ منگوائیں"), t("Cards, boxes, banners & more", "کارڈ، ڈبے، بینر اور مزید")],
          ["/design", "palette", t("Design your own", "اپنا ڈیزائن بنائیں"), t("Shape, colours and ornaments", "شکل، رنگ اور سجاوٹ")],
        ].map(([href, icon, title, hint]) => (
          <Link key={href} href={href} className="group flex items-center gap-3 rounded-2xl border border-dashed border-white/15 p-4 transition hover:border-gold/50 hover:bg-gold/[0.03]">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/5 text-white/60 transition group-hover:bg-gold/10 group-hover:text-gold"><AccountIcon name={icon} /></span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-white">{title}</span>
              <span className="block truncate text-xs text-white/50">{hint}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

// ---------- invitations ----------

function Invitations({ invitations, today, siteUrl, currency, adminWhatsapp, onRequest }) {
  const { lang, t } = useLang();
  const [show, setShow] = useState("all");
  const counts = invitations.reduce((n, i) => {
    const k = inviteStatus(i, today);
    return { ...n, [k]: (n[k] ?? 0) + 1 };
  }, {});
  const shown = show === "all" ? invitations : invitations.filter((i) => inviteStatus(i, today) === show);

  if (!invitations.length) {
    return (
      <div className="glass rounded-3xl p-10 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gold/10 text-gold"><AccountIcon name="card" className="h-6 w-6" /></div>
        <div className="mt-4 font-display text-2xl text-white">{t("No invitations yet", "ابھی کوئی دعوت نامہ نہیں")}</div>
        <p className="mt-1 text-sm text-white/55">{t("Invitations you make or buy will appear here with their status.", "آپ کے بنائے یا خریدے ہوئے دعوت نامے اپنی صورتحال کے ساتھ یہاں نظر آئیں گے۔")}</p>
        <Link href="/categories" className="btn-gold mt-6 inline-block rounded-full px-6 py-3 text-sm">{t("Choose your first design", "پہلا ڈیزائن منتخب کریں")}</Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[["all", t("All", "سب"), invitations.length], ...STATUS_ORDER.filter((k) => counts[k]).map((k) => [k, t(STATUS[k].en, STATUS[k].ur), counts[k]])].map(([k, label, n]) => (
          <button
            key={k}
            onClick={() => setShow(k)}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${show === k ? "bg-gold text-snow shadow-sm" : "bg-white/5 text-white/70 hover:bg-white/10"}`}
          >
            {k !== "all" ? <span className={`h-1.5 w-1.5 rounded-full ${STATUS[k].dot}`} /> : null}
            {label} <span className="opacity-70">{n}</span>
          </button>
        ))}
      </div>

      {shown.map((i) => {
        const link = `${siteUrl}/i/${i.slug}`;
        const edit = `/edit/${i.slug}?token=${i.editToken}`;
        const s = STATUS[inviteStatus(i, today)];
        const payStatus = i.price === 0 ? "free" : i.paid ? "paid" : i.covered ? "plan" : "due";
        return (
          <article key={i.slug} className="glass overflow-hidden rounded-3xl">
            <div className="grid sm:grid-cols-[188px_minmax(0,1fr)]">
              <Link href={edit} className="group relative block bg-ink-2 p-5 sm:p-4">
                <div className="mx-auto w-36 overflow-hidden rounded-xl card-shadow transition group-hover:-translate-y-1 sm:w-full">
                  <InvitationCard template={i.template} data={i.data} watermark={payStatus === "due"} />
                </div>
              </Link>
              <div className="flex min-w-0 flex-col p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-white/50">
                      <CategoryIcon id={i.categoryId} emoji={i.categoryIcon} color={i.categoryColor} className="inline-block h-4 w-4" />
                      {lang === "ur" && i.categoryNameUr ? i.categoryNameUr : i.categoryName} · <span className="truncate text-white/70">{i.template.name}</span>
                    </div>
                    <h3 dir="auto" className="mt-1 truncate font-display text-2xl text-white">{namesOf(i)}</h3>
                  </div>
                  <StatusBadge s={s} t={t} />
                </div>

                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/60">
                  <span className="flex items-center gap-1.5"><AccountIcon name="calendar" className="h-4 w-4 text-white/40" /> {i.data.title} · {longDate(i.data.date, lang)}</span>
                  {i.data.venue ? <span dir="auto" className="flex min-w-0 items-center gap-1.5"><AccountIcon name="pin" className="h-4 w-4 shrink-0 text-white/40" /> <span className="truncate">{i.data.venue}</span></span> : null}
                  {i.data.functions.length ? <span>{t(`${i.data.functions.length + 1} functions`, `${i.data.functions.length + 1} فنکشن`)}</span> : null}
                </div>

                <div className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs ${s === STATUS.due ? "bg-amber-400/10 text-amber-200" : "bg-white/[0.04] text-white/60"}`}>
                  <span>{t(s.hintEn, s.hintUr)}</span>
                  <span className="font-semibold">
                    {payStatus === "free" ? t("Free design", "مفت ڈیزائن") : payStatus === "paid" ? `✓ ${t("Paid", "ادا شدہ")} ${price(lang, i.price, currency)}` : payStatus === "plan" ? `✓ ${t("Included in your plan", "آپ کے پلان میں شامل")}` : `${t("To pay", "ادائیگی")} ${price(lang, i.price, currency)}`}
                  </span>
                </div>

                <dl className="mt-4 grid grid-cols-4 divide-x divide-white/10 rounded-2xl border border-white/10 rtl:divide-x-reverse">
                  {[
                    ["eye", t("Views", "دیکھا گیا"), i.views],
                    ["reply", t("Replies", "جوابات"), i.rsvps],
                    ["users", t("Coming", "آ رہے"), i.guestsComing],
                    ["heart", t("New duas", "نئی دعائیں"), i.pendingWishes],
                  ].map(([icon, l, v]) => (
                    <div key={l} className="px-2 py-2.5 text-center">
                      <dt className="flex items-center justify-center gap-1 text-[11px] text-white/50"><AccountIcon name={icon} className="hidden h-3.5 w-3.5 sm:block" /> {l}</dt>
                      <dd className="mt-0.5 text-lg font-semibold tabular-nums text-white">{v}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link href={edit} className="btn-gold inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm">
                    <AccountIcon name="edit" className="h-4 w-4" /> {t("Edit & manage", "ترمیم اور انتظام")}
                  </Link>
                  {payStatus === "due" ? (
                    <a
                      href={whatsappShareUrl(`Assalam o Alaikum! I want to activate my invitation.\nCode: ${i.slug}\nTemplate: ${i.template.name}\nAmount: ${price("en", i.price, currency)}`, adminWhatsapp)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-4 py-2 text-sm font-semibold text-amber-200 hover:bg-amber-400/30"
                    >
                      <AccountIcon name="wallet" className="h-4 w-4" /> {t("Pay & activate", "ادائیگی کریں")}
                    </a>
                  ) : null}
                  <a href={whatsappShareUrl(inviteShareText(i.data, link))} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-snow">
                    <WhatsIcon className="h-4 w-4" /> {t("Share", "شیئر")}
                  </a>
                  <a href={link} target="_blank" rel="noreferrer" className="btn-ghost inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm text-white">
                    <AccountIcon name="external" className="h-4 w-4" /> {t("View", "دیکھیں")}
                  </a>
                  <button onClick={() => onRequest(i.slug)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white">
                    <AccountIcon name="tool" className="h-4 w-4" /> {t("Request a change", "تبدیلی کی درخواست")}
                  </button>
                </div>
                <div className="mt-auto pt-3 text-[11px] text-white/35">
                  {t("Booked", "بک کیا")} {new Date(i.createdAt).toLocaleDateString(lang === "ur" ? "ur-PK" : "en-GB")} · {t("last updated", "آخری تبدیلی")}{" "}
                  {new Date(i.updatedAt).toLocaleDateString(lang === "ur" ? "ur-PK" : "en-GB")}
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

// ---------- help & requests ----------

function Requests({ invitations, requests, initialSlug }) {
  const { lang, t } = useLang();
  const router = useRouter();
  const [slug, setSlug] = useState(initialSlug ?? invitations[0]?.slug ?? "");
  const [message, setMessage] = useState("");
  const [state, setState] = useState("idle");
  const label = (s) => {
    const i = invitations.find((x) => x.slug === s);
    return i ? `${namesOf(i)} - ${i.data.title}` : t("General", "عمومی");
  };

  async function send(e) {
    e.preventDefault();
    setState("sending");
    const res = await fetch("/api/account/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ invitationSlug: slug, message }) });
    if (res.ok) {
      setMessage("");
      setState("sent");
      router.refresh();
    } else setState("error");
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <form onSubmit={send} className="glass h-fit space-y-4 rounded-3xl p-6 xl:sticky xl:top-24">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold/10 text-gold"><AccountIcon name="chat" /></span>
          <div>
            <div className="font-semibold text-white">{t("Need a change or help?", "کوئی تبدیلی یا مدد چاہیے؟")}</div>
            <p className="mt-1 text-xs leading-relaxed text-white/50">
              {t(
                "Names, dates, venues and the design you can change yourself with “Edit & manage”. For anything else, a custom change, a new idea or a problem, write to us here.",
                "نام، تاریخ، جگہ اور ڈیزائن آپ خود ”ترمیم اور انتظام“ سے بدل سکتے ہیں۔ اس کے علاوہ کوئی خاص تبدیلی، نیا خیال یا مسئلہ ہو تو یہاں لکھیں۔",
              )}
            </p>
          </div>
        </div>
        <div>
          <label htmlFor="account-field-1" className="label">{t("About", "کس بارے میں")}</label>
          <select id="account-field-1" className="input" value={slug} onChange={(e) => setSlug(e.target.value)}>
            <option value="">{t("General question", "عمومی سوال")}</option>
            {invitations.map((i) => (
              <option key={i.slug} value={i.slug}>
                {label(i.slug)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="account-field-2" className="label">{t("Your message", "آپ کا پیغام")}</label>
          <textarea
            id="account-field-2"
            dir="auto"
            required
            className="input min-h-32"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t("e.g. Please change the card colour to green and add our family logo.", "مثلاً کارڈ کا رنگ سبز کر دیں اور خاندانی لوگو لگا دیں۔")}
          />
        </div>
        {state === "sent" ? <p className="rounded-xl bg-emerald-500/15 px-4 py-2 text-sm text-emerald-200">{t("Sent! We'll reply here soon.", "بھیج دیا! ہم جلد یہاں جواب دیں گے۔")}</p> : null}
        {state === "error" ? <p className="rounded-xl bg-red-500/15 px-4 py-2 text-sm text-red-200">{t("Couldn't send. Please try again.", "نہیں بھیجا جا سکا۔ دوبارہ کوشش کریں۔")}</p> : null}
        <button disabled={state === "sending"} className="btn-gold w-full rounded-xl py-3 disabled:opacity-60">
          {state === "sending" ? t("Sending…", "بھیجا جا رہا ہے…") : t("Send", "بھیجیں")}
        </button>
      </form>

      <div className="space-y-4">
        <div className="font-semibold text-white">{t("Your conversations", "آپ کی بات چیت")}</div>
        {requests.length === 0 ? (
          <div className="glass rounded-3xl p-8 text-center text-sm text-white/50">{t("No requests yet. Write to us any time.", "ابھی کوئی درخواست نہیں۔ کسی بھی وقت لکھیں۔")}</div>
        ) : null}
        {requests.map((r) => (
          <div key={r.id} className="glass rounded-3xl p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="truncate text-xs font-medium text-white/55">
                {r.kind === "design" ? `🎨 ${t("Custom design request", "خصوصی ڈیزائن کی درخواست")}` : r.invitationSlug ? label(r.invitationSlug) : t("General", "عمومی")}
              </div>
              <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${r.status === "open" ? "bg-amber-500/15 text-amber-300" : "bg-emerald-500/15 text-emerald-300"}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${r.status === "open" ? "bg-amber-400" : "bg-emerald-400"}`} />
                {r.status === "open" ? t("In progress", "زیرِ کارروائی") : t("Done", "مکمل")}
              </span>
            </div>
            {/* the customer's message, then our reply, like a chat */}
            <div className="mt-4 space-y-3">
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-ee-md bg-gold/10 px-4 py-2.5">
                  <p dir="auto" className="whitespace-pre-line text-sm text-white/85">{r.message}</p>
                  <div className="mt-1 text-end text-[10px] text-white/40">{new Date(r.createdAt).toLocaleString(lang === "ur" ? "ur-PK" : "en-GB", { dateStyle: "medium", timeStyle: "short" })}</div>
                </div>
              </div>
              {r.reply ? (
                <div className="flex items-end gap-2">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#6f8440] to-[#3b4a1f] font-display text-xs text-snow">D</span>
                  <div className="max-w-[85%] rounded-2xl rounded-es-md border border-white/10 bg-snow px-4 py-2.5">
                    <div className="text-[11px] font-semibold text-gold">{t("Dastak Dai team", "دستک دے ٹیم")}</div>
                    <p dir="auto" className="mt-0.5 whitespace-pre-line text-sm text-white/85">{r.reply}</p>
                    {r.updatedAt ? <div className="mt-1 text-[10px] text-white/40">{new Date(r.updatedAt).toLocaleString(lang === "ur" ? "ur-PK" : "en-GB", { dateStyle: "medium", timeStyle: "short" })}</div> : null}
                  </div>
                </div>
              ) : r.status === "open" ? (
                <p className="flex items-center gap-2 text-xs text-white/45">
                  <span className="flex gap-0.5">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/40" />
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/40 [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/40 [animation-delay:300ms]" />
                  </span>
                  {t("We'll reply here soon.", "ہم جلد یہاں جواب دیں گے۔")}
                </p>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- profile ----------

/** Crops the middle square of a photo and shrinks it to size × size JPEG (small enough to store with the account). */
async function squarePhoto(file, size = 256) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
    return c.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function ProfilePicture({ me }) {
  const { t } = useLang();
  const router = useRouter();
  const [preview, setPreview] = useState(me.avatar);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [drag, setDrag] = useState(false);
  useEffect(() => setPreview(me.avatar), [me.avatar]);

  async function upload(file) {
    if (!file) return;
    setErr("");
    if (!/^image\/(jpeg|png|webp|gif|heic|heif)$/.test(file.type) && !/\.(jpe?g|png|webp|gif|heic|heif)$/i.test(file.name)) {
      setErr(t("Please choose a photo (JPG, PNG or WebP).", "براہ کرم تصویر منتخب کریں (JPG، PNG یا WebP)۔"));
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setErr(t("That photo is too large (up to 15 MB).", "یہ تصویر بہت بڑی ہے (15 MB تک)۔"));
      return;
    }
    setBusy("save");
    try {
      const avatar = await squarePhoto(file);
      setPreview(avatar);
      const res = await fetch("/api/account/avatar", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ avatar }) });
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      setPreview(me.avatar);
      setErr(t("Couldn't use that photo. Please try another one.", "یہ تصویر استعمال نہیں ہو سکی۔ کوئی اور آزمائیں۔"));
    } finally {
      setBusy("");
    }
  }

  async function remove() {
    if (!confirm(t("Remove your profile picture?", "پروفائل تصویر ہٹا دیں؟"))) return;
    setBusy("remove");
    setErr("");
    const res = await fetch("/api/account/avatar", { method: "DELETE" });
    setBusy("");
    if (res.ok) {
      setPreview("");
      router.refresh();
    } else setErr(t("Couldn't remove it. Please try again.", "ہٹایا نہیں جا سکا۔ دوبارہ کوشش کریں۔"));
  }

  return (
    <section
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files?.[0]); }}
      className={`glass flex flex-col items-center gap-5 rounded-3xl p-6 text-center transition sm:flex-row sm:text-start lg:col-span-2 ${drag ? "ring-2 ring-gold" : ""}`}
    >
      <label className="group relative shrink-0 cursor-pointer" title={t("Change photo", "تصویر بدلیں")}>
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" referrerPolicy="no-referrer" className="h-28 w-28 rounded-full object-cover ring-4 ring-gold/20" />
        ) : (
          <span className="grid h-28 w-28 place-items-center rounded-full bg-gradient-to-br from-[#6f8440] to-[#3b4a1f] font-display text-5xl text-snow ring-4 ring-gold/20">{me.name.trim()[0]?.toUpperCase()}</span>
        )}
        <span className={`absolute inset-0 grid place-items-center rounded-full bg-black/45 text-snow transition ${busy ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
          {busy ? (
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-snow border-t-transparent" />
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.5-2h5.6l1.5 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9ZM12 16a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z" /></svg>
          )}
        </span>
        <span className="absolute bottom-1 end-1 grid h-8 w-8 place-items-center rounded-full bg-gold text-snow shadow-md ring-2 ring-snow">
          <AccountIcon name="edit" className="h-4 w-4" />
        </span>
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif" className="sr-only" disabled={!!busy} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      <div className="min-w-0 flex-1">
        <div className="font-semibold text-white">{t("Profile picture", "پروفائل تصویر")}</div>
        <p className="mt-1 text-sm text-white/55">
          {t("Shown on your account and next to your name at the top of the site. Drop a photo here or choose one.", "آپ کے اکاؤنٹ اور سائٹ کے اوپر آپ کے نام کے ساتھ نظر آتی ہے۔ تصویر یہاں چھوڑیں یا منتخب کریں۔")}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
          <label className={`btn-gold inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm ${busy ? "pointer-events-none opacity-60" : ""}`}>
            {busy === "save" ? t("Saving…", "محفوظ ہو رہا ہے…") : preview ? t("Change photo", "تصویر بدلیں") : t("Upload photo", "تصویر لگائیں")}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif" className="sr-only" disabled={!!busy} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {preview ? (
            <button type="button" disabled={!!busy} onClick={remove} className="rounded-full px-4 py-2.5 text-sm text-red-300 hover:bg-red-400/10 disabled:opacity-60">
              {busy === "remove" ? t("Removing…", "ہٹایا جا رہا ہے…") : t("Remove", "ہٹائیں")}
            </button>
          ) : null}
        </div>
        {err ? <p className="mt-3 rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-300">{err}</p> : null}
        <p className="mt-2 text-[11px] text-white/40">{t("JPG, PNG or WebP. We crop it to a square.", "JPG، PNG یا WebP۔ ہم اسے چوکور کر دیتے ہیں۔")}</p>
      </div>
    </section>
  );
}

function Profile({ me }) {
  const { t } = useLang();
  const router = useRouter();
  const [name, setName] = useState(me.name);
  const [phone, setPhone] = useState(me.phone);
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/account/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, phone, currentPassword, newPassword }) });
    setBusy(false);
    if (res.ok) {
      setCurrent("");
      setNew("");
      setMsg({ ok: true, text: t("Saved ✓", "محفوظ ہو گیا ✓") });
      router.refresh();
    } else {
      const code = (await res.json().catch(() => ({}))).error;
      setMsg({
        ok: false,
        text:
          code === "current"
            ? t("Current password is wrong.", "موجودہ پاس ورڈ غلط ہے۔")
            : code === "password"
              ? t("New password must be at least 6 characters.", "نیا پاس ورڈ کم از کم 6 حروف کا ہو۔")
              : t("Couldn't save.", "محفوظ نہیں ہو سکا۔"),
      });
    }
  }

  return (
    <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
    <ProfilePicture me={me} />
    <form onSubmit={save} className="contents">
      <section className="glass space-y-4 rounded-3xl p-6">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold/10 text-gold"><AccountIcon name="user" /></span>
          <div>
            <div className="font-semibold text-white">{t("Personal details", "ذاتی معلومات")}</div>
            <div className="text-xs text-white/50">{t("Used on your orders and when we contact you.", "آپ کے آرڈرز اور رابطے کے لیے۔")}</div>
          </div>
        </div>
        <div>
          <label htmlFor="account-field-3" className="label">{t("Name", "نام")}</label>
          <IconInput id="account-field-3" icon="user" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
        </div>
        <div>
          <label htmlFor="account-field-4" className="label">{t("Email", "ای میل")}</label>
          <IconInput id="account-field-4" icon="email" dir="ltr" className="opacity-60" value={me.email} disabled />
          {me.google ? <p className="mt-1 text-xs text-emerald-300">{t("Connected with Google ✓", "گوگل سے منسلک ✓")}</p> : null}
        </div>
        <div>
          <label htmlFor="account-field-5" className="label">{t("WhatsApp number", "واٹس ایپ نمبر")}</label>
          <IconInput id="account-field-5" icon="phone" dir="ltr" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03xx xxxxxxx" autoComplete="tel" />
        </div>
      </section>

      <section className="glass flex flex-col gap-4 rounded-3xl p-6">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold/10 text-gold"><AccountIcon name="lock" /></span>
          <div>
            <div className="font-semibold text-white">{me.hasPassword ? t("Change password", "پاس ورڈ تبدیل کریں") : t("Set a password", "پاس ورڈ بنائیں")}</div>
            <div className="text-xs text-white/50">{me.hasPassword ? t("Leave empty to keep your current password.", "موجودہ رکھنا ہو تو خالی چھوڑ دیں۔") : t("Optional, to log in with your email too.", "اختیاری، ای میل سے بھی لاگ اِن کے لیے۔")}</div>
          </div>
        </div>
        {me.hasPassword ? (
          <IconInput icon="lock" dir="ltr" type="password" placeholder={t("Current password", "موجودہ پاس ورڈ")} value={currentPassword} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" showLabel={t("Show password", "پاس ورڈ دکھائیں")} hideLabel={t("Hide password", "پاس ورڈ چھپائیں")} />
        ) : null}
        <IconInput icon="key" dir="ltr" type="password" placeholder={t("New password (6+ characters)", "نیا پاس ورڈ (کم از کم 6 حروف)")} value={newPassword} onChange={(e) => setNew(e.target.value)} autoComplete="new-password" showLabel={t("Show password", "پاس ورڈ دکھائیں")} hideLabel={t("Hide password", "پاس ورڈ چھپائیں")} />
        <div className="mt-auto rounded-2xl bg-white/[0.04] p-4 text-xs leading-relaxed text-white/50">
          {t("Your invitations, orders and custom designs stay safe in this account whichever way you log in.", "آپ جیسے بھی لاگ اِن کریں، آپ کے دعوت نامے، آرڈر اور خصوصی ڈیزائن اس اکاؤنٹ میں محفوظ رہتے ہیں۔")}
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3 lg:col-span-2">
        <button disabled={busy} className="btn-gold rounded-xl px-7 py-3 text-sm disabled:opacity-60">{busy ? t("Saving…", "محفوظ ہو رہا ہے…") : t("Save changes", "تبدیلیاں محفوظ کریں")}</button>
        {msg ? <p className={`rounded-xl px-4 py-2 text-sm ${msg.ok ? "bg-emerald-500/15 text-emerald-200" : "bg-red-500/15 text-red-200"}`}>{msg.text}</p> : null}
      </div>
    </form>
    </div>
  );
}

