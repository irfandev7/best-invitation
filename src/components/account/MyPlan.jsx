"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { InvitationCard } from "@/components/card/InvitationCard";
import { useLang } from "@/components/i18n/LangProvider";
import { WhatsIcon } from "@/components/site/WhatsIcon";
import { price } from "@/lib/i18n";
import { PERIODS, SUB_STATES, daysUntil, planDate, subscriptionState } from "@/lib/plans";
import { PAYMENT_METHODS } from "@/lib/print";
import { whatsappShareUrl } from "@/lib/utils";
import { AccountIcon } from "./AccountIcon";

const TONE = {
  amber: "bg-amber-500/15 text-amber-300",
  sky: "bg-sky-500/15 text-sky-300",
  emerald: "bg-emerald-500/15 text-emerald-300",
  slate: "bg-white/10 text-white/60",
  red: "bg-red-500/15 text-red-300",
};

/** The plan the customer has right now (and the next one already paid for), from newest to oldest records. */
export function currentPlan(subscriptions, now) {
  const withState = subscriptions.map((s) => ({ ...s, state: subscriptionState(s, now) }));
  const active = withState.filter((s) => s.state === "active").sort((a, b) => b.expiresAt.localeCompare(a.expiresAt))[0];
  const next = withState.filter((s) => s.state === "scheduled").sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  const pending = withState.find((s) => s.state === "pending");
  const lastExpired = withState.filter((s) => s.state === "expired").sort((a, b) => b.expiresAt.localeCompare(a.expiresAt))[0];
  return { active, next, pending, lastExpired, withState };
}

