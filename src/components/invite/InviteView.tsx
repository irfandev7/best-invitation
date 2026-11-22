"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LineIcon } from "./LineIcon";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { Aura, Burst, CardMagic, FallingPetals, FlipNumber, NamesHero, ScrollHint } from "./Celebration";
import { playOpeningSound } from "@/lib/coverSounds";
import { CoverOpener } from "@/components/cover/CoverOpener";
import { coverPalette, getCover, OPEN_MS } from "@/lib/covers";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { InvitationCard } from "@/components/card/InvitationCard";
import { TiltCard } from "@/components/site/TiltCard";
import { WhatsIcon } from "@/components/site/WhatsIcon";
import { longDate, makeT, word, type Lang, type T } from "@/lib/i18n";
import { createPlayer, type Player } from "@/lib/music";
import type { EventFunction, Palette, PublicInvitation, Template } from "@/lib/types";
import { allFunctions, formatTime, hasUrdu, inviteShareText, mapsUrl, whatsappShareUrl } from "@/lib/utils";

export type GuestInfo = { code: string; name: string; functionIds: string[]; maxPeople: number } | null;

function useCountdown(date: string, time: string) {
  const target = useMemo(() => new Date(`${date}T${time || "00:00"}:00`).getTime(), [date, time]);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now === null || isNaN(target)) return null;
  const diff = Math.max(0, target - now);
  return {
    done: diff === 0,
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff / 3600000) % 24),
    m: Math.floor((diff / 60000) % 60),
    s: Math.floor((diff / 1000) % 60),
  };
}

