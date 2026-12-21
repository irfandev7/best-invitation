"use client";

import Link from "next/link";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { CoverPicker } from "./CoverPicker";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { InvitationCard } from "@/components/card/InvitationCard";
import { useShowMore } from "@/components/site/useShowMore";
import { useLang } from "@/components/i18n/LangProvider";
import { TiltCard } from "@/components/site/TiltCard";
import { getVisitorId } from "@/components/site/Tracker";
import { WhatsIcon } from "@/components/site/WhatsIcon";
import { createPlayer, MUSIC_LIBRARY, MUSIC_OPTIONS, musicLabel as trackLabel } from "@/lib/music";
import { catName, price, word } from "@/lib/i18n";
import { allFunctions, inviteShareText, whatsappShareUrl } from "@/lib/utils";
import { applyDesign, dataFromDraft, DETAILS_KEY, DRAFT_KEY } from "@/lib/design";
import { FunctionsEditor } from "./FunctionsEditor";
import { GuestManager } from "./GuestManager";
import { QrCode } from "./QrCode";
import { WishesManager } from "./WishesManager";
import { WordingPicker } from "./WordingPicker";

export const MY_KEY = "bi_my_invites";

export function saveMyInvite(i) {
  try {
    const list = JSON.parse(localStorage.getItem(MY_KEY) || "[]");
    const next = [i, ...list.filter((x) => x.slug !== i.slug)];
    localStorage.setItem(MY_KEY, JSON.stringify(next));
  } catch {}
}

export async function fileToDataUrl(file, max = 480, quality = 0.82) {
  const img = document.createElement("img");
  const url = URL.createObjectURL(file);
  await new Promise((res, rej) => {
    img.onload = res;
    img.onerror = rej;
    img.src = url;
  });
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return c.toDataURL("image/jpeg", quality);
}

