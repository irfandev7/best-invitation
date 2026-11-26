"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { InvitationCard } from "@/components/card/InvitationCard";
import { CoverOpener } from "@/components/cover/CoverOpener";
import { useLang } from "@/components/i18n/LangProvider";
import { DateSurprise } from "@/components/invite/DateSurprise";
import { LineIcon } from "@/components/invite/LineIcon";
import { playOpeningSound } from "@/lib/coverSounds";
import { getCover, OPEN_MS } from "@/lib/covers";
import { demoPhotos } from "@/lib/demoPhotos";
import { cleanDesign } from "@/lib/design";
import { word } from "@/lib/i18n";
import { createPlayer } from "@/lib/music";
import { allFunctions, formatDateParts, formatTime } from "@/lib/utils";

/** The custom design the demo shows off (made with "Design your own card"). */
const DEMO_DESIGN = cleanDesign({
  layout: "mughal",
  frame: "line",
  palette: "maroonGold",
  ornament: "arches",
  paper: "silk",
  lettering: "pinyon",
  letterFx: "foil",
  dateReveal: "scratch.gold",
  show: { photo: false },
});

const GUEST = "Khalid Sahab & Family";

/**
 * Home page: a phone showing the whole guest experience with sample details: the sealed
 * envelope, the card, scratch-to-reveal date, countdown, functions with map, photo gallery,
 * RSVP and duas. Everything works, nothing is sent anywhere.
 */