function gcalUrl(title: string, fn: EventFunction, details: string) {
  const start = `${fn.date.replace(/-/g, "")}T${(fn.time || "19:00").replace(":", "")}00`;
  const endDate = new Date(`${fn.date}T${fn.time || "19:00"}:00`);
  endDate.setHours(endDate.getHours() + 3);
  const pad = (n: number) => String(n).padStart(2, "0");
  const end = `${endDate.getFullYear()}${pad(endDate.getMonth() + 1)}${pad(endDate.getDate())}T${pad(endDate.getHours())}${pad(endDate.getMinutes())}00`;
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${start}/${end}`,
    details,
    location: [fn.venue, fn.address].filter(Boolean).join(", "),
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function InviteView({
  invitation,
  template,
  categoryIcon,
  categoryId,
  categoryColor,
  watermark,
  guest,
}: {
  invitation: PublicInvitation;
  template: Template;
  categoryIcon: string;
  categoryId: string;
  categoryColor: string;
  watermark: boolean;
  guest: GuestInfo;
}) {
  const router = useRouter();
  const [stage, setStage] = useState<"closed" | "opening" | "open">("closed");
  const [muted, setMuted] = useState(false);
  const [lang, setLang] = useState<Lang>(invitation.data.uiLang === "ur" ? "ur" : "en");
  const t = makeT(lang);
  const player = useRef<Player | null>(null);
  const p = template.palette;
  const d = invitation.data;
  const fns = allFunctions(d).filter((f) => !guest || guest.functionIds.includes(f.id));
  const first = fns.find((f) => f.date) ?? fns[0];
  // The card front shows the guest's first invited function and lists only their functions.
  const cardData = useMemo(() => {
    if (!guest || !first || (first.id === "main" && fns.length === allFunctions(d).length)) return d;
    return {
      ...d,
      mainFunctionName: first.name,
      date: first.date,
      time: first.time,
      venue: first.venue,
      address: first.address,
      mapUrl: first.mapUrl,
      dressCode: first.dressCode,
      functions: fns.filter((f) => f.id !== first.id),
    };
  }, [d, guest, first, fns]);
  const cd = useCountdown(first?.date ?? d.date, first?.time ?? d.time);
  const initials = [d.name1, d.name2].filter(Boolean).map((n) => n.trim()[0]?.toUpperCase()).join("");
  const names = [d.name1, d.name2].filter(Boolean).join(" & ");
  const cover = getCover(d.cover);

  // Count a view once per browser session (and mark a personal link as opened).
  useEffect(() => {
    const key = `bi_viewed_${invitation.slug}_${guest?.code ?? ""}`;
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      fetch(`/api/invitations/${invitation.slug}/view${guest ? `?g=${guest.code}` : ""}`, { method: "POST" }).catch(() => {});
    }
  }, [invitation.slug, guest]);

  // Live updates: a tiny version check every few seconds; when the host edits the
  // invitation the page refreshes in place and shows a short "updated" note.
  const [updated, setUpdated] = useState(false);
  const version = useRef(invitation.updatedAt);
  useEffect(() => {
    version.current = invitation.updatedAt;
  }, [invitation.updatedAt]);
  useEffect(() => {
    let stop = false;
    async function check() {
      if (document.hidden) return;
      try {
        const res = await fetch(`/api/invitations/${invitation.slug}/version`, { cache: "no-store" });
        if (!res.ok || stop) return;
        const { v } = await res.json();
        if (v && v !== version.current) {
          version.current = v;
          router.refresh();
          setUpdated(true);
          setTimeout(() => setUpdated(false), 4000);
        }
      } catch {
        /* offline — try again next tick */
      }
    }
    const id = setInterval(check, 4000);
    const onFocus = () => check();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      stop = true;
      clearInterval(id);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [router, invitation.slug]);

  useEffect(() => () => player.current?.stop(), []);

  function open() {
    if (stage !== "closed") return;
    setStage("opening");
    if (d.coverSound !== false) playOpeningSound(cover.kind);
    // Browsers only allow audio after a tap — the envelope tap is that moment.
    player.current = createPlayer(d.music);
    player.current?.start();
    setTimeout(() => setStage("open"), OPEN_MS[cover.kind]);
  }

  function toggleMute() {
    if (muted) {
      player.current = createPlayer(d.music);
      player.current?.start();
    } else {
      player.current?.stop();
      player.current = null;
    }
    setMuted(!muted);
  }

  const particles = useMemo(
    () => Array.from({ length: 28 }).map((_, i) => ({ left: (i * 37) % 100, delay: (i * 0.7) % 9, dur: 9 + (i % 6), size: 4 + (i % 4) * 2 })),
    [],
  );

  return (
    <div lang={lang} dir={lang === "ur" ? "rtl" : "ltr"} className="relative min-h-screen overflow-hidden" style={{ background: `radial-gradient(100% 70% at 50% 0%, ${p.bg2}, ${p.bg} 70%)`, color: p.text }}>
      {/* floating petals / sparkles */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {particles.map((pt, i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${pt.left}%`,
              bottom: -20,
              width: pt.size,
              height: pt.size,
              background: i % 2 ? p.primary : p.accent,
              opacity: 0.55,
              boxShadow: `0 0 12px ${p.primary}`,
              animation: `rise ${pt.dur}s linear ${pt.delay}s infinite`,
            }}
          />
        ))}
      </div>
      <style>{`@keyframes rise{0%{transform:translateY(0) translateX(0);opacity:0}10%{opacity:.7}100%{transform:translateY(-110vh) translateX(40px);opacity:0}}`}</style>

      <div className="fixed end-4 top-4 z-50 flex items-center gap-2" dir="ltr">
        <button
          onClick={() => setLang(lang === "ur" ? "en" : "ur")}
          className="rounded-full px-3 py-2 text-xs font-medium backdrop-blur"
          style={{ background: `${p.bg}cc`, border: `1px solid ${p.primary}66`, color: p.primary }}
          aria-label="Change language"
        >
          {lang === "ur" ? "English" : "اردو"}
        </button>
        {d.music !== "none" && stage !== "closed" ? (
          <button
            onClick={toggleMute}
            className="flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium backdrop-blur"
            style={{ background: `${p.bg}cc`, border: `1px solid ${p.primary}66`, color: p.primary }}
            aria-label={muted ? t("Play music", "موسیقی چلائیں") : t("Mute music", "موسیقی بند کریں")}
          >
            <LineIcon name={muted ? "musicOff" : "music"} /> {muted ? t("Music off", "موسیقی بند") : t("Music on", "موسیقی جاری")}
          </button>
        ) : null}
      </div>

      <AnimatePresence>
        {updated ? (
          <motion.div
            key="updated"
            initial={{ opacity: 0, y: -30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed left-1/2 top-4 z-[60] -translate-x-1/2 rounded-full px-5 py-2.5 text-sm font-medium shadow-2xl backdrop-blur"
            style={{ background: `${p.bg}ee`, border: `1px solid ${p.primary}`, color: p.primary }}
          >
            <span className="flex items-center gap-2"><LineIcon name="sparkle" /> {t("The invitation was just updated", "دعوت نامہ ابھی اپ ڈیٹ ہوا ہے")}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {stage !== "open" ? (
          <motion.div key="envelope" className="relative z-10 flex min-h-screen flex-col items-center justify-center px-5" exit={{ opacity: 0, scale: 1.08, transition: { duration: 0.6 } }}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-8 text-center" style={{ color: p.primary }}>
              {guest ? (
                <>
                  <div className="text-xs uppercase tracking-[0.4em] opacity-80">{t("Specially for", "خاص طور پر")}</div>
                  <div dir="auto" className={`mt-2 text-3xl ${hasUrdu(guest.name) ? "font-[family-name:var(--font-urdu)]" : "font-[family-name:var(--font-script)]"}`}>
                    {guest.name}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <motion.div
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.3, type: "spring", stiffness: 160, damping: 12 }}
                    className="grid h-14 w-14 place-items-center rounded-full"
                    style={{ background: `radial-gradient(circle at 35% 30%, ${p.bg2}, ${p.bg})`, border: `1px solid ${p.primary}88`, boxShadow: `0 0 24px ${p.primary}55` }}
                  >
                    <CategoryIcon id={categoryId} emoji={categoryIcon} color={categoryColor} className="h-8 w-8" />
                  </motion.div>
                  <div className="text-xs uppercase tracking-[0.4em]">{t("You have received an invitation", "آپ کو دعوت نامہ موصول ہوا ہے")}</div>
                </div>
              )}
            </motion.div>

            <motion.button
              onClick={open}
              initial={{ opacity: 0, rotateX: 40, y: 60 }}
              animate={{ opacity: 1, rotateX: 0, y: 0 }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className={`relative cursor-pointer ${cover.kind === "envelope" ? "w-[min(88vw,420px)]" : "w-[min(78vw,340px)]"}`}
              aria-label={t("Open invitation", "دعوت نامہ کھولیں")}
            >
              <CoverOpener cover={cover} p={coverPalette(cover, p)} initials={initials} names={names} opening={stage === "opening"} card={<InvitationCard template={template} data={cardData} />} />
            </motion.button>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: stage === "closed" ? 1 : 0 }} transition={{ delay: 0.8 }} className="mt-10 animate-pulse text-sm tracking-widest" style={{ color: p.primary }}>
              ✦ {cover.kind === "envelope" ? t("Tap the envelope to open", "کھولنے کے لیے لفافے کو ٹیپ کریں") : t("Tap to open your invitation", "دعوت نامہ کھولنے کے لیے ٹیپ کریں")}{d.music !== "none" ? " 🎵" : ""} ✦
            </motion.div>
          </motion.div>
        ) : (
          <motion.div key="card" className="relative z-10 mx-auto max-w-xl px-5 pb-16 pt-14" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <Burst p={p} />
            <FallingPetals p={p} />
            {guest ? (
              <div className="mb-5 text-center">
                <div className="text-xs uppercase tracking-[0.35em] opacity-70">{t("Dear", "محترم")}</div>
                <div dir="auto" className={`text-3xl ${hasUrdu(guest.name) ? "font-[family-name:var(--font-urdu)]" : "font-[family-name:var(--font-script)]"}`} style={{ color: p.primary }}>
                  {guest.name}
                </div>
              </div>
            ) : null}

            {names ? <NamesHero names={names} kicker={t("You are invited to celebrate", "آپ کو جشن میں مدعو کیا جاتا ہے")} p={p} /> : null}

            <motion.div className="relative" initial={{ rotateY: -90, scale: 0.8 }} animate={{ rotateY: 0, scale: 1 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} style={{ transformPerspective: 1200 }}>
              <Aura p={p} />
              <TiltCard max={7}>
                <motion.div
                  key={invitation.updatedAt}
                  initial={{ boxShadow: `0 40px 80px -20px #000a, 0 0 0 1px ${p.primary}44, 0 0 60px -10px ${p.primary}55` }}
                  animate={
                    updated
                      ? { boxShadow: [`0 0 0 0px ${p.primary}00`, `0 0 0 6px ${p.primary}aa`, `0 40px 80px -20px #000a, 0 0 0 1px ${p.primary}44, 0 0 60px -10px ${p.primary}55`] }
                      : { boxShadow: `0 40px 80px -20px #000a, 0 0 0 1px ${p.primary}44, 0 0 60px -10px ${p.primary}55` }
                  }
                  transition={{ duration: 1.6 }}
                  className="relative overflow-hidden rounded-2xl"
                >
                  <InvitationCard template={template} data={cardData} watermark={watermark} />
                  <CardMagic p={p} />
                </motion.div>
              </TiltCard>
            </motion.div>

            <ScrollHint p={p} label={t("Scroll for details", "تفصیلات کے لیے نیچے جائیں")} />

            {d.message ? (
              <Block p={p} delay={0.3}>
                <p dir="auto" className={`text-center text-xl leading-relaxed ${hasUrdu(d.message) ? "font-[family-name:var(--font-urdu)] !leading-[2.2]" : "font-[family-name:var(--font-elegant)] italic"}`}>
                  {d.message}
                </p>
              </Block>
            ) : null}

            {cd && first ? (
              <Block p={p} delay={0.4}>
                <div className="mb-4 text-center text-xs uppercase tracking-[0.35em]" style={{ color: p.primary }}>
                  {cd.done ? t("The celebrations have begun!", "تقریبات شروع ہو چکی ہیں!") : t(`Counting down to ${first.name}`, `${word(lang, first.name)} میں باقی وقت`)}
                </div>
                {!cd.done ? (
                  <div className="grid grid-cols-4 gap-3 text-center">
                    {([[t("Days", "دن"), cd.d], [t("Hours", "گھنٹے"), cd.h], [t("Mins", "منٹ"), cd.m], [t("Secs", "سیکنڈ"), cd.s]] as const).map(([l, v]) => (
                      <div key={l} className="rounded-xl py-3" style={{ background: `${p.primary}18`, border: `1px solid ${p.primary}33` }}>
                        <FlipNumber value={v} color={p.primary} />
                        <div className="text-[10px] uppercase tracking-widest opacity-70">{l}</div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </Block>
            ) : null}

            {/* functions */}
            <Block p={p} delay={0.5}>
              <div className="mb-4 text-center text-xs uppercase tracking-[0.35em]" style={{ color: p.primary }}>
                {fns.length > 1 ? (guest ? t(`Your ${fns.length} functions`, `آپ کے ${fns.length} فنکشن`) : t(`The ${fns.length} functions`, `${fns.length} فنکشن`)) : t("When & where", "کب اور کہاں")}
              </div>
              <div className="space-y-4">
                {fns.map((fn, i) => (
                  <motion.div key={fn.id} initial={{ opacity: 0, x: i % 2 ? 30 : -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ delay: i * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
                    <FunctionCard fn={fn} p={p} index={fns.length > 1 ? i + 1 : 0} calTitle={`${fn.name} — ${names}`} details={d.message} t={t} lang={lang} />
                  </motion.div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {d.contactPhone ? <ActionBtn p={p} href={`tel:${d.contactPhone.replace(/[^\d+]/g, "")}`}><LineIcon name="phone" /> {t("Call", "کال کریں")} {d.contactName || t("host", "میزبان")}</ActionBtn> : null}
                <ActionBtn p={p} href={whatsappShareUrl(inviteShareText(d, typeof window !== "undefined" ? window.location.origin + window.location.pathname : ""))} solid>
                  <WhatsIcon className="h-4 w-4" /> {t("Share", "شیئر کریں")}
                </ActionBtn>
              </div>
            </Block>

            {d.gallery.length ? <Gallery images={d.gallery} p={p} t={t} /> : null}

            {d.rsvpEnabled ? <RsvpForm slug={invitation.slug} p={p} fns={fns} guest={guest} t={t} lang={lang} /> : null}

            {d.wishesEnabled ? <Wishes slug={invitation.slug} p={p} wishes={invitation.wishes} guestName={guest?.name} t={t} /> : null}

            <div className="mt-10 text-center text-xs opacity-60">
              {t("Made with ♥ on", "♥ سے تیار کردہ")}{" "}
              <a href="/" className="underline" style={{ color: p.primary }}>
                Best Invitation
              </a>{" "}
              — {t("create yours", "اپنا بنائیں")}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FunctionCard({ fn, p, index, calTitle, details, t, lang }: { fn: EventFunction; p: Palette; index: number; calTitle: string; details: string; t: T; lang: Lang }) {
  return (
    <div className="rounded-xl p-4" style={{ background: `${p.bg}88`, border: `1px solid ${p.primary}33` }}>
      <div className="flex items-start gap-3">
        {index ? (
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold" style={{ background: p.primary, color: p.bg }}>
            {index}
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <div className="font-display text-xl" style={{ color: p.primary }}>
            {word(lang, fn.name)}
          </div>
          <div className="mt-1 text-sm">
            {longDate(fn.date, lang)}
            {fn.time ? <> • <span dir="ltr">{formatTime(fn.time)}</span></> : null}
          </div>
          {fn.venue ? <div className="mt-1 font-semibold">{fn.venue}</div> : null}
          {fn.address ? <div className="text-sm opacity-75">{fn.address}</div> : null}
          {fn.dressCode ? (
            <div className="mt-2 inline-block rounded-full px-3 py-1 text-xs" style={{ background: `${p.primary}22`, color: p.primary }}>
              <LineIcon name="hanger" className="me-1 inline-block h-3.5 w-3.5 align-[-2px]" /> {t("Dress code", "ڈریس کوڈ")}: {fn.dressCode}
            </div>
          ) : null}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <ActionBtn p={p} href={mapsUrl(fn)} small><LineIcon name="pin" className="h-3.5 w-3.5" /> {t("Directions", "راستہ")}</ActionBtn>
        {fn.date ? <ActionBtn p={p} href={gcalUrl(calTitle, fn, details)} small><LineIcon name="calendar" className="h-3.5 w-3.5" /> {t("Add to calendar", "کیلنڈر میں شامل کریں")}</ActionBtn> : null}
      </div>
    </div>
  );
}

function Gallery({ images, p, t }: { images: string[]; p: Palette; t: T }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <Block p={p} delay={0.55}>
      <div className="mb-4 text-center text-xs uppercase tracking-[0.35em]" style={{ color: p.primary }}>{t("Gallery", "تصاویر")}</div>
      <div className="grid grid-cols-3 gap-2">
        {images.map((src, i) => (
          <button key={i} onClick={() => setOpen(i)} className={`overflow-hidden rounded-lg ${i === 0 && images.length > 2 ? "col-span-2 row-span-2" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="aspect-square h-full w-full object-cover transition duration-500 hover:scale-105" />
          </button>
        ))}
      </div>
      {open !== null ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setOpen(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[open]} alt="" className="max-h-[85vh] max-w-full rounded-xl" />
          <button className="absolute right-5 top-5 text-3xl text-white" aria-label={t("Close", "بند کریں")}>✕</button>
          {images.length > 1 ? (
            <>
              <button className="absolute left-3 top-1/2 -translate-y-1/2 text-4xl text-white" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + images.length) % images.length); }}>‹</button>
              <button className="absolute right-3 top-1/2 -translate-y-1/2 text-4xl text-white" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % images.length); }}>›</button>
            </>
          ) : null}
        </div>
      ) : null}
    </Block>
  );
}

function Block({ children, p, delay = 0 }: { children: React.ReactNode; p: Palette; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ delay: Math.min(delay, 0.3) * 0.5, type: "spring", stiffness: 90, damping: 16 }}
      className="relative mt-6 overflow-hidden rounded-2xl p-6 backdrop-blur"
      style={{ background: `${p.bg2}66`, border: `1px solid ${p.primary}33` }}
    >
      {/* gold line that draws across the top as the box appears */}
      <motion.div
        className="absolute left-0 top-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${p.primary}, transparent)` }}
        initial={{ width: "0%", x: "50%" }}
        whileInView={{ width: "100%", x: "0%" }}
        viewport={{ once: true }}
        transition={{ delay: 0.2, duration: 1.1, ease: "easeOut" }}
      />
      {children}
    </motion.div>
  );
}

function ActionBtn({ href, children, p, solid, small }: { href: string; children: React.ReactNode; p: Palette; solid?: boolean; small?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`flex items-center justify-center gap-2 rounded-xl px-3 font-medium transition hover:-translate-y-0.5 ${small ? "py-2 text-xs" : "py-3 text-sm"}`}
      style={solid ? { background: "#25D366", color: "#fff" } : ({ background: `${p.primary}1f`, border: `1px solid ${p.primary}55`, color: p.text, "--icon": p.primary } as React.CSSProperties)}
    >
      {children}
    </a>
  );
}

function RsvpForm({ slug, p, fns, guest, t, lang }: { slug: string; p: Palette; fns: EventFunction[]; guest: GuestInfo; t: T; lang: Lang }) {
  const cap = guest?.maxPeople || 20;
  const storeKey = `bi_rsvp_${slug}_${guest?.code ?? ""}`;
  const [name, setName] = useState("");
  const [counts, setCounts] = useState<Record<string, number>>(() => Object.fromEntries(fns.map((f) => [f.id, 1])));
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (localStorage.getItem(storeKey)) setState("done");
  }, [storeKey]);

  async function send(e: React.FormEvent, decline = false) {
    e.preventDefault();
    setState("sending");
    const perFunction = Object.fromEntries(fns.map((f) => [f.id, decline ? 0 : counts[f.id] ?? 0]));
    const res = await fetch(`/api/invitations/${slug}/rsvp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: guest?.name ?? name, perFunction, message, guestCode: guest?.code }),
    });
    if (res.ok) {
      localStorage.setItem(storeKey, "1");
      setState("done");
    } else {
      setErr((await res.json()).error || t("Something went wrong", "کچھ غلط ہو گیا"));
      setState("error");
    }
  }

  const inputStyle = { background: `${p.bg}aa`, border: `1px solid ${p.primary}44`, color: p.text };

  return (
    <Block p={p} delay={0.6}>
      <div className="mb-4 text-center text-xs uppercase tracking-[0.35em]" style={{ color: p.primary }}>{t("Kindly RSVP", "براہ کرم جواب دیں")}</div>
      {state === "done" ? (
        <div className="py-4 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, ${p.bg2}, ${p.bg})`, border: `1px solid ${p.primary}88`, boxShadow: `0 0 24px ${p.primary}55`, color: p.primary }}>
            <LineIcon name="letter" className="h-8 w-8" />
          </div>
          <p className="mt-2 font-[family-name:var(--font-elegant)] text-xl italic">{t("Thank you! Your response has been sent to the host.", "شکریہ! آپ کا جواب میزبان کو بھیج دیا گیا ہے۔")}</p>
          {guest ? (
            <button className="mt-3 text-xs underline opacity-70" onClick={() => { localStorage.removeItem(storeKey); setState("idle"); }}>
              {t("Change my response", "اپنا جواب بدلیں")}
            </button>
          ) : null}
        </div>
      ) : (
        <form onSubmit={(e) => send(e)} className="space-y-3">
          {!guest ? <input required placeholder={t("Your name / family name", "آپ کا نام / خاندان کا نام")} value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl px-4 py-3 outline-none" style={inputStyle} /> : null}
          <div className="text-xs opacity-75">{t("How many people will attend each function?", "ہر فنکشن میں کتنے افراد آئیں گے؟")}{guest?.maxPeople ? t(` (up to ${guest.maxPeople})`, ` (زیادہ سے زیادہ ${guest.maxPeople})`) : ""}</div>
          {fns.map((f) => (
            <div key={f.id} className="flex items-center justify-between rounded-xl px-4 py-2" style={inputStyle}>
              <span className="text-sm">{word(lang, f.name)}</span>
              <div className="flex items-center gap-3">
                <button type="button" className="h-8 w-8 rounded-full text-lg" style={{ background: `${p.primary}33` }} onClick={() => setCounts((c) => ({ ...c, [f.id]: Math.max(0, (c[f.id] ?? 0) - 1) }))}>−</button>
                <span className="w-10 text-center text-sm tabular-nums">{counts[f.id] ? counts[f.id] : t("No", "نہیں")}</span>
                <button type="button" className="h-8 w-8 rounded-full text-lg" style={{ background: `${p.primary}33` }} onClick={() => setCounts((c) => ({ ...c, [f.id]: Math.min(cap, (c[f.id] ?? 0) + 1) }))}>+</button>
              </div>
            </div>
          ))}
          <textarea dir="auto" placeholder={t("Duas / wishes for the family (optional)", "خاندان کے لیے دعائیں (اختیاری)")} value={message} onChange={(e) => setMessage(e.target.value)} className="min-h-20 w-full rounded-xl px-4 py-3 outline-none" style={inputStyle} />
          {state === "error" ? <p className="text-sm text-red-400">{err}</p> : null}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={state === "sending" || (!guest && !name.trim())}
              onClick={(e) => send(e as unknown as React.FormEvent, true)}
              className="rounded-xl py-3 text-sm disabled:opacity-50"
              style={inputStyle}
            >
              {t("Regretfully decline", "معذرت، نہیں آ سکتے")}
            </button>
            <button disabled={state === "sending"} className="rounded-xl py-3 font-semibold transition hover:brightness-110 disabled:opacity-60" style={{ background: p.primary, color: p.bg }}>
              {state === "sending" ? t("Sending…", "بھیجا جا رہا ہے…") : t("Send RSVP", "جواب بھیجیں")}
            </button>
          </div>
        </form>
      )}
    </Block>
  );
}

function Wishes({ slug, p, wishes, guestName, t }: { slug: string; p: Palette; wishes: PublicInvitation["wishes"]; guestName?: string; t: T }) {
  const [name, setName] = useState(guestName ?? "");
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const res = await fetch(`/api/invitations/${slug}/wishes`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, text }) });
    setState(res.ok ? "done" : "idle");
    if (res.ok) setText("");
  }
  const inputStyle = { background: `${p.bg}aa`, border: `1px solid ${p.primary}44`, color: p.text };

  return (
    <Block p={p} delay={0.7}>
      <div className="mb-4 text-center text-xs uppercase tracking-[0.35em]" style={{ color: p.primary }}>{t("Duas & wishes", "دعائیں اور نیک تمنائیں")}</div>
      {wishes.length ? (
        <div className="scrollbar-thin mb-5 max-h-80 space-y-3 overflow-y-auto pr-1">
          {[...wishes].reverse().map((w) => (
            <div key={w.id} className="rounded-xl p-4" style={{ background: `${p.bg}88` }}>
              <div dir="auto" className={hasUrdu(w.text) ? "font-[family-name:var(--font-urdu)] leading-loose" : "font-[family-name:var(--font-elegant)] text-lg italic"}>
                “{w.text}”
              </div>
              <div className="mt-1 text-xs opacity-70">— {w.name}</div>
            </div>
          ))}
        </div>
      ) : null}
      {state === "done" ? (
        <p className="text-center text-sm opacity-80">{t("JazakAllah! Your dua will appear here once the family approves it.", "جزاک اللہ! خاندان کی منظوری کے بعد آپ کی دعا یہاں نظر آئے گی۔")}</p>
      ) : (
        <form onSubmit={send} className="space-y-3">
          <input required placeholder={t("Your name", "آپ کا نام")} value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl px-4 py-3 outline-none" style={inputStyle} />
          <textarea required dir="auto" placeholder={t("Write a dua or wish…", "دعا یا نیک تمنا لکھیں…")} value={text} onChange={(e) => setText(e.target.value)} className="min-h-20 w-full rounded-xl px-4 py-3 outline-none" style={inputStyle} />
          <button disabled={state === "sending"} className="w-full rounded-xl py-3 font-semibold disabled:opacity-60" style={{ background: p.primary, color: p.bg }}>
            {state === "sending" ? t("Sending…", "بھیجا جا رہا ہے…") : t("Send dua", "دعا بھیجیں")}
          </button>
        </form>
      )}
    </Block>
  );
}