export function Editor(props) {
  const { mode, category, templates, currency } = props;
  const router = useRouter();
  const { lang, t: tx } = useLang();
  const [templateId, setTemplateId] = useState(props.initialTemplateId);
  // The Design tab shows its card previews a few at a time (each one is a large SVG).
  const designs = useShowMore(templates, 18);
  const [data, setData] = useState(() => (mode === "create" ? { ...props.initialData, uiLang: lang } : props.initialData));
  const [guests, setGuests] = useState(props.guests ?? []);
  const [wishes, setWishes] = useState(props.wishes ?? []);
  const [ownerName, setOwnerName] = useState(props.owner?.name ?? "");
  const [ownerPhone, setOwnerPhone] = useState(props.owner?.phone ?? "");
  const [password, setPassword] = useState("");
  const [clearPassword, setClearPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(
    props.justCreated
      ? { type: "ok", text: tx("🎉 Your invitation is live! Share the link below, or add guests for personal links.", "🎉 آپ کا دعوت نامہ تیار ہے! نیچے سے لنک بھیجیں، یا ذاتی لنک کے لیے مہمان شامل کریں۔") }
      : null,
  );
  const [dirty, setDirty] = useState(false);
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState(mode === "edit" ? "share" : "details");
  const [previewing, setPreviewing] = useState(false);
  // ---- auto-save (edit mode): detail changes go live a moment after typing stops ----
  const [auto, setAuto] = useState({ state: "idle" });
  const savedJson = useRef(JSON.stringify(props.initialData));
  const savedTemplate = useRef(props.initialTemplateId);
  const autoSeq = useRef(0);
  const player = useRef(null);
  const musicLabel = useMusicLabel();

  const template = useMemo(() => templates.find((t) => t.id === templateId) ?? templates[0], [templates, templateId]);
  // With "Design your own card" the customer's design is drawn over the base template.
  const designed = useMemo(() => applyDesign(template, data.design), [template, data.design]);
  const plainData = useMemo(() => (data.design ? { ...data, design: undefined } : data), [data]);

  // Coming from the designer (/design): pick up the saved choices once, plus anything the
  // customer already typed here before going back to change the design.
  const fromDesign = mode === "create" && !!props.fromDesign;
  const restored = useRef(false);
  useEffect(() => {
    if (!fromDesign) return;
    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      const saved = JSON.parse(localStorage.getItem(DETAILS_KEY) || "null");
      const typed = saved?.categoryId === category.id ? saved : null;
      if (typed?.ownerName) setOwnerName(typed.ownerName);
      if (typed?.ownerPhone) setOwnerPhone(typed.ownerPhone);
      if (draft?.categoryId === category.id) setData((d) => dataFromDraft(typed?.data ? { ...d, ...typed.data } : d, draft));
      else if (typed?.data) setData((d) => ({ ...d, ...typed.data }));
    } catch {}
    restored.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep what is typed on this page, so going back to the designer loses nothing.
  useEffect(() => {
    if (!fromDesign || !restored.current) return;
    const id = setTimeout(() => {
      const keep = { categoryId: category.id, ownerName, ownerPhone, data: { ...data, design: undefined, cover: undefined, music: undefined, coverSound: undefined } };
      try {
        localStorage.setItem(DETAILS_KEY, JSON.stringify(keep));
      } catch {
        // Photos can be too big for the browser's storage: keep the rest without them.
        try {
          localStorage.setItem(DETAILS_KEY, JSON.stringify({ ...keep, data: { ...keep.data, gallery: [], photoUrl: "" } }));
        } catch {}
      }
    }, 400);
    return () => clearTimeout(id);
  }, [fromDesign, data, ownerName, ownerPhone, category.id]);

  function backToDesign() {
    setDirty(false);
    router.push("/design?back=1");
  }
  const f = category.fields;
  const link = props.slug ? `${props.siteUrl}/i/${props.slug}` : "";
  // Paid for on its own, or included in the owner's running plan.
  const covered = !!props.paid || !!props.planActive;
  const needsPayment = mode === "edit" && template.price > 0 && !covered;
  const inPlan = mode === "edit" && template.price > 0 && !props.paid && !!props.planActive;
  const hasPassword = (data.passwordHash === "set" && !clearPassword) || !!password;
  const customMusic = /^https:\/\//.test(data.music);
  const [musicUrl, setMusicUrl] = useState(customMusic ? data.music : "");

  useEffect(() => {
    if (!dirty) return;
    const h = (e) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  useEffect(() => () => player.current?.stop(), []);

  // Tell analytics which customer this visitor is (owner of this invitation).
  useEffect(() => {
    if (mode !== "edit" || !props.slug || !props.token) return;
    const vid = getVisitorId();
    if (!vid) return;
    const t = setTimeout(() => {
      fetch("/api/track", { method: "POST", body: JSON.stringify({ type: "identify", vid, slug: props.slug, token: props.token }) }).catch(() => {});
    }, 1500);
    return () => clearTimeout(t);
  }, [mode, props.slug, props.token]);

  function set(k, v) {
    setData((d) => ({ ...d, [k]: v }));
    setDirty(true);
  }

  // Auto-save: card details save on their own ~1s after the last change, so the guest link
  // updates without pressing Save. Design and password changes still need the Save button
  // (switching to a pricier design affects payment, and a half-typed password must not be saved).
  useEffect(() => {
    if (mode !== "edit" || !props.slug || !props.token) return;
    const json = JSON.stringify(data);
    if (json === savedJson.current) return;
    const valid = !!data.name1.trim() && !!data.date && !!data.venue.trim() && !data.functions.some((fn) => !fn.name.trim());
    if (!valid) {
      setAuto({ state: "invalid" });
      return;
    }
    const seq = ++autoSeq.current;
    const id = setTimeout(async () => {
      setAuto({ state: "saving" });
      try {
        const res = await fetch(`/api/invitations/${props.slug}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: props.token, data, templateId: savedTemplate.current }),
        });
        if (!res.ok) throw new Error();
        savedJson.current = json;
        if (seq === autoSeq.current) {
          setAuto({ state: "saved", at: Date.now() });
          setDirty(templateId !== savedTemplate.current || !!password || clearPassword);
        }
      } catch {
        if (seq === autoSeq.current) setAuto({ state: "error" });
      }
    }, 1100);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  function togglePreview() {
    if (previewing) {
      player.current?.stop();
      player.current = null;
      setPreviewing(false);
    } else {
      player.current = createPlayer(data.music);
      player.current?.start();
      setPreviewing(!!player.current);
    }
  }

  async function submit() {
    setMsg(null);
    if (!data.name1.trim() || !data.date || !data.venue.trim()) {
      setMsg({ type: "err", text: tx(`Please fill ${f.name1Label}, plus the date and venue of the first function.`, `براہ کرم ${word(lang, f.name1Label)}، اور پہلے فنکشن کی تاریخ اور جگہ لکھیں۔`) });
      setTab("details");
      return;
    }
    if (data.functions.some((fn) => !fn.name.trim())) {
      setMsg({ type: "err", text: tx("Please give every function a name (e.g. Mehndi), or remove the empty one.", "ہر فنکشن کا نام لکھیں (مثلاً مہندی)، یا خالی فنکشن ہٹا دیں۔") });
      setTab("details");
      return;
    }
    if (mode === "create" && (!ownerName.trim() || ownerPhone.replace(/\D/g, "").length < 10)) {
      setMsg({ type: "err", text: tx("Please enter your name and a valid WhatsApp number (in 'Your info').", "براہ کرم ’آپ کی معلومات‘ میں اپنا نام اور درست واٹس ایپ نمبر لکھیں۔") });
      setTab("details");
      return;
    }
    setSaving(true);
    try {
      if (mode === "create") {
        const res = await fetch("/api/invitations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ templateId, categoryId: category.id, data, ownerName, ownerPhone, password, vid: getVisitorId() }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to create");
        saveMyInvite({
          slug: json.slug,
          token: json.editToken,
          title: data.title,
          names: [data.name1, data.name2].filter(Boolean).join(" & "),
          createdAt: new Date().toISOString(),
        });
        try {
          if (data.design) {
            localStorage.removeItem(DRAFT_KEY);
            localStorage.removeItem(DETAILS_KEY);
          }
        } catch {}
        setDirty(false);
        router.push(`/edit/${json.slug}?token=${json.editToken}&new=1`);
      } else {
        const res = await fetch(`/api/invitations/${props.slug}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: props.token, data, templateId, password, clearPassword }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to save");
        savedJson.current = JSON.stringify(data);
        savedTemplate.current = templateId;
        setAuto({ state: "saved", at: Date.now() });
        setDirty(false);
        if (password) set("passwordHash", "set");
        if (clearPassword) set("passwordHash", "");
        setPassword("");
        setClearPassword(false);
        setDirty(false);
        saveMyInvite({
          slug: props.slug,
          token: props.token,
          title: data.title,
          names: [data.name1, data.name2].filter(Boolean).join(" & "),
          createdAt: new Date().toISOString(),
        });
        setMsg({ type: "ok", text: tx("✅ Saved! Everyone with your link now sees the updated invitation.", "✅ محفوظ ہو گیا! اب لنک والے سب مہمان نیا کارڈ دیکھیں گے۔") });
        router.refresh();
      }
    } catch (e) {
      setMsg({ type: "err", text: e.message });
    } finally {
      setSaving(false);
    }
  }

  const rsvps = props.rsvps ?? [];
  const fns = allFunctions(data);
  const pendingWishes = wishes.filter((w) => !w.approved).length;
  // A custom design was made in the designer, so its design and cover are changed there, not here.
  const tabs = mode === "edit" ? ["share", "guests", "wishes", "details", "design", "cover"] : fromDesign && data.design ? ["details"] : ["details", "design", "cover"];
  const tabLabel = {
    share: tx("Share", "شیئر"),
    guests: tx("Guests & RSVPs", "مہمان اور جوابات"),
    wishes: `${tx("Duas", "دعائیں")}${pendingWishes ? ` (${pendingWishes})` : ""}`,
    details: tx("Details", "تفصیلات"),
    design: tx("Design", "ڈیزائن"),
    cover: tx("Cover & opening", "کور اور کھلنا"),
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-5 pb-16 pt-28 lg:grid-cols-[1fr_420px]">
      {/* FORM */}
      <div className="order-2 min-w-0 lg:order-1">
        <div className="mb-6">
          <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            {mode === "create" ? tx("Step 3 of 3 • Fill the details", "تیسرا قدم • تفصیلات لکھیں") : tx("Manage invitation", "دعوت نامے کا انتظام")}
          </div>
          <h1 className="mt-2 font-display text-3xl text-white md:text-4xl">
            <CategoryIcon id={category.id} emoji={category.icon} color={category.color} className="me-2 inline-block h-[1em] w-[1em] align-[-0.12em]" />
            {data.design ? tx("Your own design", "آپ کا اپنا ڈیزائن") : template.name}
          </h1>
          <div className="mt-1 text-sm text-white/50">
            {catName(lang, category)} • {price(lang, template.price, currency)} • {tx(`${fns.length} function${fns.length > 1 ? "s" : ""}`, `${fns.length} فنکشن`)}
          </div>
          {mode === "edit" ? <AutoSaveStatus auto={auto} pendingDesign={templateId !== savedTemplate.current || !!password || clearPassword} /> : null}
        </div>

        {fromDesign ? (
          <button
            type="button"
            onClick={backToDesign}
            className="group glass mb-5 flex w-full items-center gap-4 rounded-2xl p-3 pe-4 text-start transition hover:-translate-y-0.5 hover:border-gold/50"
          >
            {/* the arrow points back (left in English, right in Urdu) */}
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold/10 text-gold transition group-hover:bg-gold group-hover:text-snow">
              <svg viewBox="0 0 24 24" className="h-5 w-5 transition-transform group-hover:-translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-white">{tx("Back to your design", "اپنے ڈیزائن پر واپس جائیں")}</span>
              <span className="mt-0.5 flex items-start gap-1.5 text-xs leading-snug text-white/55">
                <svg viewBox="0 0 24 24" className="mt-px h-3.5 w-3.5 shrink-0 text-emerald-600" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
                <span>{tx("Change the look anytime. Everything you typed here stays saved.", "جب چاہیں ڈیزائن بدلیں۔ یہاں لکھا سب محفوظ رہے گا۔")}</span>
              </span>
            </span>
            {data.design?.colors ? (
              <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-white/5 py-1.5 pe-3 ps-1.5 sm:flex" aria-hidden="true">
                <span className="flex -space-x-1.5 rtl:space-x-reverse">
                  {[data.design.colors.bg, data.design.colors.primary, data.design.colors.accent].map((c, i) => (
                    <span key={i} className="h-5 w-5 rounded-full ring-2 ring-white" style={{ background: c }} />
                  ))}
                </span>
                <span className="text-xs font-medium text-gold">{tx("Edit design", "ڈیزائن بدلیں")}</span>
              </span>
            ) : null}
          </button>
        ) : null}

        {tabs.length > 1 ? (
        <div className="scrollbar-thin mb-5 flex gap-1 overflow-x-auto rounded-xl bg-white/5 p-1">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition ${tab === t ? "bg-gold font-semibold text-ink" : "text-white/70 hover:text-white"}`}
            >
              {tabLabel[t]}
            </button>
          ))}
        </div>
        ) : null}

        {msg ? (
          <div className={`mb-5 rounded-xl px-4 py-3 text-sm ${msg.type === "ok" ? "bg-emerald-500/15 text-emerald-200" : "bg-red-500/15 text-red-200"}`}>
            {msg.text}
          </div>
        ) : null}

        {/* ---------------- SHARE ---------------- */}
        {tab === "share" && mode === "edit" ? (
          <div className="space-y-5">
            <div className="glass rounded-2xl p-5">
              <div className="label">{tx("Your invitation link", "آپ کے دعوت نامے کا لنک")}</div>
              <div className="flex gap-2">
                <input dir="ltr" className="input font-mono text-sm" readOnly value={link} onFocus={(e) => e.target.select()} />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(link);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="btn-ghost shrink-0 rounded-xl px-4 text-sm text-white"
                >
                  {copied ? tx("Copied!", "کاپی ہو گیا!") : tx("Copy", "کاپی")}
                </button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <a
                  href={whatsappShareUrl(inviteShareText(data, link))}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 font-semibold text-snow transition hover:brightness-110"
                >
                  <WhatsIcon /> {tx("Send on WhatsApp", "واٹس ایپ پر بھیجیں")}
                </a>
                <Link href={`/i/${props.slug}`} target="_blank" className="btn-ghost flex items-center justify-center rounded-xl px-4 py-3 text-white">
                  {tx("Open invitation ↗", "دعوت نامہ کھولیں ↗")}
                </Link>
              </div>
              {data.privacy === "personal" ? (
                <p className="mt-4 rounded-xl bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                  {tx("🔒 Personal-links-only mode is on: this general link won't open the card. Send each family their personal link from the", "🔒 صرف ذاتی لنک والا موڈ آن ہے: یہ عام لنک کارڈ نہیں کھولے گا۔ ہر خاندان کو ان کا ذاتی لنک")}
                  <button className="mx-1 underline" onClick={() => setTab("guests")}>{tx("Guests", "مہمان")}</button>
                  {tx("tab.", "ٹیب سے بھیجیں۔")}
                </p>
              ) : null}
              <p className="mt-4 text-xs text-white/50">
                {tx(
                  "💡 Bookmark this page, it is your private edit link. Any change you save instantly updates the same link for all your guests.",
                  "💡 یہ صفحہ محفوظ کر لیں، یہ آپ کا ذاتی ایڈٹ لنک ہے۔ جو تبدیلی محفوظ کریں گے وہ فوراً سب مہمانوں کے لنک پر نظر آئے گی۔",
                )}
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
              <div className="glass rounded-2xl p-5">
                <div className="mb-3 font-semibold text-white">{tx("At a glance", "ایک نظر میں")}</div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <Stat label={tx("Views", "دیکھا گیا")} value={props.views ?? 0} />
                  <Stat label={tx("Families replied", "جواب دینے والے خاندان")} value={rsvps.length} />
                  <Stat label={tx("Guests on list", "فہرست میں مہمان")} value={guests.length} />
                  <Stat label={tx("Opened (personal)", "ذاتی لنک کھولے")} value={guests.filter((g) => g.openedAt).length} />
                </div>
                <button onClick={() => setTab("guests")} className="mt-4 text-sm text-gold underline">{tx("See headcount per function →", "ہر فنکشن کی گنتی دیکھیں ←")}</button>
              </div>
              <div className="glass rounded-2xl p-5">
                <QrCode value={link} size={170} filename={`invitation-${props.slug}-qr.png`} />
              </div>
            </div>

            {needsPayment ? (
              <div className="rounded-2xl border border-gold/40 bg-gold/10 p-5">
                <div className="font-semibold text-gold">{tx("Remove the preview watermark", "پریویو کا نشان ہٹائیں")}</div>
                <p className="mt-1 text-sm text-white/70">
                  {tx(
                    `This is a premium design (${price(lang, template.price, currency)}). Pay via JazzCash / EasyPaisa / bank transfer and send us the receipt on WhatsApp, we'll activate it within minutes.`,
                    `یہ پریمیم ڈیزائن ہے (${price(lang, template.price, currency)})۔ جاز کیش / ایزی پیسہ / بینک ٹرانسفر سے ادائیگی کریں اور رسید واٹس ایپ پر بھیجیں، ہم چند منٹوں میں فعال کر دیں گے۔`,
                  )}
                </p>
                <a
                  className="btn-gold mt-4 inline-block rounded-full px-5 py-2.5 text-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={whatsappShareUrl(
                    `Assalam o Alaikum! I want to activate my invitation.\nCode: ${props.slug}\nTemplate: ${template.name}\nAmount: ${price("en", template.price, currency)}`,
                    props.adminWhatsapp,
                  )}
                >
                  {tx("Pay & activate on WhatsApp", "واٹس ایپ پر ادائیگی اور فعال کریں")}
                </a>
              </div>
            ) : null}
            {inPlan ? (
              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5">
                <div className="font-semibold text-emerald-300">{tx("Included in your plan", "آپ کے پلان میں شامل")}</div>
                <p className="mt-1 text-sm text-white/70">
                  {tx(
                    "This premium design needs no separate payment while your plan is running, your guests see it without the preview mark.",
                    "جب تک آپ کا پلان چل رہا ہے اس پریمیم ڈیزائن کی الگ ادائیگی نہیں، مہمانوں کو یہ پریویو کے نشان کے بغیر نظر آتا ہے۔",
                  )}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* ---------------- GUESTS ---------------- */}
        {tab === "guests" && mode === "edit" ? (
          <GuestManager slug={props.slug} token={props.token} siteUrl={props.siteUrl} data={data} guests={guests} rsvps={rsvps} onGuests={setGuests} />
        ) : null}

        {/* ---------------- WISHES ---------------- */}
        {tab === "wishes" && mode === "edit" ? <WishesManager slug={props.slug} token={props.token} wishes={wishes} onWishes={setWishes} /> : null}

        {/* ---------------- DETAILS ---------------- */}
        {tab === "details" ? (
          <div className="space-y-5">
            <Section title={tx("✍️ Card wording", "✍️ کارڈ کی عبارت")} sub={tx("Ready-made text in English, اردو and Roman Urdu, tap to use, then edit freely.", "انگریزی، اردو اور رومن اردو میں تیار عبارت، ٹیپ کر کے لگائیں، پھر جیسے چاہیں بدلیں۔")}>
              <WordingPicker
                categoryId={category.id}
                onApply={(w) => {
                  set("quote", w.quote);
                  set("hostLine", w.hostLine);
                  set("message", w.message);
                }}
              />
            </Section>

            <Section title={tx("Names & headline", "نام اور عنوان")}>
              <Field label={tx("Top line / Quote", "اوپر کی سطر")} value={data.quote} onChange={(v) => set("quote", v)} placeholder={tx("e.g. Bismillah / Save the Date", "مثلاً بسم اللہ")} />
              <Field label={tx("Host line", "میزبان کی سطر")} value={data.hostLine} onChange={(v) => set("hostLine", v)} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={word(lang, f.name1Label) + " *"} value={data.name1} onChange={(v) => set("name1", v)} />
                {f.name2Label ? <Field label={word(lang, f.name2Label)} value={data.name2} onChange={(v) => set("name2", v)} /> : null}
              </div>
              <Field label={tx("Card title", "کارڈ کا عنوان")} value={data.title} onChange={(v) => set("title", v)} />
            </Section>

            <Section title={tx("📅 Functions, dates & venues", "📅 فنکشن، تاریخیں اور جگہیں")} sub={tx("Mayun, Mehndi, Barat, Walima… each with its own date, venue, dress code and RSVP.", "مایوں، مہندی، بارات، ولیمہ… ہر ایک کی اپنی تاریخ، جگہ، ڈریس کوڈ اور جواب۔")}>
              <FunctionsEditor data={data} set={set} />
              <Check checked={data.showMap !== false} onChange={(v) => set("showMap", v)} label={tx("📍 Show the venue on a live map card", "📍 جگہ کو نقشے والے کارڈ پر دکھائیں")} />
            </Section>

            <Section title={tx("Message, photo & gallery", "پیغام، تصویر اور گیلری")}>
              <div>
                <label className="label">{tx("Message", "پیغام")}</label>
                <textarea dir="auto" className="input min-h-24" value={data.message} onChange={(e) => set("message", e.target.value)} />
              </div>
              <div>
                <label className="label">{tx("Card photo (optional)", "کارڈ کی تصویر (اختیاری)")}</label>
                <div className="flex items-center gap-3">
                  {data.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={data.photoUrl} alt="" className="h-14 w-14 rounded-full object-cover ring-2 ring-gold" />
                  ) : null}
                  <label className="btn-ghost cursor-pointer rounded-xl px-4 py-2 text-sm text-white">
                    {tx("Upload photo", "تصویر لگائیں")}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) set("photoUrl", await fileToDataUrl(file));
                      }}
                    />
                  </label>
                  {data.photoUrl ? (
                    <button className="text-sm text-red-300" onClick={() => set("photoUrl", "")}>
                      {tx("Remove", "ہٹائیں")}
                    </button>
                  ) : null}
                </div>
              </div>
              <div>
                <label className="label">{tx("Photo gallery / pre-wedding shoot (up to 8, optional)", "تصاویر / پری ویڈنگ شوٹ (8 تک، اختیاری)")}</label>
                <input
                  dir="auto"
                  className="input mb-2"
                  value={data.galleryTitle ?? ""}
                  onChange={(e) => set("galleryTitle", e.target.value)}
                  placeholder={data.name2 ? tx("Heading, e.g. Pre-wedding shoot / Our story", "عنوان، مثلاً پری ویڈنگ شوٹ") : tx("Heading, e.g. Gallery", "عنوان، مثلاً تصاویر")}
                />
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {data.gallery.map((src, i) => (
                    <div key={i} className="group relative aspect-square overflow-hidden rounded-lg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => set("gallery", data.gallery.filter((_, k) => k !== i))}
                        aria-label={tx("Remove photo", "تصویر ہٹائیں")}
                        className="absolute end-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/70 text-xs text-snow"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  {data.gallery.length < 8 ? (
                    <label className="grid aspect-square cursor-pointer place-items-center rounded-lg border border-dashed border-white/20 text-2xl text-white/40 hover:border-gold hover:text-gold">
                      +
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={async (e) => {
                          const files = Array.from(e.target.files ?? []).slice(0, 8 - data.gallery.length);
                          const imgs = await Promise.all(files.map((file) => fileToDataUrl(file, 900, 0.78)));
                          set("gallery", [...data.gallery, ...imgs]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  ) : null}
                </div>
              </div>
            </Section>

            <Section title={tx("🎵 Background music", "🎵 پس منظر موسیقی")} sub={tx("Plays softly when guests open the card; they can mute it anytime.", "مہمان کارڈ کھولیں تو آہستہ بجتی ہے؛ وہ جب چاہیں بند کر سکتے ہیں۔")}>
              <div className="grid gap-2 sm:grid-cols-2">
                {MUSIC_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      player.current?.stop();
                      setPreviewing(false);
                      set("music", m.id);
                      setMusicUrl("");
                    }}
                    className={`rounded-xl px-4 py-3 text-left text-sm transition ${data.music === m.id ? "bg-gold font-semibold text-ink" : "bg-white/5 text-white/80 hover:bg-white/10"}`}
                  >
                    {musicLabel(m.id, m.label)}
                  </button>
                ))}
              </div>
              <Field
                label={tx("Or your own song (https link to an .mp3 you have rights to)", "یا اپنا گانا (کسی mp3 کا https لنک جس کے آپ کو حقوق حاصل ہوں)")}
                value={musicUrl}
                placeholder="https://…/song.mp3"
                onChange={(v) => {
                  // Typed text stays in the box; the song only changes once it is a full https link.
                  setMusicUrl(v);
                  const url = v.trim();
                  if (!url) set("music", "none");
                  else if (/^https:\/\/\S+$/.test(url)) set("music", url);
                }}
              />
              {MUSIC_LIBRARY.some((m) => m.id === data.music) ? (
                <div className="rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-ink">
                  ♪ {trackLabel(data.music, lang)} <span className="font-normal opacity-70">- {tx("from your design", "آپ کے ڈیزائن سے")}</span>
                </div>
              ) : null}
              {data.music !== "none" ? (
                <button type="button" onClick={togglePreview} className="btn-ghost rounded-full px-4 py-2 text-sm text-white">
                  {previewing ? tx("⏸ Stop preview", "⏸ روکیں") : tx("▶ Preview music", "▶ موسیقی سنیں")}
                </button>
              ) : null}
            </Section>

            <Section title={tx("Contact, RSVP & duas", "رابطہ، جوابات اور دعائیں")}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={tx("Contact person", "رابطہ کار")} value={data.contactName} onChange={(v) => set("contactName", v)} />
                <Field label={tx("Contact phone", "رابطہ نمبر")} value={data.contactPhone} onChange={(v) => set("contactPhone", v)} placeholder="03xx xxxxxxx" />
              </div>
              <Check checked={data.rsvpEnabled} onChange={(v) => set("rsvpEnabled", v)} label={tx("Let guests RSVP (headcount for every function)", "مہمانوں کو جواب دینے دیں (ہر فنکشن کی گنتی)")} />
              <Check checked={data.wishesEnabled} onChange={(v) => set("wishesEnabled", v)} label={tx("Let guests leave duas & wishes (shown after you approve)", "مہمانوں کو دعائیں لکھنے دیں (آپ کی منظوری کے بعد نظر آئیں گی)")} />
              <div>
                <div className="label">{tx("Language of the invitation page (buttons & labels)", "دعوت نامے کے صفحے کی زبان (بٹن اور عنوانات)")}</div>
                <div className="flex gap-2">
                  {["en", "ur"].map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => set("uiLang", l)}
                      className={`flex-1 rounded-xl px-4 py-2.5 text-sm transition ${data.uiLang === l ? "bg-gold font-semibold text-ink" : "bg-white/5 text-white/80 hover:bg-white/10"}`}
                    >
                      {l === "en" ? "English" : "اردو"}
                    </button>
                  ))}
                </div>
                <p className="mt-1 text-xs text-white/45">{tx("Guests can still switch language on the page.", "مہمان صفحے پر زبان بدل بھی سکتے ہیں۔")}</p>
              </div>
            </Section>

            <Section title={tx("🔒 Privacy", "🔒 پرائیویسی")} sub={tx("Invitations are always hidden from Google.", "دعوت نامے ہمیشہ گوگل سے پوشیدہ رہتے ہیں۔")}>
              <div className="grid gap-2 sm:grid-cols-2">
                {
                  [
                    ["public", tx("Anyone with the link", "لنک والا ہر شخص"), tx("Share one link in family groups.", "خاندانی گروپوں میں ایک لنک بھیجیں۔")],
                    ["personal", tx("Personal links only", "صرف ذاتی لنک"), tx("Only families on your guest list can open it.", "صرف آپ کی فہرست والے خاندان کھول سکیں گے۔")],
                  ]
                .map(([v, t, d]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => set("privacy", v)}
                    className={`rounded-xl p-4 text-left transition ${data.privacy === v ? "bg-gold/15 ring-1 ring-gold" : "bg-white/5 hover:bg-white/10"}`}
                  >
                    <div className={`text-sm font-semibold ${data.privacy === v ? "text-gold" : "text-white"}`}>{t}</div>
                    <div className="mt-1 text-xs text-white/55">{d}</div>
                  </button>
                ))}
              </div>
              <div>
                <label className="label">{tx("Password", "پاس ورڈ")} {hasPassword ? tx("(set ✓)", "(لگا ہوا ✓)") : tx("(optional)", "(اختیاری)")}</label>
                <div className="flex gap-2">
                  <input
                    className="input"
                    type="text"
                    autoComplete="off"
                    placeholder={hasPassword ? tx("Type a new password to change it", "بدلنے کے لیے نیا پاس ورڈ لکھیں") : tx("Leave empty for no password", "پاس ورڈ نہیں چاہیے تو خالی چھوڑ دیں")}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setClearPassword(false);
                      setDirty(true);
                    }}
                  />
                  {data.passwordHash === "set" && !clearPassword ? (
                    <button
                      type="button"
                      className="shrink-0 rounded-xl bg-red-500/10 px-3 text-xs text-red-300"
                      onClick={() => {
                        setClearPassword(true);
                        setPassword("");
                        setDirty(true);
                      }}
                    >
                      {tx("Remove", "ہٹائیں")}
                    </button>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-white/45">{tx("Personal guest links open without the password.", "ذاتی لنک پاس ورڈ کے بغیر کھلتے ہیں۔")}</p>
              </div>
            </Section>

            {mode === "create" ? (
              <Section title={tx("Your info (private)", "آپ کی معلومات (خفیہ)")} sub={tx("Used only to help you recover your invitation & for activation.", "صرف دعوت نامہ واپس حاصل کرنے اور فعال کرنے کے لیے۔")}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={tx("Your name *", "آپ کا نام *")} value={ownerName} onChange={setOwnerName} />
                  <Field label={tx("Your WhatsApp number *", "آپ کا واٹس ایپ نمبر *")} value={ownerPhone} onChange={setOwnerPhone} placeholder="03xx xxxxxxx" />
                </div>
              </Section>
            ) : null}
          </div>
        ) : null}

        {/* ---------------- DESIGN ---------------- */}
        {tab === "design" ? (
          <>
            {data.design ? (
              <div className="mb-5 rounded-2xl border border-gold/40 bg-gold/10 p-5">
                <div className="font-semibold text-gold">{tx("✨ You are using your own design", "✨ آپ اپنا ڈیزائن استعمال کر رہے ہیں")}</div>
                <p className="mt-1 text-sm text-white/70">
                  {tx(
                    "Made in “Design your own card”. To change it, start a new design; picking a ready-made design below replaces it.",
                    "یہ ’اپنا کارڈ خود ڈیزائن کریں‘ میں بنا ہے۔ بدلنے کے لیے نیا ڈیزائن بنائیں؛ نیچے سے تیار ڈیزائن چننے پر یہ ہٹ جائے گا۔",
                  )}
                </p>
                <Link href="/design" className="btn-ghost mt-3 inline-block rounded-full px-4 py-2 text-sm text-white">
                  {tx("Open the designer", "ڈیزائنر کھولیں")}
                </Link>
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {designs.visible.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setTemplateId(t.id);
                    if (data.design) set("design", undefined);
                    setDirty(true);
                  }}
                  className={`overflow-hidden rounded-xl text-left ring-2 transition ${t.id === templateId && !data.design ? "ring-gold" : "ring-transparent hover:ring-white/30"}`}
                >
                  <InvitationCard template={t} data={plainData} />
                  <div className="flex items-center justify-between bg-white/5 px-3 py-2 text-xs">
                    <span className="truncate text-white">{t.name}</span>
                    <span className="shrink-0 text-gold">{price(lang, t.price, currency)}</span>
                  </div>
                </button>
              ))}
            </div>
            {designs.more ? (
              <div ref={designs.sentinel} className="mt-4 text-center">
                <button type="button" onClick={designs.showMore} className="btn-ghost rounded-full px-5 py-2 text-sm text-white/80">
                  {tx(`Show more designs (${designs.left} more)`, `مزید ڈیزائن دکھائیں (${designs.left} مزید)`)}
                </button>
              </div>
            ) : null}
          </>
        ) : null}

        {/* ---------------- COVER ---------------- */}
        {tab === "cover" ? <CoverPicker value={data.cover} onChange={(id) => set("cover", id)} sound={data.coverSound !== false} onSound={(on) => set("coverSound", on)} template={designed} data={data} /> : null}

        {tab === "details" || tab === "design" || tab === "cover" || dirty ? (
          <div className="sticky bottom-4 z-20 mt-8">
            <button onClick={submit} disabled={saving} className="btn-gold w-full rounded-2xl py-4 text-base disabled:opacity-60">
              {saving
                ? tx("Saving…", "محفوظ ہو رہا ہے…")
                : mode === "create"
                  ? tx("Create invitation & get link ✨", "دعوت نامہ بنائیں اور لنک لیں ✨")
                  : dirty
                    ? tx("Save changes, update everyone's link", "تبدیلیاں محفوظ کریں، سب کا لنک اپ ڈیٹ کریں")
                    : tx("Save changes", "تبدیلیاں محفوظ کریں")}
            </button>
          </div>
        ) : null}
      </div>

      {/* PREVIEW */}
      <div className="order-1 lg:order-2">
        <div className="lg:sticky lg:top-24">
          <div className="mb-3 flex items-center justify-between text-xs uppercase tracking-widest text-white/50">
            <span>{tx("Live preview", "براہ راست پیش نظارہ")}</span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> {tx("updates as you type", "لکھتے ہی بدلتا ہے")}
            </span>
          </div>
          <TiltCard max={8} className="mx-auto max-w-[380px] lg:max-w-none">
            <div className="overflow-hidden rounded-2xl card-shadow">
              <InvitationCard template={template} data={data} watermark={template.price > 0 && !covered} />
            </div>
          </TiltCard>
        </div>
      </div>
    </div>
  );
}