export function GuestPreview({ template, data: sample }) {
  const { lang, t } = useLang();
  const [stage, setStage] = useState("closed");
  const [sound, setSound] = useState(true);
  const player = useRef(null);
  const timer = useRef(null);
  const scroller = useRef(null);
  const data = useMemo(() => ({ ...sample, design: DEMO_DESIGN }), [sample]);
  const p = DEMO_DESIGN.colors;
  const cover = getCover("envelope-card");
  const names = [data.name1, data.name2].filter(Boolean).join(" & ");
  const initials = [data.name1, data.name2].filter(Boolean).map((n) => n[0]).join("");
  const fns = allFunctions(data);
  const photos = useMemo(() => demoPhotos(), []);

  const stopMusic = () => {
    player.current?.stop();
    player.current = null;
  };
  useEffect(
    () => () => {
      stopMusic();
      clearTimeout(timer.current);
    },
    [],
  );

  function open() {
    if (stage !== "closed") return;
    setStage("opening");
    if (sound) {
      playOpeningSound(cover.kind);
      player.current = createPlayer(data.music);
      player.current?.start();
    }
    timer.current = setTimeout(() => setStage("open"), OPEN_MS[cover.kind]);
  }

  function replay() {
    stopMusic();
    clearTimeout(timer.current);
    setStage("closed");
  }

  function toggleSound() {
    if (sound) stopMusic();
    else if (stage !== "closed") {
      player.current = createPlayer(data.music);
      player.current?.start();
    }
    setSound(!sound);
  }

  const box = { background: `${p.primary}10`, border: `1px solid ${p.primary}30` };

  return (
    <div className="relative mx-auto w-[min(84vw,330px)]">
      <div aria-hidden="true" className="absolute -inset-12 -z-10 rounded-full opacity-70 blur-3xl" style={{ background: `radial-gradient(closest-side, ${p.primary}40, transparent)` }} />

      <div className="relative aspect-[9/18.6] rounded-[2.9rem] bg-[#1b0b12] p-[10px] shadow-[0_50px_90px_-35px_rgba(30,10,18,0.7),inset_0_0_0_2px_rgba(255,255,255,0.08)]">
        <span aria-hidden="true" className="absolute -start-[3px] top-24 h-10 w-[3px] rounded-s bg-[#1b0b12]" />
        <span aria-hidden="true" className="absolute -end-[3px] top-32 h-16 w-[3px] rounded-e bg-[#1b0b12]" />
        {/* camera notch */}
        <span aria-hidden="true" className="absolute left-1/2 top-[18px] z-40 h-[18px] w-[86px] -translate-x-1/2 rounded-full bg-[#1b0b12]" />

        <div className="native-colors relative h-full w-full overflow-hidden rounded-[2.3rem]" style={{ background: `radial-gradient(120% 60% at 50% 0%, ${p.bg2}, ${p.bg} 70%)`, color: p.text }}>
          <button
            type="button"
            onClick={toggleSound}
            className="absolute end-3 top-10 z-30 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium backdrop-blur"
            style={{ background: `${p.bg}cc`, border: `1px solid ${p.primary}55`, color: p.primary }}
            aria-pressed={sound}
          >
            <SpeakerIcon on={sound} />
            {sound ? t("Sound on", "آواز آن") : t("Sound off", "آواز بند")}
            {sound ? <Bars playing={stage !== "closed"} color={p.primary} /> : null}
          </button>

          {/* status-bar fade so scrolled content slides softly under the notch and sound button */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-20 h-16" style={{ background: `linear-gradient(${p.bg}, ${p.bg}e6 55%, transparent)` }} />

          <AnimatePresence mode="wait">
            {stage !== "open" ? (
              <motion.div key="closed" className="flex h-full flex-col items-center px-4 pb-10 pt-[72px]" exit={{ opacity: 0, scale: 1.05, transition: { duration: 0.4 } }}>
                <div className="text-center" style={{ color: p.primary }}>
                  <div className="text-[9px] uppercase tracking-[0.35em] opacity-80">{t("Specially for", "خاص طور پر")}</div>
                  <div className="mt-1 font-[family-name:var(--font-script)] text-2xl">{GUEST}</div>
                </div>
                <button type="button" onClick={open} className="my-auto w-full cursor-pointer" aria-label={t("Open the invitation", "دعوت نامہ کھولیں")}>
                  <CoverOpener cover={cover} p={p} initials={initials} names={names} opening={stage === "opening"} card={<InvitationCard template={template} data={data} />} />
                </button>
                <motion.button
                  type="button"
                  onClick={open}
                  animate={{ opacity: stage === "closed" ? 1 : 0, y: [0, -3, 0] }}
                  transition={{ y: { repeat: Infinity, duration: 1.8 } }}
                  className="rounded-full px-5 py-2 text-xs font-semibold tracking-wide"
                  style={{ border: `1px solid ${p.primary}aa`, color: p.primary, background: `${p.bg}aa` }}
                >
                  ✦ {t("Tap to open", "کھولنے کے لیے ٹیپ کریں")} ✦
                </motion.button>
              </motion.div>
            ) : (
              <motion.div key="open" ref={scroller} className="no-scrollbar h-full space-y-5 overflow-y-auto px-3.5 pb-8 pt-[70px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
                {/* greeting */}
                <div className="text-center">
                  <div className="text-[9px] uppercase tracking-[0.35em] opacity-70">{t("Dear", "محترم")}</div>
                  <div className="font-[family-name:var(--font-script)] text-2xl" style={{ color: p.primary }}>
                    {GUEST}
                  </div>
                </div>

                {/* the card */}
                <motion.div initial={{ rotateY: -70, scale: 0.85, opacity: 0 }} animate={{ rotateY: 0, scale: 1, opacity: 1 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} style={{ transformPerspective: 900, filter: "drop-shadow(0 18px 22px rgba(0,0,0,.45))" }}>
                  <InvitationCard template={template} data={data} />
                </motion.div>

                <motion.div className="text-center text-[10px] tracking-widest opacity-70" animate={{ y: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}>
                  {t("Scroll down ↓", "نیچے جائیں ↓")}
                </motion.div>

                {/* scratch the date */}
                <DateSurprise date={data.date} time={data.time} p={p} t={t} mode="scratch.gold" className="!mb-0" />

                {/* countdown */}
                <Countdown date={data.date} time={data.time} p={p} t={t} box={box} />

                {/* functions */}
                <Section title={t(`${fns.length} functions`, `${fns.length} فنکشن`)} p={p}>
                  <div className="space-y-2">
                    {fns.map((fn) => {
                      const dp = formatDateParts(fn.date);
                      return (
                        <div key={fn.id} className="rounded-xl p-2.5" style={box}>
                          <div className="flex items-center gap-2.5">
                            <div className="w-10 shrink-0 rounded-lg py-1 text-center leading-tight" style={{ background: p.primary, color: p.bg }}>
                              <div className="font-display text-base font-semibold">{dp.day}</div>
                              <div className="text-[8px] font-semibold uppercase">{dp.month.slice(0, 3)}</div>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-[13px] font-semibold" style={{ color: p.primary }}>
                                {word(lang, fn.name)}
                              </div>
                              <div className="truncate text-[10px] opacity-75">
                                {dp.weekday} · {formatTime(fn.time)}
                              </div>
                            </div>
                          </div>
                          <div className="mt-2 flex items-start gap-1.5 text-[10px] opacity-85">
                            <LineIcon name="pin" className="mt-px h-3 w-3" />
                            <span>
                              {fn.venue}, {fn.address}
                            </span>
                          </div>
                          {fn.dressCode ? (
                            <div className="mt-1 flex items-center gap-1.5 text-[10px] opacity-85">
                              <LineIcon name="hanger" className="h-3 w-3" /> {fn.dressCode}
                            </div>
                          ) : null}
                          <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10px] font-medium">
                            <span className="flex items-center justify-center gap-1 rounded-full py-1" style={{ border: `1px solid ${p.primary}55`, color: p.primary }}>
                              <LineIcon name="pin" className="h-3 w-3" /> {t("Directions", "راستہ")}
                            </span>
                            <span className="flex items-center justify-center gap-1 rounded-full py-1" style={{ border: `1px solid ${p.primary}55`, color: p.primary }}>
                              <LineIcon name="calendar" className="h-3 w-3" /> {t("Calendar", "کیلنڈر")}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <MiniMap p={p} venue={fns[0]?.venue} />
                </Section>

                {/* gallery */}
                <Section title={t("Our story", "ہماری کہانی")} p={p}>
                  <div className="no-scrollbar -mx-3.5 flex snap-x snap-mandatory gap-2 overflow-x-auto px-3.5">
                    {photos.map((src, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={i} src={src} alt="" className="h-36 w-28 shrink-0 snap-center rounded-xl object-cover" style={{ border: `1px solid ${p.primary}44` }} />
                    ))}
                  </div>
                  <div className="mt-1.5 text-center text-[9px] opacity-60">{t("Swipe for more photos →", "مزید تصاویر کے لیے سوائپ کریں ←")}</div>
                </Section>

                {/* RSVP */}
                <Rsvp fns={fns} p={p} t={t} lang={lang} box={box} />

                {/* duas */}
                <Section title={t("Duas & wishes", "دعائیں اور نیک تمنائیں")} p={p}>
                  <div className="space-y-2">
                    {[
                      ["Ayesha Khala", t("May Allah bless you both with endless happiness. Ameen!", "اللہ آپ دونوں کو ڈھیروں خوشیاں دے۔ آمین!")],
                      ["Bilal & Sara", t("So happy for you! See you at the Mehndi 💃", "بہت مبارک ہو! مہندی پر ملتے ہیں 💃")],
                    ].map(([who, text]) => (
                      <div key={who} className="rounded-xl px-3 py-2 text-[11px]" style={box}>
                        <div className="font-semibold" style={{ color: p.primary }}>
                          {who}
                        </div>
                        <div className="opacity-85">{text}</div>
                      </div>
                    ))}
                  </div>
                </Section>

                <div className="space-y-2 text-center">
                  <span className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] py-2.5 text-xs font-semibold text-white">{t("Share on WhatsApp", "واٹس ایپ پر شیئر کریں")}</span>
                  <button type="button" onClick={replay} className="text-[11px] underline" style={{ color: p.primary }}>
                    ↺ {t("Close and open again", "بند کر کے دوبارہ کھولیں")}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Section({ title, p, children }) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em]" style={{ color: p.primary }}>
        <span className="h-px flex-1" style={{ background: `${p.primary}44` }} />
        {title}
        <span className="h-px flex-1" style={{ background: `${p.primary}44` }} />
      </div>
      {children}
    </div>
  );
}

function Countdown({ date, time, p, t, box }) {
  const target = new Date(`${date}T${time || "00:00"}:00`).getTime();
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, target - (now ?? target));
  const parts = [
    [t("Days", "دن"), Math.floor(diff / 86400000)],
    [t("Hours", "گھنٹے"), Math.floor((diff / 3600000) % 24)],
    [t("Mins", "منٹ"), Math.floor((diff / 60000) % 60)],
    [t("Secs", "سیکنڈ"), Math.floor((diff / 1000) % 60)],
  ];
  return (
    <Section title={t("Counting down", "الٹی گنتی")} p={p}>
      <div className="grid grid-cols-4 gap-1.5 text-center">
        {parts.map(([l, v]) => (
          <div key={l} className="rounded-lg py-2" style={box}>
            <div className="font-display text-lg tabular-nums" style={{ color: p.primary }}>
              {now === null ? "--" : String(v).padStart(2, "0")}
            </div>
            <div className="text-[8px] uppercase tracking-widest opacity-70">{l}</div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/** A small drawn street map with the venue pin. */
function MiniMap({ p, venue }) {
  return (
    <div className="relative mt-2 overflow-hidden rounded-xl" style={{ border: `1px solid ${p.primary}33` }}>
      <svg viewBox="0 0 300 130" className="block h-28 w-full" aria-hidden="true">
        <rect width="300" height="130" fill="#f3efe6" />
        <path d="M0 40 H300 M0 95 H300 M70 0 V130 M190 0 V130 M250 0 V130" stroke="#ffffff" strokeWidth="9" />
        <path d="M0 40 H300 M0 95 H300 M70 0 V130 M190 0 V130 M250 0 V130" stroke="#e3dccd" strokeWidth="1" />
        <path d="M0 125 C80 100 140 130 300 70" stroke="#9cc3e6" strokeWidth="10" fill="none" opacity=".8" />
        <rect x="88" y="52" width="40" height="30" rx="3" fill="#cfe5c0" />
        <rect x="205" y="8" width="35" height="24" rx="3" fill="#cfe5c0" />
        <path d="M70 95 H190 V40" stroke={p.primary} strokeWidth="3" fill="none" strokeDasharray="5 4" />
        <circle cx="70" cy="95" r="5" fill="#3a86ff" stroke="#fff" strokeWidth="2" />
      </svg>
      <div className="absolute" style={{ left: "61%", top: "8%" }}>
        <svg viewBox="0 0 24 32" className="h-8 w-6 drop-shadow" aria-hidden="true">
          <path d="M12 0C5.4 0 0 5.2 0 11.6 0 20 12 32 12 32s12-12 12-20.4C24 5.2 18.6 0 12 0z" fill={p.bg} />
          <circle cx="12" cy="11.5" r="4.5" fill={p.primary} />
        </svg>
      </div>
      <div className="absolute bottom-1.5 start-1.5 rounded-md px-2 py-0.5 text-[9px] font-semibold" style={{ background: p.bg, color: p.primary }}>
        {venue}
      </div>
    </div>
  );
}

/** Working RSVP: pick functions and the number of people, then "send" (nothing leaves the page). */
function Rsvp({ fns, p, t, lang, box }) {
  const [going, setGoing] = useState(() => fns.map((f) => f.id));
  const [people, setPeople] = useState(4);
  const [sent, setSent] = useState(false);
  return (
    <Section title={t("Will you join us?", "کیا آپ تشریف لائیں گے؟")} p={p}>
      <div className="rounded-xl p-3" style={box}>
        {sent ? (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="py-3 text-center">
            <div className="text-2xl">🤲</div>
            <div className="mt-1 text-sm font-semibold" style={{ color: p.primary }}>
              {t("JazakAllah! Reply sent.", "جزاک اللہ! جواب بھیج دیا گیا۔")}
            </div>
            <div className="mt-1 text-[10px] opacity-75">
              {t(`${people} people · ${going.length} functions`, `${people} افراد · ${going.length} فنکشن`)}
            </div>
            <button type="button" onClick={() => setSent(false)} className="mt-2 text-[10px] underline" style={{ color: p.primary }}>
              {t("Change reply", "جواب بدلیں")}
            </button>
          </motion.div>
        ) : (
          <>
            <div className="text-[10px] opacity-75">{t("Which functions are you coming to?", "آپ کن فنکشنز میں آئیں گے؟")}</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {fns.map((f) => {
                const on = going.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setGoing((g) => (on ? g.filter((x) => x !== f.id) : [...g, f.id]))}
                    className="rounded-full px-2.5 py-1 text-[10px] font-medium transition"
                    style={on ? { background: p.primary, color: p.bg } : { border: `1px solid ${p.primary}66`, color: p.primary }}
                  >
                    {on ? "✓ " : ""}
                    {word(lang, f.name)}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px]">
              <span className="opacity-80">{t("How many people?", "کتنے افراد؟")}</span>
              <span className="flex items-center gap-2">
                {[-1, 1].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setPeople((n) => Math.max(1, Math.min(20, n + d)))}
                    className="grid h-6 w-6 place-items-center rounded-full text-sm"
                    style={{ border: `1px solid ${p.primary}66`, color: p.primary, order: d === 1 ? 2 : 0 }}
                    aria-label={d === 1 ? "+" : "-"}
                  >
                    {d === 1 ? "+" : "−"}
                  </button>
                ))}
                <span className="w-5 text-center font-semibold tabular-nums" style={{ order: 1 }}>
                  {people}
                </span>
              </span>
            </div>
            <button
              type="button"
              disabled={!going.length}
              onClick={() => setSent(true)}
              className="mt-3 w-full rounded-full py-2 text-xs font-semibold transition disabled:opacity-40"
              style={{ background: p.primary, color: p.bg }}
            >
              {t("Send my reply", "جواب بھیجیں")}
            </button>
          </>
        )}
      </div>
    </Section>
  );
}

function SpeakerIcon({ on }) {
  return (
    <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5L6 9H3v6h3l5 4z" />
      {on ? <path d="M15.5 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" /> : <path d="M16 9l5 6M21 9l-5 6" />}
    </svg>
  );
}

function Bars({ playing, color }) {
  return (
    <span className="flex h-2.5 items-end gap-[2px]" aria-hidden="true">
      {[0.5, 0.9, 0.7].map((h, i) => (
        <motion.span
          key={i}
          className="w-[2px] origin-bottom rounded-full"
          style={{ background: color, height: `${h * 100}%` }}
          animate={playing ? { scaleY: [0.4, 1, 0.5, 0.9, 0.4] } : { scaleY: 1 }}
          transition={playing ? { repeat: Infinity, duration: 0.9 + i * 0.2, ease: "easeInOut" } : {}}
        />
      ))}
    </span>
  );
}
