"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { InvitationCard } from "@/components/card/InvitationCard";
import { CoverOpener } from "@/components/cover/CoverOpener";
import { CoverPicker } from "@/components/editor/CoverPicker";
import { useLang } from "@/components/i18n/LangProvider";
import { DateSurprise } from "@/components/invite/DateSurprise";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { ChipScroller } from "@/components/site/ChipScroller";
import { TiltCard } from "@/components/site/TiltCard";
import { useShowMore } from "@/components/site/useShowMore";
import { playOpeningSound } from "@/lib/coverSounds";
import { COVERS, coverPalette, getCover, KIND_LABEL, OPEN_MS } from "@/lib/covers";
import {
  ALL_PALETTES,
  applyDesign,
  COLOR_ROLES,
  DATE_REVEALS,
  cleanDesign,
  dataFromDraft,
  DEFAULT_DESIGN,
  DETAILS_KEY,
  DRAFT_KEY,
  FRAMES,
  FUNCTION_GROUPS,
  LAYOUTS,
  LETTERINGS,
  ORNAMENT_GROUPS,
  ORNAMENTS,
  PALETTE_CHOICES,
  PALETTE_GROUPS,
  PAPER_FAMILIES,
  PAPERS,
  REVEAL_MODES,
  REVEAL_SKINS,
  revealOf,
  samplePhoto,
  shapeOf,
  SHOW_PARTS,
} from "@/lib/design";
import { FONT_KINDS, LETTER_FX } from "@/lib/fonts";
import { catName, word } from "@/lib/i18n";
import { createPlayer, INSTRUMENTS, MOOD_LIST, MUSIC_LIBRARY, MUSIC_OPTIONS, musicLabel } from "@/lib/music";
import { defaultData } from "@/lib/utils";

/** Events whose functions are the shaadi ones (Mayun … Walima). */
const SHAADI = ["wedding", "full-wedding", "nikah", "mehndi", "barat", "walima", "engagement", "dholki", "rukhsati"];

const STEPS = [
  ["occasion", "What is the occasion?", "موقع کیا ہے؟", "We start your card with sample wording and functions for it. You change all of it later.", "ہم آپ کا کارڈ اس موقع کی نمونہ عبارت اور فنکشنز سے شروع کرتے ہیں۔ بعد میں آپ سب کچھ بدل سکتے ہیں۔"],
  ["layout", "Choose the layout", "کارڈ کی شکل چنیں", "The overall shape of your card. 3D Luxe has layers that move as guests tilt their phone.", "آپ کے کارڈ کی مجموعی شکل۔ تھری ڈی لکس کی تہیں مہمانوں کے فون ہلانے پر حرکت کرتی ہیں۔"],
  ["colours", "Choose your colours", "اپنے رنگ چنیں", "Every palette is included. You can also mix your own.", "ہر رنگوں کا سیٹ شامل ہے۔ آپ اپنے رنگ خود بھی ملا سکتے ہیں۔"],
  ["ornament", "Choose the ornament", "نقش و نگار چنیں", "The artwork around your names: arches, florals, truck art, ajrak, phulkari and 3D paper art.", "آپ کے ناموں کے گرد آرٹ: محراب، پھول، ٹرک آرٹ، اجرک، پھلکاری اور تھری ڈی کاغذی آرٹ۔"],
  ["paper", "Choose the paper", "کاغذ چنیں", "The feel of the card background.", "کارڈ کے پس منظر کا احساس۔"],
  ["lettering", "Choose the lettering", "حروف کا انداز چنیں", "How your names look. Urdu text uses a matching Nastaliq font.", "آپ کے نام کیسے نظر آئیں۔ اردو عبارت کے لیے ہم آہنگ نستعلیق فونٹ استعمال ہوتا ہے۔"],
  ["opening", "Choose the opening", "کھلنے کا انداز چنیں", "What guests see first. The preview plays it: tap the card to open it.", "مہمان سب سے پہلے کیا دیکھیں۔ پیش نظارہ اسے چلاتا ہے: کھولنے کے لیے کارڈ کو ٹیپ کریں۔"],
  ["date", "How guests see the date", "مہمان تاریخ کیسے دیکھیں", "A small surprise: guests scratch or tap to see the big date.", "ایک چھوٹا سا سرپرائز: مہمان بڑی تاریخ دیکھنے کے لیے کھرچتے یا ٹیپ کرتے ہیں۔"],
  ["functions", "Functions and photos", "فنکشنز اور تصاویر", "Mehndi, Barat and Walima each count as one function. Single extra functions can be added at checkout.", "مہندی، بارات اور ولیمہ ہر ایک، ایک فنکشن شمار ہوتا ہے۔ اکیلے اضافی فنکشن چیک آؤٹ پر شامل کیے جا سکتے ہیں۔"],
  ["music", "Choose the music", "موسیقی چنیں", "It plays softly when the card opens. Guests can switch it off.", "کارڈ کھلنے پر آہستہ بجتی ہے۔ مہمان اسے بند کر سکتے ہیں۔"],
  ["shows", "What your card shows", "کارڈ پر کیا نظر آئے", "Your names are always at the top. Parts without details hide by themselves.", "آپ کے نام ہمیشہ اوپر ہوتے ہیں۔ جن حصوں کی تفصیل نہ ہو وہ خود چھپ جاتے ہیں۔"],
  ["review", "Your design", "آپ کا ڈیزائن", "Check your choices, then save. Next you add your names, functions and photos.", "اپنے انتخاب دیکھ لیں، پھر محفوظ کریں۔ اس کے بعد آپ اپنے نام، فنکشنز اور تصاویر شامل کریں گے۔"],
];

