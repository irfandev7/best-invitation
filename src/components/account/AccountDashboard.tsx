"use client";

import Link from "next/link";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { InvitationCard } from "@/components/card/InvitationCard";
import { MY_KEY, type MyInvite } from "@/components/editor/Editor";
import { useLang } from "@/components/i18n/LangProvider";
import { getVisitorId } from "@/components/site/Tracker";
import { WhatsIcon } from "@/components/site/WhatsIcon";
import { IconInput } from "@/components/ui/IconInput";
import type { PublicCustomer } from "@/lib/customerAuth";
import { longDate, price } from "@/lib/i18n";
import type { InvitationData, Template } from "@/lib/types";
import { inviteShareText, whatsappShareUrl } from "@/lib/utils";
import { claimDeviceInvitations } from "./AuthForm";
import { CustomDesigns } from "./CustomDesigns";

export type AccountInvitation = {
  slug: string;
  editToken: string;
  data: InvitationData;
  template: Template;
  categoryName: string;
  categoryNameUr: string;
  categoryIcon: string;
  categoryId: string;
  categoryColor: string;
  price: number;
  paid: boolean;
  status: "active" | "disabled";
  views: number;
  rsvps: number;
  guestsComing: number;
  guests: number;
  pendingWishes: number;
  createdAt: string;
  updatedAt: string;
};

export type AccountRequest = {
  id: string;
  invitationSlug: string;
  message: string;
  status: "open" | "done";
  reply: string;
  createdAt: string;
  updatedAt: string;
  kind: "change" | "design";
  categoryId: string;
  images: string[];
  templateId: string;
};

/** A private design the team made for this customer only. */
export type AccountCustomDesign = {
  template: Template;
  categoryId: string;
  categoryName: string;
  categoryNameUr: string;
  categoryIcon: string;
  categoryColor: string;
  sample: InvitationData;
};

export type AccountCategory = { id: string; name: string; nameUr: string; icon: string };

type Tab = "designs" | "custom" | "requests" | "profile";