export function MyPlan({ plans, subscriptions, invitations, accounts, currency, adminWhatsapp, now, onOpenInvitations }) {
  const { lang, t } = useLang();
  const { active, next, pending, lastExpired, withState } = currentPlan(subscriptions, now);
  const [choosing, setChoosing] = useState(null);
  const nm = (x) => (lang === "ur" && x.planNameUr ? x.planNameUr : x.planName);
  const planOf = (s) => plans.find((p) => p.id === s.planId);

  return (
    <div className="space-y-8">
      {/* ---------- the current plan ---------- */}
      {active ? (
        <ActivePlan s={active} plan={planOf(active)} next={next} now={now} name={nm(active)} currency={currency} onRenew={() => setChoosing(planOf(active) ?? null)} />
      ) : (
        <div className="glass flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-7">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gold/10 text-gold">
            <AccountIcon name="sparkle" className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-display text-2xl text-white">
              {next
                ? t(`Your ${next.planName} plan starts on ${planDate(next.startsAt, "en")}`, `آپ کا ${nm(next)} پلان ${planDate(next.startsAt, "ur")} سے شروع ہو گا`)
                : lastExpired
                  ? t(`Your ${lastExpired.planName} plan expired`, `آپ کا ${nm(lastExpired)} پلان ختم ہو گیا`)
                  : t("You don't have a plan yet", "ابھی آپ کا کوئی پلان نہیں")}
            </div>
            <p className="mt-1 text-sm text-white/55">
              {next
                ? t(`It runs until ${planDate(next.expiresAt, "en")}.`, `یہ ${planDate(next.expiresAt, "ur")} تک چلے گا۔`)
                : lastExpired
                  ? t(`It ended on ${planDate(lastExpired.expiresAt, "en")}. Renew it to keep the benefits.`, `یہ ${planDate(lastExpired.expiresAt, "ur")} کو ختم ہوا۔ سہولیات جاری رکھنے کے لیے دوبارہ لیں۔`)
                  : plans.length
                    ? t("Choose a weekly, monthly or yearly plan below.", "نیچے ہفتہ وار، ماہانہ یا سالانہ پلان منتخب کریں۔")
                    : t("You can still buy single premium cards, they're listed below.", "آپ اب بھی الگ الگ پریمیم کارڈ خرید سکتے ہیں، وہ نیچے درج ہیں۔")}
            </p>
          </div>
          {lastExpired && !next && planOf(lastExpired) ? (
            <button onClick={() => setChoosing(planOf(lastExpired))} className="btn-gold shrink-0 rounded-full px-5 py-2.5 text-sm">
              {t("Renew plan", "پلان دوبارہ لیں")}
            </button>
          ) : null}
        </div>
      )}

      {pending ? <PendingRequest s={pending} name={nm(pending)} currency={currency} /> : null}

      {/* ---------- choose a plan ---------- */}
      {plans.length ? (
        <section>
          <SectionTitle icon="sparkle" title={active ? t("Renew or change plan", "پلان بڑھائیں یا بدلیں") : t("Choose a plan", "پلان منتخب کریں")} />
          <div className="grid gap-4 md:grid-cols-3">
            {plans.map((p) => {
              const per = PERIODS[p.period] ?? PERIODS.month;
              const current = active?.planId === p.id;
              return (
                <div key={p.id} className={`relative flex flex-col rounded-3xl p-6 ${p.highlight ? "bg-gradient-to-b from-gold/[0.12] to-transparent ring-1 ring-gold/40" : "glass"}`}>
                  {p.highlight ? <span className="btn-gold absolute -top-3 start-6 rounded-full px-3 py-1 text-[11px]">{t("Most popular", "سب سے مقبول")}</span> : null}
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-semibold uppercase tracking-widest text-white/55">{t(per.en, per.ur)}</div>
                    {current ? <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">{t("Your plan", "آپ کا پلان")}</span> : null}
                  </div>
                  <div className="mt-1 text-lg font-semibold text-white">{lang === "ur" && p.nameUr ? p.nameUr : p.name}</div>
                  <div className="mt-3 flex flex-wrap items-end gap-x-1">
                    <span className="whitespace-nowrap text-3xl font-semibold tabular-nums text-white">{price(lang, p.price, currency)}</span>
                    {p.price ? <span className="whitespace-nowrap pb-1 text-sm text-white/50">/ {t(per.perEn, per.perUr)}</span> : null}
                  </div>
                  {(lang === "ur" && p.descriptionUr) || p.description ? <p className="mt-2 text-sm text-white/55">{lang === "ur" && p.descriptionUr ? p.descriptionUr : p.description}</p> : null}
                  <ul className="mt-4 flex-1 space-y-2 text-sm text-white/75">
                    {(lang === "ur" && p.perksUr.length ? p.perksUr : p.perks).map((k) => (
                      <li key={k} className="flex gap-2">
                        <AccountIcon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {k}
                      </li>
                    ))}
                  </ul>
                  <button
                    disabled={!!pending}
                    onClick={() => setChoosing(p)}
                    className={`mt-6 rounded-full py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50 ${p.highlight ? "btn-gold" : "btn-ghost text-white"}`}
                  >
                    {current ? t("Renew", "دوبارہ لیں") : t("Choose plan", "یہ پلان لیں")}
                  </button>
                </div>
              );
            })}
          </div>
          {pending ? <p className="mt-3 text-xs text-white/45">{t("You can ask for another plan once we've checked your current request.", "موجودہ درخواست کی تصدیق کے بعد آپ دوسرا پلان لے سکتے ہیں۔")}</p> : null}
        </section>
      ) : null}

      {choosing ? <Checkout plan={choosing} accounts={accounts} currency={currency} adminWhatsapp={adminWhatsapp} renewing={!!active} activeUntil={active?.expiresAt} onClose={() => setChoosing(null)} /> : null}

      {/* ---------- premium cards bought one by one ---------- */}
      <PremiumCards invitations={invitations} currency={currency} onOpenInvitations={onOpenInvitations} />

      {/* ---------- every plan, newest first ---------- */}
      {withState.length ? (
        <section>
          <SectionTitle icon="calendar" title={t("Plan history", "پلان کی تاریخ")} />
          <div className="glass overflow-hidden rounded-3xl">
            <div className="hidden grid-cols-[1.4fr_1fr_1fr_1fr_auto] gap-4 border-b border-white/10 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45 md:grid">
              <span>{t("Plan", "پلان")}</span>
              <span>{t("Start date", "شروع")}</span>
              <span>{t("Expiry date", "اختتام")}</span>
              <span>{t("Amount", "رقم")}</span>
              <span>{t("Status", "صورتحال")}</span>
            </div>
            <ul className="divide-y divide-white/10">
              {withState.map((s) => {
                const st = SUB_STATES[s.state] ?? SUB_STATES.pending;
                return (
                  <li key={s.id} className="grid gap-2 px-5 py-4 text-sm md:grid-cols-[1.4fr_1fr_1fr_1fr_auto] md:items-center md:gap-4">
                    <div>
                      <div className="font-semibold text-white">{nm(s)}</div>
                      <div className="text-xs text-white/45">
                        {t(PERIODS[s.period]?.en ?? "", PERIODS[s.period]?.ur ?? "")} · {t("asked", "درخواست")} {planDate(s.createdAt, lang, true)}
                      </div>
                      {s.adminNote ? <div dir="auto" className="mt-1 text-xs text-gold">💬 {s.adminNote}</div> : null}
                    </div>
                    <div className="text-white/75">
                      <span className="me-1 text-xs text-white/40 md:hidden">{t("Start:", "شروع:")}</span>
                      {s.startsAt ? planDate(s.startsAt, lang, true) : "-"}
                    </div>
                    <div className="text-white/75">
                      <span className="me-1 text-xs text-white/40 md:hidden">{t("Expiry:", "اختتام:")}</span>
                      {s.expiresAt ? planDate(s.expiresAt, lang, true) : "-"}
                    </div>
                    <div className="tabular-nums text-white/75">{price(lang, s.price, currency)}</div>
                    <span className={`w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold ${TONE[st.tone]}`}>{t(st.en, st.ur)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function SectionTitle({ icon, title }) {
  return (
    <div className="mb-3 flex items-center gap-2 font-semibold text-white">
      <AccountIcon name={icon} className="h-[18px] w-[18px] text-gold" /> {title}
    </div>
  );
}

function ActivePlan({ s, plan, next, now, name, currency, onRenew }) {
  const { lang, t } = useLang();
  const per = PERIODS[s.period] ?? PERIODS.month;
  const total = new Date(s.expiresAt).getTime() - new Date(s.startsAt).getTime();
  const used = Math.min(1, Math.max(0, (now - new Date(s.startsAt).getTime()) / total));
  const left = daysUntil(s.expiresAt, now);
  const perks = plan ? (lang === "ur" && plan.perksUr.length ? plan.perksUr : plan.perks) : [];
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#6f8440] via-[#556b2f] to-[#2f3b18] p-6 text-snow shadow-[0_24px_48px_-28px_rgba(59,74,31,0.8)] sm:p-8">
      <div aria-hidden="true" className="absolute -end-20 -top-20 h-64 w-64 rounded-full bg-snow/[0.07]" />
      <div className="relative grid gap-6 lg:grid-cols-[1fr_auto]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-snow/70">{t("Your plan", "آپ کا پلان")}</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-snow/15 px-2.5 py-0.5 text-[11px] font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> {t("Active", "فعال")}
            </span>
          </div>
          <div className="mt-2 font-display text-4xl">{name}</div>
          <div className="mt-1 text-sm text-snow/75">
            {t(per.en, per.ur)} · {price(lang, s.price, currency)}
          </div>
          {perks.length ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {perks.map((k) => (
                <li key={k} className="rounded-full bg-snow/10 px-3 py-1 text-xs">
                  ✓ {k}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="flex items-end gap-2 lg:flex-col lg:items-end">
          <span className="text-6xl font-semibold leading-none tabular-nums tracking-tight">{Math.max(left, 0)}</span>
          <span className="pb-1 text-sm text-snow/75">{left === 1 ? t("day left", "دن باقی") : t("days left", "دن باقی")}</span>
        </div>
      </div>

      <div className="relative mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-snow/10 p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-snow/60">{t("Start date", "شروع ہونے کی تاریخ")}</div>
          <div className="mt-1 text-lg font-semibold">{planDate(s.startsAt, lang)}</div>
        </div>
        <div className="rounded-2xl bg-snow/10 p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-snow/60">{t("Expiry date", "ختم ہونے کی تاریخ")}</div>
          <div className="mt-1 text-lg font-semibold">{planDate(s.expiresAt, lang)}</div>
        </div>
      </div>
      <div className="relative mt-4">
        <div className="h-2 overflow-hidden rounded-full bg-snow/15" role="progressbar" aria-valuenow={Math.round(used * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={t("Plan time used", "پلان کا گزرا وقت")}>
          <div className={`h-full rounded-full ${left <= 3 ? "bg-amber-300" : "bg-snow"}`} style={{ width: `${used * 100}%` }} />
        </div>
      </div>

      <div className="relative mt-5 flex flex-wrap items-center gap-3">
        {next ? (
          <span className="rounded-full bg-snow/10 px-3 py-1.5 text-xs">
            {t(`Next: ${next.planName} from ${planDate(next.startsAt, "en", true)} to ${planDate(next.expiresAt, "en", true)}`, `اگلا: ${next.planNameUr || next.planName} ${planDate(next.startsAt, "ur", true)} سے ${planDate(next.expiresAt, "ur", true)} تک`)}
          </span>
        ) : (
          <>
            {left <= 7 ? <span className="text-sm text-amber-200">{t("Ending soon, renew so it doesn't stop.", "جلد ختم ہو رہا ہے، رکنے سے پہلے دوبارہ لیں۔")}</span> : null}
            {plan ? (
              <button onClick={onRenew} className="inline-flex items-center gap-2 rounded-full bg-snow px-5 py-2.5 text-sm font-semibold text-gold transition hover:gap-3">
                {t("Renew plan", "پلان دوبارہ لیں")} <AccountIcon name="arrow" className="h-4 w-4 rtl:rotate-180" />
              </button>
            ) : null}
          </>
        )}
      </div>
      {s.adminNote ? <p dir="auto" className="relative mt-4 text-sm text-snow/80">💬 {s.adminNote}</p> : null}
    </div>
  );
}

function PendingRequest({ s, name, currency }) {
  const { lang, t } = useLang();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function withdraw() {
    if (!confirm(t("Withdraw this plan request?", "یہ درخواست واپس لیں؟"))) return;
    setBusy(true);
    await fetch(`/api/account/subscriptions/${s.id}`, { method: "DELETE" });
    setBusy(false);
    router.refresh();
  }
  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-amber-400/30 bg-amber-400/[0.07] p-5 sm:flex-row sm:items-center">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-400/15 text-amber-300">
        <AccountIcon name="wallet" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="font-semibold text-white">{t(`We're checking your payment for the ${s.planName} plan`, `ہم ${name} پلان کی آپ کی ادائیگی چیک کر رہے ہیں`)}</div>
        <div className="mt-0.5 text-sm text-white/60">
          {price(lang, s.price, currency)}
          {s.paymentRef ? ` · ${PAYMENT_METHODS[s.paymentMethod] ?? s.paymentMethod} · ${t("transaction", "ٹرانزیکشن")} ${s.paymentRef}` : ""} · {t("sent", "بھیجا")} {planDate(s.createdAt, lang, true)}
        </div>
        <div className="mt-1 text-xs text-white/45">{t("Your start and expiry dates appear here as soon as we confirm it.", "تصدیق ہوتے ہی شروع اور اختتام کی تاریخیں یہاں نظر آئیں گی۔")}</div>
      </div>
      <button disabled={busy} onClick={withdraw} className="shrink-0 rounded-full px-4 py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white disabled:opacity-60">
        {t("Withdraw", "واپس لیں")}
      </button>
    </div>
  );
}

function Checkout({ plan, accounts, currency, adminWhatsapp, renewing, activeUntil, onClose }) {
  const { lang, t } = useLang();
  const router = useRouter();
  const [method, setMethod] = useState(accounts[0]?.method ?? "jazzcash");
  const [ref, setRef] = useState("");
  const [state, setState] = useState("idle");
  const per = PERIODS[plan.period] ?? PERIODS.month;
  const name = lang === "ur" && plan.nameUr ? plan.nameUr : plan.name;

  async function send(e) {
    e.preventDefault();
    setState("sending");
    const res = await fetch("/api/account/subscriptions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ planId: plan.id, paymentMethod: method, paymentRef: ref }) });
    if (res.ok) {
      onClose();
      router.refresh();
    } else {
      const code = (await res.json().catch(() => ({}))).error;
      setState(code === "pending" ? "pending" : code === "limit" ? "limit" : "error");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={onClose}>
      <form
        onSubmit={send}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={t("Pay for plan", "پلان کی ادائیگی")}
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-snow p-6 shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-gold">{t(per.en, per.ur)}</div>
            <div className="mt-1 font-display text-2xl text-white">{name}</div>
            <div className="mt-1 text-sm text-white/60">
              {price(lang, plan.price, currency)} / {t(per.perEn, per.perUr)}
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label={t("Close", "بند کریں")} className="grid h-9 w-9 place-items-center rounded-full text-white/50 hover:bg-white/5">
            ✕
          </button>
        </div>

        {renewing && activeUntil ? (
          <p className="mt-4 rounded-xl bg-emerald-500/10 px-4 py-2 text-xs text-emerald-200">
            {t(`It will start when your current plan ends (${planDate(activeUntil, "en", true)}), so you don't lose any days.`, `یہ موجودہ پلان ختم ہونے پر (${planDate(activeUntil, "ur", true)}) شروع ہو گا، آپ کا کوئی دن ضائع نہیں ہو گا۔`)}
          </p>
        ) : null}

        <ol className="mt-5 space-y-4">
          <li>
            <div className="text-sm font-semibold text-white">1. {t(`Send ${price("en", plan.price, currency)} to one of these accounts`, `${price("ur", plan.price, currency)} ان میں سے کسی اکاؤنٹ میں بھیجیں`)}</div>
            <div className="mt-2 grid gap-2">
              {accounts.map((a, i) => (
                <div key={i} className="rounded-xl border border-white/10 bg-ink-2 px-4 py-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-gold">{PAYMENT_METHODS[a.method]}</div>
                  <div className="text-sm text-white">{a.title}</div>
                  <div dir="ltr" className="font-mono text-sm text-white/80">{a.number}</div>
                </div>
              ))}
            </div>
          </li>
          <li>
            <div className="text-sm font-semibold text-white">2. {t("Tell us how you paid", "بتائیں آپ نے کیسے ادائیگی کی")}</div>
            <div className="mt-2 grid gap-2 sm:grid-cols-[auto_1fr]">
              <select aria-label={t("Payment method", "ادائیگی کا طریقہ")} className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
                {Object.entries(PAYMENT_METHODS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <input aria-label={t("Transaction ID", "ٹرانزیکشن آئی ڈی")} dir="ltr" required className="input" value={ref} onChange={(e) => setRef(e.target.value)} placeholder={t("Transaction ID", "ٹرانزیکشن آئی ڈی")} />
            </div>
          </li>
        </ol>

        {state === "pending" ? <p className="mt-4 rounded-xl bg-amber-500/10 px-4 py-2 text-sm text-amber-200">{t("You already have a plan request waiting.", "آپ کی ایک درخواست پہلے سے زیرِ غور ہے۔")}</p> : null}
        {state === "limit" ? <p className="mt-4 rounded-xl bg-red-500/10 px-4 py-2 text-sm text-red-200">{t("Too many tries, please wait a little.", "بہت زیادہ کوششیں، تھوڑا انتظار کریں۔")}</p> : null}
        {state === "error" ? <p className="mt-4 rounded-xl bg-red-500/10 px-4 py-2 text-sm text-red-200">{t("Couldn't send. Please try again.", "نہیں بھیجا جا سکا۔ دوبارہ کوشش کریں۔")}</p> : null}

        <button disabled={state === "sending"} className="btn-gold mt-5 w-full rounded-full py-3 text-sm disabled:opacity-60">
          {state === "sending" ? t("Sending…", "بھیجا جا رہا ہے…") : t("I've paid, send for confirmation", "ادائیگی ہو گئی، تصدیق کے لیے بھیجیں")}
        </button>
        {adminWhatsapp ? (
          <a
            href={whatsappShareUrl(`Assalam o Alaikum! I want the ${plan.name} plan (${price("en", plan.price, currency)} / ${per.perEn}).`, adminWhatsapp)}
            target="_blank"
            rel="noreferrer"
            className="mt-2 flex items-center justify-center gap-2 rounded-full py-2.5 text-sm text-white/65 hover:bg-white/5"
          >
            <WhatsIcon className="h-4 w-4 text-[#25D366]" /> {t("Or ask us on WhatsApp", "یا واٹس ایپ پر پوچھیں")}
          </a>
        ) : null}
        <p className="mt-3 text-center text-[11px] text-white/40">{t("We confirm payments within a few hours. Your plan's dates then show in your account.", "ہم چند گھنٹوں میں ادائیگی کی تصدیق کرتے ہیں۔ پھر پلان کی تاریخیں آپ کے اکاؤنٹ میں نظر آئیں گی۔")}</p>
      </form>
    </div>
  );
}

function PremiumCards({ invitations, currency, onOpenInvitations }) {
  const { lang, t } = useLang();
  const premium = invitations.filter((i) => i.price > 0);
  const spent = premium.filter((i) => i.paid).reduce((n, i) => n + i.price, 0);
  const names = (i) => [i.data.name1, i.data.name2].filter(Boolean).join(" & ") || "-";
  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold text-white">
          <AccountIcon name="card" className="h-[18px] w-[18px] text-gold" /> {t("Premium cards you bought", "آپ کے خریدے ہوئے پریمیم کارڈ")}
        </div>
        {spent ? <span className="text-xs text-white/50">{t("Total paid", "کل ادا شدہ")}: <span className="font-semibold text-white">{price(lang, spent, currency)}</span></span> : null}
      </div>
      {premium.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {premium.map((i) => (
            <div key={i.slug} className="glass flex items-center gap-4 rounded-2xl p-3">
              <div className="w-16 shrink-0 overflow-hidden rounded-lg shadow-md">
                <InvitationCard template={i.template} data={i.data} watermark={!i.paid && !i.covered} />
              </div>
              <div className="min-w-0 flex-1">
                <div dir="auto" className="truncate text-sm font-semibold text-white">{names(i)}</div>
                <div className="truncate text-xs text-white/50">
                  <span className="text-gold">★ {t("Premium", "پریمیم")}</span> · {i.template.name}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold tabular-nums text-white">{price(lang, i.price, currency)}</span>
                  {i.paid ? (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
                      ✓ {i.paidAt ? t(`Paid on ${planDate(i.paidAt, "en", true)}`, `${planDate(i.paidAt, "ur", true)} کو ادا`) : t("Paid", "ادا شدہ")}
                    </span>
                  ) : i.covered ? (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">✓ {t("Included in your plan", "آپ کے پلان میں شامل")}</span>
                  ) : (
                    <button onClick={onOpenInvitations} className="rounded-full bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-300 hover:bg-amber-500/25">
                      {t("Payment due, pay now", "ادائیگی باقی، ابھی ادا کریں")}
                    </button>
                  )}
                </div>
                <div className="mt-1 text-[11px] text-white/40">{t("Bought", "خریدا")} {planDate(i.createdAt, lang, true)}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass rounded-3xl p-6 text-center text-sm text-white/50">
          {t("No premium cards yet. Premium designs are marked with ★ in the catalogue.", "ابھی کوئی پریمیم کارڈ نہیں۔ کیٹلاگ میں پریمیم ڈیزائن پر ★ کا نشان ہوتا ہے۔")}
        </div>
      )}
    </section>
  );
}