const ALL_MUSIC = [...MUSIC_OPTIONS.map((m) => ({ id: m.id, instrument: "classic", mood: "classic" })), ...MUSIC_LIBRARY];

const startFunctions = (c) => {
  const f = c?.fields ?? {};
  return [f.mainFunctionName || c?.name || "Main function", ...(f.extraFunctions ?? [])];
};

export function CardDesigner({ categories, bases }) {
  const router = useRouter();
  const { lang, t } = useLang();
  const L = (pair) => pair[lang === "ur" ? 1 : 0];
  const [step, setStep] = useState(0);
  const [seen, setSeen] = useState(0);
  const [catId, setCatId] = useState(() => (categories.find((c) => c.id === "wedding") ?? categories[0])?.id);
  const [design, setDesign] = useState(DEFAULT_DESIGN);
  const [cover, setCover] = useState("envelope-card");
  const [coverSound, setCoverSound] = useState(true);
  const [music, setMusic] = useState("g-sitar-yaman");
  const category = categories.find((c) => c.id === catId) ?? categories[0];
  const [functions, setFunctions] = useState(() => startFunctions(category));
  const [extra, setExtra] = useState("");
  const [saving, setSaving] = useState(false);
  const player = useRef(null);
  const [playing, setPlaying] = useState(null);
  // filters per step
  const [f, setF] = useState({ frame: "all", pal: "all", orn: "all", paper: "all", kind: "all", fx: "all", reveal: "all", instr: "all", mood: "all" });
  const setFilter = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const base = bases[category?.id];
  const id = STEPS[step][0];

  useEffect(() => () => player.current?.stop(), []);

  // Coming back (from the details page, or a later visit): reopen the saved design.
  const [restored, setRestored] = useState(null);
  const ready = useRef(false);
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      const c = d && categories.find((x) => x.id === d.categoryId);
      if (c) {
        const back = new URLSearchParams(window.location.search).get("back") === "1";
        setCatId(c.id);
        setDesign(cleanDesign(d.design) ?? DEFAULT_DESIGN);
        if (typeof d.cover === "string") setCover(d.cover);
        if (typeof d.coverSound === "boolean") setCoverSound(d.coverSound);
        if (typeof d.music === "string") setMusic(d.music);
        if (Array.isArray(d.functions) && d.functions.length) setFunctions(d.functions);
        setSeen(STEPS.length - 1);
        setStep(back ? STEPS.length - 1 : 0);
        setRestored(back ? "back" : "later");
      }
    } catch {}
    ready.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startOver() {
    try {
      localStorage.removeItem(DRAFT_KEY);
      localStorage.removeItem(DETAILS_KEY);
    } catch {}
    const c = categories.find((x) => x.id === "wedding") ?? categories[0];
    setCatId(c.id);
    setDesign(DEFAULT_DESIGN);
    setCover("envelope-card");
    setCoverSound(true);
    setMusic("g-sitar-yaman");
    setFunctions(startFunctions(c));
    setStep(0);
    setSeen(0);
    setRestored(null);
  }
  // Music only plays on the music step.
  useEffect(() => {
    if (id !== "music") stopMusic();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const draft = { categoryId: category?.id, design, cover, coverSound, music, functions };
  // Every change is kept straight away, so nothing is lost if the customer leaves and comes back.
  const firstSave = useRef(true);
  useEffect(() => {
    if (!ready.current || !category) return;
    // Not on first load: a visitor who only looks around should not get a "saved design".
    if (firstSave.current) return void (firstSave.current = false);
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draft, savedAt: Date.now() }));
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category?.id, design, cover, coverSound, music, functions]);
  const data = useMemo(() => {
    if (!category) return null;
    const d = dataFromDraft({ ...defaultData(category), uiLang: lang }, draft);
    return { ...d, photoUrl: design.show.photo ? samplePhoto(design.colors) : "" };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, design, cover, music, functions, lang]);

  // ---- the long lists, filtered (each grid shows a page at a time) ----
  const lay = shapeOf(design);
  const layouts = useMemo(() => LAYOUTS.filter((x) => f.frame === "all" || x.frame === f.frame), [f.frame]);
  const palettes = useMemo(() => PALETTE_CHOICES.filter((x) => f.pal === "all" || x[3] === f.pal), [f.pal]);
  const ornaments = useMemo(() => ORNAMENTS.filter((x) => f.orn === "all" || x.group === f.orn), [f.orn]);
  const papers = useMemo(() => PAPERS.filter((x) => f.paper === "all" || x.id.split(":")[1] === f.paper || (f.paper === "plain" && !x.id.includes(":"))), [f.paper]);
  const letterings = useMemo(() => LETTERINGS.filter((x) => (f.kind === "all" || x.kind === f.kind) && (f.fx === "all" || x.fx === f.fx)), [f.kind, f.fx]);
  const reveals = useMemo(() => DATE_REVEALS.filter((x) => f.reveal === "all" || x.mode === f.reveal), [f.reveal]);
  const tracks = useMemo(() => ALL_MUSIC.filter((x) => (f.instr === "all" || x.instrument === f.instr) && (f.mood === "all" || x.mood === f.mood)), [f.instr, f.mood]);
  const pages = {
    layout: useShowMore(layouts, 12, f.frame),
    colours: useShowMore(palettes, 32, f.pal),
    ornament: useShowMore(ornaments, 12, f.orn),
    paper: useShowMore(papers, 12, f.paper),
    lettering: useShowMore(letterings, 24, f.kind + f.fx),
    date: useShowMore(reveals, 24, f.reveal),
    music: useShowMore(tracks, 30, f.instr + f.mood),
  };

  if (!category || !base || !data) {
    return <div className="mx-auto max-w-md px-5 pt-40 text-center text-white/60">{t("No designs are available yet.", "ابھی کوئی ڈیزائن دستیاب نہیں۔")}</div>;
  }

  const setD = (patch) => setDesign((d) => ({ ...d, ...patch }));
  const go = (n) => {
    const next = Math.max(0, Math.min(STEPS.length - 1, n));
    setStep(next);
    setSeen((s) => Math.max(s, next));
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  function chooseCategory(c) {
    setCatId(c.id);
    setFunctions(startFunctions(c));
  }

  function stopMusic() {
    player.current?.stop();
    player.current = null;
    setPlaying(null);
  }
  function toggleMusic(mid) {
    if (playing === mid) return stopMusic();
    stopMusic();
    player.current = createPlayer(mid);
    player.current?.start();
    setPlaying(player.current ? mid : null);
  }

  function save() {
    setSaving(true);
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draft, savedAt: Date.now() }));
    } catch {}
    router.push(`/create/${base.id}?category=${category.slug}&design=1`);
  }

  const fnGroups = [
    [t("For this event", "اس تقریب کے لیے"), startFunctions(category)],
    ...FUNCTION_GROUPS.filter((g) => SHAADI.includes(category.id) || g[0] !== "Shaadi").map(([en, ur, list]) => [t(en, ur), list]),
  ];
  const fnOrder = [...new Set([...fnGroups.flatMap((g) => g[1]), ...functions])];
  const toggleFn = (name) =>
    setFunctions((list) => {
      if (list.includes(name)) return list.length > 1 ? list.filter((x) => x !== name) : list;
      if (list.length >= 8) return list;
      return fnOrder.filter((x) => x === name || list.includes(x));
    });

  const [title, titleUr, sub, subUr] = STEPS[step].slice(1);
  const mini = (patch) => <InvitationCard template={base} data={{ ...data, design: { ...design, ...patch } }} />;
  const count = (n) => <span className="ms-1 opacity-60">({n})</span>;
  const designed = applyDesign(base, design);

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-5 pb-16 pt-28 lg:grid-cols-[1fr_400px]">
      <div className="order-2 min-w-0 lg:order-1">
        <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
          {t(`Design your own card • Step ${step + 1} of ${STEPS.length}`, `اپنا کارڈ خود ڈیزائن کریں • قدم ${step + 1} از ${STEPS.length}`)}
        </div>
        <h1 className="mt-2 font-display text-3xl text-white md:text-4xl">{t(title, titleUr)}</h1>
        <p className="mt-2 max-w-2xl text-sm text-white/60">{t(sub, subUr)}</p>
        {restored ? (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-gold/10 px-4 py-3 text-sm text-white/80">
            <span>
              {restored === "back"
                ? t("✓ Your design and everything you typed are saved. Change anything, then save again.", "✓ آپ کا ڈیزائن اور لکھی ہوئی تفصیلات محفوظ ہیں۔ جو چاہیں بدلیں، پھر دوبارہ محفوظ کریں۔")
                : t("✓ We kept the design you started last time.", "✓ آپ کا پچھلی بار شروع کیا ڈیزائن محفوظ ہے۔")}
            </span>
            <button type="button" onClick={startOver} className="text-xs text-gold underline">
              {t("Start a new design", "نیا ڈیزائن شروع کریں")}
            </button>
          </div>
        ) : null}

        {/* progress */}
        <div className="scrollbar-thin mt-5 flex gap-1.5 overflow-x-auto pb-1" role="tablist">
          {STEPS.map((s, i) => (
            <button
              key={s[0]}
              role="tab"
              aria-selected={i === step}
              disabled={i > seen}
              onClick={() => go(i)}
              title={t(s[1], s[2])}
              className={`h-1.5 min-w-6 flex-1 rounded-full transition ${i === step ? "bg-gold" : i <= seen ? "bg-gold/40 hover:bg-gold/70" : "bg-white/10"}`}
            />
          ))}
        </div>

        <div className="mt-6 space-y-4">
          {/* ---------- occasion ---------- */}
          {id === "occasion" ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => chooseCategory(c)}
                  className={`flex flex-col items-center gap-2 rounded-2xl p-4 text-center transition ${c.id === catId ? "bg-gold/15 ring-2 ring-gold" : "bg-white/5 hover:bg-white/10"}`}
                >
                  <CategoryIcon id={c.id} emoji={c.icon} color={c.color} className="h-9 w-9" />
                  <span className={`text-sm ${c.id === catId ? "font-semibold text-gold" : "text-white"}`}>{catName(lang, c)}</span>
                </button>
              ))}
            </div>
          ) : null}

          {/* ---------- layout ---------- */}
          {id === "layout" ? (
            <>
              <div className="glass flex items-center justify-between gap-4 rounded-2xl p-4">
                <div>
                  <div className="font-semibold text-white">✦ {t("3D Luxe", "تھری ڈی لکس")}</div>
                  <div className="text-xs text-white/55">{t("Works with every shape: the artwork, sparkles and names move on separate layers.", "ہر شکل کے ساتھ: آرٹ، چمک اور نام الگ تہوں میں حرکت کرتے ہیں۔")}</div>
                </div>
                <Switch on={lay.luxe} onChange={(v) => setD({ luxe: v })} />
              </div>
              <Chips
                value={f.frame}
                onChange={(v) => setFilter("frame", v)}
                items={[["all", t(`All ${LAYOUTS.length * 2} layouts`, `تمام ${LAYOUTS.length * 2} شکلیں`)], ...FRAMES.map((x) => [x.id, L(x.label)])]}
              />
              <Grid page={pages.layout} cols="grid-cols-2 sm:grid-cols-3" t={t}>
                {(o) => (
                  <Tile key={o.id} on={lay.shape.id === o.shape && lay.frame.id === o.frame} onClick={() => setD({ layout: o.shape, frame: o.frame })}>
                    <div className="p-3">{mini({ layout: o.shape, frame: o.frame })}</div>
                    <Caption title={L(o.label)} sub={L(o.sub)} />
                  </Tile>
                )}
              </Grid>
            </>
          ) : null}

          {/* ---------- colours ---------- */}
          {id === "colours" ? (
            <>
              <Chips value={f.pal} onChange={(v) => setFilter("pal", v)} items={PALETTE_GROUPS.map(([k, en, ur]) => [k, k === "all" ? t(`All ${PALETTE_CHOICES.length}`, `تمام ${PALETTE_CHOICES.length}`) : t(en, ur)])} />
              <Grid page={pages.colours} cols="grid-cols-3 sm:grid-cols-4 md:grid-cols-6" t={t}>
                {([key, en, ur]) => {
                  const pal = ALL_PALETTES[key];
                  const on = design.palette === key;
                  return (
                    <button key={key} onClick={() => setD({ palette: key, colors: pal })} className={`overflow-hidden rounded-2xl text-left transition ${on ? "ring-2 ring-gold" : "ring-1 ring-white/10 hover:ring-white/30"}`}>
                      <div className="flex h-12 items-center justify-center gap-1" style={{ background: `radial-gradient(100% 90% at 50% 0%, ${pal.bg2}, ${pal.bg})` }}>
                        {[pal.primary, pal.accent, pal.text].map((c, i) => (
                          <span key={i} className="h-4 w-4 rounded-full ring-1 ring-black/10" style={{ background: c }} />
                        ))}
                      </div>
                      <div className={`truncate px-2 py-1.5 text-[11px] ${on ? "font-semibold text-gold" : "text-white/80"}`}>{t(en, ur)}</div>
                    </button>
                  );
                }}
              </Grid>
              <div className={`glass rounded-2xl p-5 ${design.palette === "custom" ? "ring-2 ring-gold" : ""}`}>
                <div className="font-semibold text-white">{t("Mix your own", "اپنے رنگ ملائیں")}</div>
                <div className="mt-1 text-xs text-white/50">{t("Start from any palette above, then change any colour.", "اوپر سے کوئی بھی سیٹ چنیں، پھر کوئی بھی رنگ بدلیں۔")}</div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {COLOR_ROLES.map(([k, en, ur]) => (
                    <label key={k} className="flex items-center gap-2 text-xs text-white/75">
                      <input
                        type="color"
                        value={design.colors[k]}
                        onChange={(e) => setD({ palette: "custom", colors: { ...design.colors, [k]: e.target.value } })}
                        className="h-9 w-9 shrink-0 cursor-pointer rounded-lg border border-white/15 bg-transparent p-0.5"
                      />
                      {t(en, ur)}
                    </label>
                  ))}
                </div>
              </div>
            </>
          ) : null}

          {/* ---------- ornament ---------- */}
          {id === "ornament" ? (
            <>
              <Chips value={f.orn} onChange={(v) => setFilter("orn", v)} items={ORNAMENT_GROUPS.map(([k, en, ur]) => [k, k === "all" ? t(`All ${ORNAMENTS.length}`, `تمام ${ORNAMENTS.length}`) : t(en, ur)])} />
              <Grid page={pages.ornament} cols="grid-cols-2 sm:grid-cols-3" t={t}>
                {(o) => (
                  <Tile key={o.id} on={design.ornament === o.id} onClick={() => setD({ ornament: o.id })}>
                    <div className="p-3">{mini({ ornament: o.id })}</div>
                    <Caption title={L(o.label)} />
                  </Tile>
                )}
              </Grid>
            </>
          ) : null}

          {/* ---------- paper ---------- */}
          {id === "paper" ? (
            <>
              <Chips
                value={f.paper}
                onChange={(v) => setFilter("paper", v)}
                items={[["all", t(`All ${PAPERS.length}`, `تمام ${PAPERS.length}`)], ["plain", t("Natural", "قدرتی")], ["deep", t("Deep", "گہرا")], ["gold", t("Gold-tinted", "سنہری رنگت")], ["deepgold", t("Deep gold", "گہرا سنہرا")]]}
              />
              <Grid page={pages.paper} cols="grid-cols-2 sm:grid-cols-3" t={t}>
                {(o) => (
                  <Tile key={o.id} on={design.paper === o.id} onClick={() => setD({ paper: o.id })}>
                    <div className="p-3">{mini({ paper: o.id })}</div>
                    <Caption title={L(o.label)} />
                  </Tile>
                )}
              </Grid>
              <p className="text-xs text-white/45">{t(`${PAPER_FAMILIES.length} textures, each natural, deep, gold-tinted or deep gold.`, `${PAPER_FAMILIES.length} قسم کے کاغذ، ہر ایک قدرتی، گہرا، سنہری یا گہرا سنہرا۔`)}</p>
            </>
          ) : null}

          {/* ---------- lettering ---------- */}
          {id === "lettering" ? (
            <>
              <Chips value={f.kind} onChange={(v) => setFilter("kind", v)} items={[["all", t(`All ${LETTERINGS.length}`, `تمام ${LETTERINGS.length}`)], ...FONT_KINDS.map(([k, en, ur]) => [k, t(en, ur)])]} />
              <Chips value={f.fx} onChange={(v) => setFilter("fx", v)} items={[["all", t("Every finish", "ہر انداز")], ...LETTER_FX.map(([k, en, ur]) => [k, t(en, ur)])]} />
              <Grid page={pages.lettering} cols="grid-cols-1 sm:grid-cols-2 md:grid-cols-3" t={t}>
                {(o) => {
                  const on = design.lettering === o.font && (design.letterFx ?? "plain") === o.fx;
                  return (
                    <button
                      key={o.id}
                      onClick={() => setD({ lettering: o.font, letterFx: o.fx })}
                      className={`rounded-2xl p-4 text-center transition ${on ? "ring-2 ring-gold" : "ring-1 ring-white/10 hover:ring-white/30"}`}
                      style={{ background: `radial-gradient(100% 90% at 50% 0%, ${design.colors.bg2}, ${design.colors.bg})`, color: design.colors.primary }}
                    >
                      <LetterSample font={o.font} fx={o.fx} p={design.colors} text={[data.name1, data.name2].filter(Boolean).join(" & ")} />
                      <div dir="rtl" className="mt-1" style={{ fontFamily: "var(--font-urdu)", fontSize: 15, lineHeight: 2, color: design.colors.text }}>
                        عائشہ اور احمد
                      </div>
                      <div className={`text-[11px] ${on ? "font-semibold" : "opacity-70"}`} style={{ color: design.colors.text }}>
                        {o.label[0]} · {L(o.sub)}
                      </div>
                    </button>
                  );
                }}
              </Grid>
            </>
          ) : null}

          {/* ---------- opening ---------- */}
          {id === "opening" ? <CoverPicker value={cover} onChange={setCover} sound={coverSound} onSound={setCoverSound} template={designed} data={data} /> : null}

          {/* ---------- date ---------- */}
          {id === "date" ? (
            <>
              <Chips value={f.reveal} onChange={(v) => setFilter("reveal", v)} items={[["all", t(`All ${DATE_REVEALS.length}`, `تمام ${DATE_REVEALS.length}`)], ...REVEAL_MODES.map(([k, en, ur]) => [k, t(en, ur)]), ["plain", t("No surprise", "بغیر سرپرائز")]]} />
              <Grid page={pages.date} cols="grid-cols-2 sm:grid-cols-3 md:grid-cols-4" t={t}>
                {(o) => {
                  const on = revealOf(design.dateReveal).id === o.id;
                  const skin = REVEAL_SKINS.find((s) => s[0] === o.skin);
                  const stops = skin?.[3] ?? [design.colors.primary, design.colors.accent, design.colors.primary, design.colors.bg2];
                  return (
                    <Tile key={o.id} on={on} onClick={() => setD({ dateReveal: o.id })}>
                      <div className="m-2 grid h-16 place-items-center rounded-xl text-2xl" style={{ background: o.mode === "plain" ? design.colors.bg : `linear-gradient(135deg, ${stops[0]}, ${stops[1]} 45%, ${stops[2]} 58%, ${stops[3]})` }}>
                        <span className="font-semibold" style={{ color: o.mode === "plain" ? design.colors.primary : "rgba(0,0,0,.45)" }}>{{ scratch: "≋", tap: "↻", doors: "◫", slide: "⇆", hold: "◔", shatter: "✶", plain: "26" }[o.mode]}</span>
                      </div>
                      <Caption title={L(o.label)} sub={L(o.sub)} />
                    </Tile>
                  );
                }}
              </Grid>
            </>
          ) : null}

          {/* ---------- functions & photos ---------- */}
          {id === "functions" ? (
            <>
              <div className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-white">{t("Your functions", "آپ کے فنکشنز")}</div>
                  <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">
                    {t(`${functions.length} of 8 function${functions.length > 1 ? "s" : ""}`, `8 میں سے ${functions.length} فنکشن`)}
                  </span>
                </div>
                {fnGroups.map(([g, list]) => (
                  <div key={g} className="mt-4">
                    <div className="mb-2 text-xs uppercase tracking-wider text-white/45">{g}</div>
                    <div className="flex flex-wrap gap-2">
                      {list.map((n) => {
                        const on = functions.includes(n);
                        return (
                          <button
                            key={n}
                            onClick={() => toggleFn(n)}
                            aria-pressed={on}
                            className={`rounded-full px-3.5 py-1.5 text-sm transition ${on ? "bg-gold font-semibold text-ink" : "bg-white/5 text-white/80 hover:bg-white/10"}`}
                          >
                            {on ? "✓ " : "+ "}
                            {word(lang, n)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <form
                  className="mt-5 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const n = extra.trim().slice(0, 40);
                    if (n && !functions.includes(n) && functions.length < 8) setFunctions([...functions, n]);
                    setExtra("");
                  }}
                >
                  <input dir="auto" className="input" value={extra} onChange={(e) => setExtra(e.target.value)} placeholder={t("Add your own, e.g. Family lunch", "اپنا فنکشن لکھیں، مثلاً خاندانی کھانا")} />
                  <button className="btn-ghost shrink-0 rounded-xl px-4 text-sm text-white" disabled={functions.length >= 8}>
                    {t("Add", "شامل کریں")}
                  </button>
                </form>
                <p className="mt-3 text-xs text-white/50">{t("Dates, times and venues for each one come next, in the details.", "ہر فنکشن کی تاریخ، وقت اور جگہ اگلے مرحلے میں تفصیلات میں لکھیں۔")}</p>
              </div>
              <div className="glass space-y-3 rounded-2xl p-5">
                <div className="font-semibold text-white">{t("Photos", "تصاویر")}</div>
                <Toggle on={design.show.photo} onChange={(v) => setD({ show: { ...design.show, photo: v } })} label={t("A round photo on the card", "کارڈ پر گول تصویر")} />
                <Toggle on={design.show.gallery} onChange={(v) => setD({ show: { ...design.show, gallery: v } })} label={t("A photo gallery on the guest page (up to 8)", "مہمان صفحے پر تصاویر کی گیلری (8 تک)")} />
                <p className="text-xs text-white/50">{t("You upload the photos in the next step.", "تصاویر آپ اگلے مرحلے میں لگائیں گے۔")}</p>
              </div>
            </>
          ) : null}

          {/* ---------- music ---------- */}
          {id === "music" ? (
            <>
              <Chips value={f.instr} onChange={(v) => setFilter("instr", v)} items={[["all", t(`All ${ALL_MUSIC.length}`, `تمام ${ALL_MUSIC.length}`)], ...INSTRUMENTS.map(([k, en, ur]) => [k, t(en, ur)]), ["classic", t("Classic", "پرانی دھنیں")]]} />
              <Chips value={f.mood} onChange={(v) => setFilter("mood", v)} items={[["all", t("Every mood", "ہر انداز")], ...MOOD_LIST.map(([k, en, ur]) => [k, t(en, ur)])]} />
              <Grid page={pages.music} cols="grid-cols-1 sm:grid-cols-2" t={t}>
                {(m) => {
                  const on = music === m.id;
                  return (
                    <div key={m.id} className={`flex items-center gap-3 rounded-2xl p-3 transition ${on ? "bg-gold/15 ring-2 ring-gold" : "bg-white/5"}`}>
                      <button onClick={() => setMusic(m.id)} className={`flex-1 text-left text-sm ${on ? "font-semibold text-gold" : "text-white"}`}>
                        {m.id === "none" ? t("No music", "موسیقی نہیں") : musicLabel(m.id, lang)}
                      </button>
                      {m.id !== "none" ? (
                        <button
                          onClick={() => {
                            setMusic(m.id);
                            toggleMusic(m.id);
                          }}
                          className="btn-ghost shrink-0 rounded-full px-3 py-1.5 text-xs text-white"
                        >
                          {playing === m.id ? "⏸" : "▶"} {t("Listen", "سنیں")}
                        </button>
                      ) : null}
                    </div>
                  );
                }}
              </Grid>
              <p className="text-xs text-white/50">{t("Every tune is original and made live in the browser. You can also use your own song link in the details later.", "ہر دھن اصل ہے اور براؤزر میں بنتی ہے۔ بعد میں تفصیلات میں اپنے گانے کا لنک بھی لگا سکتے ہیں۔")}</p>
            </>
          ) : null}

          {/* ---------- what the card shows ---------- */}
          {id === "shows" ? (
            <div className="glass space-y-3 rounded-2xl p-5">
              <div className="flex items-center gap-2 text-sm text-white/60">
                <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">{t("Always shown", "ہمیشہ نظر آئیں")}</span>
                {t("Names, date and venue", "نام، تاریخ اور جگہ")}
              </div>
              {SHOW_PARTS.map(([k, en, ur]) => (
                <Toggle key={k} on={design.show[k] !== false} onChange={(v) => setD({ show: { ...design.show, [k]: v } })} label={t(en, ur)} />
              ))}
            </div>
          ) : null}

          {/* ---------- review ---------- */}
          {id === "review" ? (
            <div className="glass divide-y divide-white/10 rounded-2xl">
              {[
                ["occasion", catName(lang, category)],
                ["layout", `${L(lay.shape.label)} · ${L(lay.frame.label)}${lay.luxe ? " · 3D Luxe" : ""}`],
                ["colours", design.palette === "custom" ? t("Your own mix", "آپ کا اپنا مکس") : t(...PALETTE_CHOICES.find((x) => x[0] === design.palette).slice(1, 3))],
                ["ornament", L(ORNAMENTS.find((x) => x.id === design.ornament).label)],
                ["paper", L(PAPERS.find((x) => x.id === design.paper).label)],
                ["lettering", `${LETTERINGS.find((x) => x.font === design.lettering)?.label[0]} · ${t(...LETTER_FX.find((x) => x[0] === (design.letterFx ?? "plain")).slice(1))}`],
                ["opening", `${getCover(cover).name} (${L(KIND_LABEL[getCover(cover).kind])})`],
                ["date", L(revealOf(design.dateReveal).label)],
                ["functions", `${functions.map((n) => word(lang, n)).join(" • ")}${design.show.photo ? t(" • photo", " • تصویر") : ""}`],
                ["music", music === "none" ? t("No music", "موسیقی نہیں") : musicLabel(music, lang)],
                ["shows", SHOW_PARTS.filter(([k]) => design.show[k] !== false).map(([, en, ur]) => t(en, ur)).join(", ") || t("Names, date and venue only", "صرف نام، تاریخ اور جگہ")],
              ].map(([sid, value]) => {
                const s = STEPS.findIndex((x) => x[0] === sid);
                return (
                  <div key={sid} className="flex items-center gap-4 px-5 py-3.5">
                    <div className="w-36 shrink-0 text-xs uppercase tracking-wider text-white/50">{t(STEPS[s][1], STEPS[s][2]).replace(/^Choose (the |your )?/, "")}</div>
                    <div className="min-w-0 flex-1 text-sm text-white">{value}</div>
                    <button onClick={() => go(s)} className="shrink-0 text-xs text-gold underline">
                      {t("Change", "بدلیں")}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* navigation */}
        <div className="sticky bottom-4 z-20 mt-8 flex gap-3">
          {step > 0 ? (
            <button onClick={() => go(step - 1)} className="btn-ghost rounded-2xl px-6 py-4 text-sm text-white">
              {t("← Back", "→ واپس")}
            </button>
          ) : null}
          {id === "review" ? (
            <button onClick={save} disabled={saving} className="btn-gold flex-1 rounded-2xl py-4 text-base disabled:opacity-60">
              {saving ? t("Saving…", "محفوظ ہو رہا ہے…") : t("Save design & add details ✨", "ڈیزائن محفوظ کریں اور تفصیلات لکھیں ✨")}
            </button>
          ) : (
            <button onClick={() => go(step + 1)} className="btn-gold flex-1 rounded-2xl py-4 text-base">
              {t(`Next: ${STEPS[step + 1][1].replace(/^Choose /, "")} →`, `اگلا: ${STEPS[step + 1][2]} ←`)}
            </button>
          )}
        </div>
      </div>

      {/* preview */}
      <div className="order-1 lg:order-2">
        <div className="lg:sticky lg:top-24">
          <div className="mb-3 flex items-center justify-between text-xs uppercase tracking-widest text-white/50">
            <span>{t("Live preview", "براہ راست پیش نظارہ")}</span>
            <span>{lay.luxe ? t("Move over the card ✦", "کارڈ پر ماؤس لائیں ✦") : catName(lang, category)}</span>
          </div>
          {id === "opening" ? (
            <OpeningPreview key={cover} coverId={cover} sound={coverSound} template={base} data={data} t={t} />
          ) : (
            <TiltCard max={lay.luxe ? 5 : 8} className="mx-auto max-w-[360px] lg:max-w-none">
              {/* drop-shadow follows the card's outline (arches, scallops…), unlike a box shadow */}
              <div style={{ filter: "drop-shadow(0 18px 26px rgba(30,36,23,.32))" }}>
                <InvitationCard template={base} data={data} style={lay.shape.id === "rect" ? { borderRadius: 16 } : undefined} />
              </div>
            </TiltCard>
          )}
          {id === "date" && revealOf(design.dateReveal).mode !== "plain" ? (
            <div className="mt-6 rounded-2xl p-4" style={{ background: `radial-gradient(100% 70% at 50% 0%, ${design.colors.bg2}, ${design.colors.bg} 75%)` }}>
              <DateSurprise key={design.dateReveal} date={data.date} time={data.time} p={design.colors} t={t} mode={design.dateReveal} className="!mb-0" />
            </div>
          ) : null}
          {id === "date" ? <p className="mt-2 text-center text-xs text-white/45">{t("Try it: the preview works like the real thing.", "آزما کر دیکھیں: پیش نظارہ اصل کی طرح کام کرتا ہے۔")}</p> : null}
        </div>
      </div>
    </div>
  );
}

function OpeningPreview({ coverId, sound, template, data, t }) {
  const cover = getCover(coverId);
  const [stage, setStage] = useState("closed");
  const p = data.design.colors;
  const initials = [data.name1, data.name2].filter(Boolean).map((n) => n.trim()[0]?.toUpperCase()).join("");
  const names = [data.name1, data.name2].filter(Boolean).join(" & ");

  function open() {
    if (stage !== "closed") return;
    setStage("opening");
    if (sound) playOpeningSound(cover.kind);
    setTimeout(() => setStage("open"), OPEN_MS[cover.kind] + 300);
  }

  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl p-6" style={{ background: `radial-gradient(100% 70% at 50% 0%, ${p.bg2}, ${p.bg} 75%)` }}>
      <div className={cover.kind === "envelope" ? "w-full py-8" : "w-[82%]"}>
        {stage === "open" ? (
          <div style={{ animation: "pvin .6s ease-out" }}>
            <InvitationCard template={template} data={data} />
          </div>
        ) : (
          <button className="block w-full" onClick={open} aria-label={t("Open the card", "کارڈ کھولیں")}>
            <CoverOpener cover={cover} p={coverPalette(cover, p)} initials={initials} names={names} opening={stage === "opening"} card={<InvitationCard template={template} data={data} />} />
          </button>
        )}
        <style>{`@keyframes pvin{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}`}</style>
      </div>
      {stage === "open" ? (
        <button onClick={() => setStage("closed")} className="rounded-full px-4 py-2 text-xs" style={{ border: `1px solid ${p.primary}88`, color: p.primary }}>
          ↺ {t("Play again", "دوبارہ چلائیں")}
        </button>
      ) : (
        <div className="animate-pulse text-xs tracking-widest" style={{ color: p.primary }}>
          ✦ {t("Tap the card to open it", "کھولنے کے لیے کارڈ کو ٹیپ کریں")} ✦
        </div>
      )}
      <div className="text-[11px] opacity-60" style={{ color: p.text }}>
        {t(`${COVERS.length} covers to choose from`, `${COVERS.length} کور میں سے چنیں`)}
      </div>
    </div>
  );
}

/** A names sample in one font and finish (same look as on the card). */
function LetterSample({ font, fx, p, text }) {
  const style = {
    fontFamily: `var(--font-${font})`,
    fontSize: 26,
    lineHeight: 1.3,
    ...(fx === "foil"
      ? { backgroundImage: `linear-gradient(100deg, ${p.primary}, #fff6d0 30%, ${p.primary} 48%, #8a6d1f 66%, ${p.primary})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }
      : fx === "emboss"
        ? { textShadow: "0 1px 0 rgba(255,255,255,.35), 0 -1px 0 rgba(0,0,0,.35), 0 3px 6px rgba(0,0,0,.35)" }
        : {}),
  };
  return (
    <div className="truncate" style={style}>
      {text}
    </div>
  );
}

function Chips({ items, value, onChange }) {
  return (
    <ChipScroller>
      {items.map(([k, label]) => (
        <button
          key={k}
          data-active={value === k}
          onClick={() => onChange(k)}
          className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs ${value === k ? "bg-gold font-semibold text-ink" : "bg-white/5 text-white/70 hover:text-white"}`}
        >
          {label}
        </button>
      ))}
    </ChipScroller>
  );
}

function Grid({ page, cols, children, t }) {
  return (
    <>
      <div className={`grid gap-3 ${cols}`}>{page.visible.map((o) => children(o))}</div>
      {page.more ? (
        <div ref={page.sentinel} className="text-center">
          <button type="button" onClick={page.showMore} className="btn-ghost rounded-full px-5 py-2 text-sm text-white/80">
            {t(`Show more (${page.left} more)`, `مزید دکھائیں (${page.left} مزید)`)}
          </button>
        </div>
      ) : null}
    </>
  );
}

function Tile({ on, onClick, children }) {
  return (
    <button onClick={onClick} className={`overflow-hidden rounded-2xl text-left transition ${on ? "bg-gold/15 ring-2 ring-gold" : "bg-white/5 ring-1 ring-white/10 hover:ring-white/30"}`}>
      {children}
    </button>
  );
}

function Caption({ title, sub }) {
  return (
    <div className="px-3 pb-3">
      <div className="text-sm font-semibold text-white">{title}</div>
      {sub ? <div className="text-xs text-white/55">{sub}</div> : null}
    </div>
  );
}

function Switch({ on, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-gold" : "bg-white/15"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "start-[22px]" : "start-0.5"}`} />
    </button>
  );
}

function Toggle({ on, onChange, label }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm text-white/85">
      <span>{label}</span>
      <Switch on={on} onChange={onChange} />
    </div>
  );
}