export function AccountDashboard({
  me,
  invitations,
  requests,
  customDesigns,
  categories,
  siteUrl,
  currency,
  adminWhatsapp,
}: {
  me: PublicCustomer;
  invitations: AccountInvitation[];
  requests: AccountRequest[];
  customDesigns: AccountCustomDesign[];
  categories: AccountCategory[];
  siteUrl: string;
  currency: string;
  adminWhatsapp: string;
}) {
  const { lang, t } = useLang();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("designs");
  const [requestFor, setRequestFor] = useState<string | null>(null);
  const [unclaimed, setUnclaimed] = useState(0);

  useEffect(() => {
    // Link this browser's visitor analytics to the customer.
    const vid = getVisitorId();
    if (vid) fetch("/api/track", { method: "POST", body: JSON.stringify({ type: "identify-me", vid }) }).catch(() => {});
    // Invitations made on this device before logging in.
    try {
      const mine = new Set(invitations.map((i) => i.slug));
      const local: MyInvite[] = JSON.parse(localStorage.getItem(MY_KEY) || "[]");
      setUnclaimed(local.filter((l) => !mine.has(l.slug)).length);
    } catch {}
  }, [invitations]);

  async function logout() {
    await fetch("/api/account/login", { method: "DELETE" });
    router.push("/");
    router.refresh();
  }

  const openRequests = requests.filter((r) => r.status === "open").length;
  const unreadReplies = requests.filter((r) => r.reply && r.status === "done").length;

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-28">
      {/* header */}
      <div className="glass flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {me.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={me.avatar} alt="" referrerPolicy="no-referrer" className="h-16 w-16 rounded-full object-cover ring-2 ring-gold" />
          ) : (
            <div className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-gold-2 to-gold text-2xl font-bold text-ink">{me.name.trim()[0]?.toUpperCase()}</div>
          )}
          <div>
            <div className="text-xs uppercase tracking-[0.3em] text-gold">{t("My account", "میرا اکاؤنٹ")}</div>
            <h1 className="font-display text-3xl text-white">{t(`Salam, ${me.name.split(" ")[0]}!`, `السلام علیکم، ${me.name.split(" ")[0]}!`)}</h1>
            <div className="text-sm text-white/50" dir="ltr">{me.email}{me.phone ? ` • ${me.phone}` : ""}</div>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/categories" className="btn-gold rounded-full px-5 py-2.5 text-sm">+ {t("New invitation", "نیا دعوت نامہ")}</Link>
          <button onClick={logout} className="btn-ghost rounded-full px-5 py-2.5 text-sm text-white">{t("Log out", "لاگ آؤٹ")}</button>
        </div>
      </div>

      {/* tabs */}
      <div className="mt-6 flex gap-1 overflow-x-auto rounded-xl bg-white/5 p-1">
        {(
          [
            ["designs", `${t("My designs", "میرے ڈیزائن")} (${invitations.length})`],
            ["custom", `🎨 ${t("Custom designs", "خصوصی ڈیزائن")}${customDesigns.length ? ` (${customDesigns.length})` : ""}`],
            ["requests", `${t("Change requests", "تبدیلی کی درخواستیں")}${openRequests ? ` (${openRequests})` : ""}`],
            ["profile", t("Profile", "پروفائل")],
          ] as [Tab, string][]
        ).map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm transition ${tab === k ? "bg-gold font-semibold text-ink" : "text-white/70 hover:text-white"}`}>
            {label}
          </button>
        ))}
      </div>

      {unclaimed > 0 ? (
        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-gold/40 bg-gold/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-white/80">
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

      {/* ---------- designs ---------- */}
      {tab === "designs" ? (
        invitations.length === 0 ? (
          <div className="glass mt-6 rounded-3xl p-10 text-center">
            <div className="text-5xl">💌</div>
            <p className="mt-4 text-white/70">{t("You haven't booked any design yet.", "آپ نے ابھی کوئی ڈیزائن بک نہیں کیا۔")}</p>
            <Link href="/categories" className="btn-gold mt-6 inline-block rounded-full px-6 py-3">{t("Choose your first design", "پہلا ڈیزائن منتخب کریں")}</Link>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {invitations.map((i) => {
              const link = `${siteUrl}/i/${i.slug}`;
              const edit = `/edit/${i.slug}?token=${i.editToken}`;
              const payStatus = i.price === 0 ? "free" : i.paid ? "paid" : "due";
              return (
                <div key={i.slug} className="glass grid gap-5 rounded-3xl p-5 sm:grid-cols-[160px_1fr]">
                  <Link href={edit} className="mx-auto block w-40 overflow-hidden rounded-xl card-shadow sm:w-full">
                    <InvitationCard template={i.template} data={i.data} watermark={payStatus === "due"} />
                  </Link>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="text-xs text-white/50">
                          <CategoryIcon id={i.categoryId} emoji={i.categoryIcon} color={i.categoryColor} className="me-1 inline-block h-4 w-4 align-[-3px]" />
                          {lang === "ur" && i.categoryNameUr ? i.categoryNameUr : i.categoryName} • {t("Design", "ڈیزائن")}: <span className="text-white/80">{i.template.name}</span>
                        </div>
                        <div className="mt-1 text-xl font-semibold text-white">{[i.data.name1, i.data.name2].filter(Boolean).join(" & ")}</div>
                        <div className="text-sm text-white/60">
                          {i.data.title} • {longDate(i.data.date, lang)}
                          {i.data.functions.length ? ` • ${t(`${i.data.functions.length + 1} functions`, `${i.data.functions.length + 1} فنکشن`)}` : ""}
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          payStatus === "free" ? "bg-emerald-500/15 text-emerald-300" : payStatus === "paid" ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {payStatus === "free" ? t("Free design", "مفت ڈیزائن") : payStatus === "paid" ? `✓ ${t("Paid", "ادا شدہ")} ${price(lang, i.price, currency)}` : `${t("Payment due", "ادائیگی باقی")} ${price(lang, i.price, currency)}`}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {[
                        [t("Views", "دیکھا گیا"), i.views],
                        [t("Replies", "جوابات"), i.rsvps],
                        [t("Guests coming", "آنے والے مہمان"), i.guestsComing],
                        [t("New duas", "نئی دعائیں"), i.pendingWishes],
                      ].map(([l, v]) => (
                        <div key={l as string} className="rounded-xl bg-white/5 px-3 py-2">
                          <div className="text-lg font-semibold text-gold">{v}</div>
                          <div className="text-[11px] text-white/50">{l}</div>
                        </div>
                      ))}
                    </div>

                    {i.status === "disabled" ? (
                      <p className="mt-3 rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-200">{t("This invitation is currently disabled. Please contact us.", "یہ دعوت نامہ ابھی بند ہے۔ براہ کرم ہم سے رابطہ کریں۔")}</p>
                    ) : null}

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link href={edit} className="btn-gold rounded-full px-4 py-2 text-sm">✏️ {t("Edit & manage", "ترمیم اور انتظام")}</Link>
                      <a href={link} target="_blank" rel="noreferrer" className="btn-ghost rounded-full px-4 py-2 text-sm text-white">{t("View", "دیکھیں")} ↗</a>
                      <a href={whatsappShareUrl(inviteShareText(i.data, link))} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white">
                        <WhatsIcon className="h-4 w-4" /> {t("Share", "شیئر")}
                      </a>
                      <button
                        onClick={() => {
                          setRequestFor(i.slug);
                          setTab("requests");
                        }}
                        className="btn-ghost rounded-full px-4 py-2 text-sm text-white"
                      >
                        🛠️ {t("Request a change", "تبدیلی کی درخواست")}
                      </button>
                      {payStatus === "due" ? (
                        <a
                          href={whatsappShareUrl(`Assalam o Alaikum! I want to activate my invitation.\nCode: ${i.slug}\nTemplate: ${i.template.name}\nAmount: ${price("en", i.price, currency)}`, adminWhatsapp)}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full bg-amber-500/20 px-4 py-2 text-sm text-amber-200"
                        >
                          💳 {t("Pay & activate", "ادائیگی کریں")}
                        </a>
                      ) : null}
                    </div>
                    <div className="mt-3 text-[11px] text-white/35">
                      {t("Booked", "بک کیا")} {new Date(i.createdAt).toLocaleDateString(lang === "ur" ? "ur-PK" : "en-GB")} • {t("last updated", "آخری تبدیلی")}{" "}
                      {new Date(i.updatedAt).toLocaleDateString(lang === "ur" ? "ur-PK" : "en-GB")}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : null}

      {/* ---------- custom designs ---------- */}
      {tab === "custom" ? <CustomDesigns designs={customDesigns} categories={categories} requests={requests.filter((r) => r.kind === "design")} currency={currency} /> : null}

      {/* ---------- requests ---------- */}
      {tab === "requests" ? <Requests invitations={invitations} requests={requests} initialSlug={requestFor} unreadReplies={unreadReplies} /> : null}

      {/* ---------- profile ---------- */}
      {tab === "profile" ? <Profile me={me} /> : null}
    </div>
  );
}

function Requests({ invitations, requests, initialSlug }: { invitations: AccountInvitation[]; requests: AccountRequest[]; initialSlug: string | null; unreadReplies: number }) {
  const { lang, t } = useLang();
  const router = useRouter();
  const [slug, setSlug] = useState(initialSlug ?? invitations[0]?.slug ?? "");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const label = (s: string) => {
    const i = invitations.find((x) => x.slug === s);
    return i ? `${[i.data.name1, i.data.name2].filter(Boolean).join(" & ")} — ${i.data.title}` : t("General", "عمومی");
  };

  async function send(e: React.FormEvent) {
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
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <form onSubmit={send} className="glass h-fit space-y-4 rounded-3xl p-6">
        <div>
          <div className="font-semibold text-white">{t("Need a change or help?", "کوئی تبدیلی یا مدد چاہیے؟")}</div>
          <p className="mt-1 text-xs text-white/50">
            {t(
              "You can edit names, dates, venues and design yourself with “Edit & manage”. For anything else — a custom change, a new design idea or a problem — write to us here.",
              "نام، تاریخ، جگہ اور ڈیزائن آپ خود ”ترمیم اور انتظام“ سے بدل سکتے ہیں۔ اس کے علاوہ کوئی خاص تبدیلی، نیا خیال یا مسئلہ ہو تو یہاں لکھیں۔",
            )}
          </p>
        </div>
        <div>
          <label className="label">{t("About", "کس بارے میں")}</label>
          <select className="input" value={slug} onChange={(e) => setSlug(e.target.value)}>
            <option value="">{t("General question", "عمومی سوال")}</option>
            {invitations.map((i) => (
              <option key={i.slug} value={i.slug}>
                {label(i.slug)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">{t("What would you like to change?", "آپ کیا تبدیل کروانا چاہتے ہیں؟")}</label>
          <textarea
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
          {state === "sending" ? t("Sending…", "بھیجا جا رہا ہے…") : t("Send request", "درخواست بھیجیں")}
        </button>
      </form>

      <div className="space-y-3">
        <div className="font-semibold text-white">{t("Your requests", "آپ کی درخواستیں")}</div>
        {requests.length === 0 ? <p className="text-sm text-white/50">{t("No requests yet.", "ابھی کوئی درخواست نہیں۔")}</p> : null}
        {requests.map((r) => (
          <div key={r.id} className="glass rounded-2xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="text-xs text-white/50">{r.kind === "design" ? `🎨 ${t("Custom design request", "خصوصی ڈیزائن کی درخواست")}` : r.invitationSlug ? label(r.invitationSlug) : t("General", "عمومی")}</div>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] ${r.status === "open" ? "bg-amber-500/15 text-amber-300" : "bg-emerald-500/15 text-emerald-300"}`}>
                {r.status === "open" ? t("In progress", "زیرِ کارروائی") : t("Done", "مکمل")}
              </span>
            </div>
            <p dir="auto" className="mt-2 whitespace-pre-line text-sm text-white/85">{r.message}</p>
            {r.reply ? (
              <div className="mt-3 rounded-xl border border-gold/30 bg-gold/10 p-3 text-sm">
                <div className="mb-1 text-xs font-semibold text-gold">{t("Reply from Best Invitation", "بیسٹ انویٹیشن کا جواب")}</div>
                <p dir="auto" className="whitespace-pre-line text-white/85">{r.reply}</p>
              </div>
            ) : null}
            <div className="mt-2 text-[11px] text-white/35">{new Date(r.createdAt).toLocaleString(lang === "ur" ? "ur-PK" : "en-GB")}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Profile({ me }: { me: PublicCustomer }) {
  const { t } = useLang();
  const router = useRouter();
  const [name, setName] = useState(me.name);
  const [phone, setPhone] = useState(me.phone);
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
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
    <form onSubmit={save} className="glass mt-6 max-w-xl space-y-4 rounded-3xl p-6">
      <div>
        <label className="label">{t("Name", "نام")}</label>
        <IconInput icon="user" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
      </div>
      <div>
        <label className="label">{t("Email", "ای میل")}</label>
        <IconInput icon="email" dir="ltr" className="opacity-60" value={me.email} disabled />
        {me.google ? <p className="mt-1 text-xs text-white/45">{t("Connected with Google ✓", "گوگل سے منسلک ✓")}</p> : null}
      </div>
      <div>
        <label className="label">{t("WhatsApp number", "واٹس ایپ نمبر")}</label>
        <IconInput icon="phone" dir="ltr" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03xx xxxxxxx" autoComplete="tel" />
      </div>
      <div className="rounded-2xl bg-white/5 p-4">
        <div className="mb-3 text-sm font-semibold text-white">{me.hasPassword ? t("Change password", "پاس ورڈ تبدیل کریں") : t("Set a password (optional)", "پاس ورڈ بنائیں (اختیاری)")}</div>
        {me.hasPassword ? (
          <IconInput icon="lock" wrapClassName="mb-3" dir="ltr" type="password" placeholder={t("Current password", "موجودہ پاس ورڈ")} value={currentPassword} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" showLabel={t("Show password", "پاس ورڈ دکھائیں")} hideLabel={t("Hide password", "پاس ورڈ چھپائیں")} />
        ) : null}
        <IconInput icon="key" dir="ltr" type="password" placeholder={t("New password", "نیا پاس ورڈ")} value={newPassword} onChange={(e) => setNew(e.target.value)} autoComplete="new-password" showLabel={t("Show password", "پاس ورڈ دکھائیں")} hideLabel={t("Hide password", "پاس ورڈ چھپائیں")} />
      </div>
      {msg ? <p className={`rounded-xl px-4 py-2 text-sm ${msg.ok ? "bg-emerald-500/15 text-emerald-200" : "bg-red-500/15 text-red-200"}`}>{msg.text}</p> : null}
      <button disabled={busy} className="btn-gold rounded-xl px-6 py-3 disabled:opacity-60">{busy ? t("Saving…", "محفوظ ہو رہا ہے…") : t("Save profile", "پروفائل محفوظ کریں")}</button>
    </form>
  );
}