function useMusicLabel() {
  const { t } = useLang();
  return (id, fallback) =>
    ({ none: t("No music", "موسیقی نہیں"), musicbox: t("Music box lullaby", "میوزک باکس لوری"), chimes: t("Soft wind chimes", "ہلکی گھنٹیاں"), sitar: t("Sitar & tanpura (desi)", "ستار اور تانپورہ (دیسی)") })[id] ?? fallback;
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-white/5 p-3">
      <div className="text-xl font-semibold text-gold">{value}</div>
      <div className="text-xs text-white/50">{label}</div>
    </div>
  );
}

function Section({ title, sub, children }) {
  return (
    <div className="glass space-y-4 rounded-2xl p-5">
      <div>
        <div className="font-semibold text-white">{title}</div>
        {sub ? <div className="mt-0.5 text-xs text-white/50">{sub}</div> : null}
      </div>
      {children}
    </div>
  );
}

function Check({ checked, onChange, label }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm text-white/80">
      <input type="checkbox" className="h-4 w-4 accent-[#556b2f]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} dir="auto" className="input" type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

/** Small "live" indicator for auto-save in the editor. */
function AutoSaveStatus({ auto, pendingDesign }) {
  const { t } = useLang();
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 5000);
    return () => clearInterval(id);
  }, []);
  const ago = auto.at ? Math.max(1, Math.round((Date.now() - auto.at) / 1000)) : 0;
  const view =
    auto.state === "saving"
      ? { dot: "bg-amber-400 animate-pulse", text: t("Saving… guests will see it in a moment", "محفوظ ہو رہا ہے… مہمانوں کو ابھی نظر آئے گا") }
      : auto.state === "saved"
        ? { dot: "bg-emerald-400", text: ago < 60 ? t(`Live ✓, link updated ${ago}s ago`, `لائیو ✓، لنک ${ago} سیکنڈ پہلے اپ ڈیٹ ہوا`) : t("Live ✓, link is up to date", "لائیو ✓، لنک تازہ ہے") }
        : auto.state === "invalid"
          ? { dot: "bg-amber-400", text: t("Fill name, date & venue to update the link", "لنک اپ ڈیٹ کرنے کے لیے نام، تاریخ اور جگہ لکھیں") }
          : auto.state === "error"
            ? { dot: "bg-red-400", text: t("Couldn't auto-save, press Save", "خودکار محفوظ نہیں ہو سکا، محفوظ کریں دبائیں") }
            : { dot: "bg-emerald-400", text: t("Live, changes save automatically", "لائیو، تبدیلیاں خود محفوظ ہوتی ہیں") };
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
      <span className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-white/75">
        <span className={`h-2 w-2 rounded-full ${view.dot}`} />
        {view.text}
      </span>
      {pendingDesign ? (
        <span className="rounded-full bg-gold/15 px-3 py-1.5 text-gold">{t("New design / password: press Save to apply", "نیا ڈیزائن / پاس ورڈ: لاگو کرنے کے لیے محفوظ کریں دبائیں")}</span>
      ) : null}
    </div>
  );
}
