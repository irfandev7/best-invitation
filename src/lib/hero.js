/**
 * The home page hero: one slide per event, each with that event's colour and one of its cards.
 * Shared by the server (which picks the slides) and the browser; no database access here.
 */

/** Events shown, in order, each with the card we would like to show for it. */
const HERO_EVENTS = [
  ["wedding", "t006"],
  ["nikah", "t002"],
  ["mehndi", "t011"],
  ["barat", "t001"],
  ["walima", "t005"],
  ["engagement", "t004"],
  ["birthday", "t019"],
  ["aqiqah", "t023"],
];

export const MAX_HERO_SLIDES = 12;
export const MAX_HERO_FACTS = 4;

/**
 * The words and buttons of the hero, editable in Admin > Hero & seasons.
 * "{designs}" in any text is replaced by the number of designs in the catalogue.
 */
export const DEFAULT_HERO = {
  kicker: "Digital invitation cards",
  kickerUr: "ڈیجیٹل دعوت نامے",
  title: "Beautiful invitation cards for every celebration",
  titleUr: "ہر خوشی کے لیے خوبصورت دعوت نامے",
  text: "Choose a design, add your details and share one link on WhatsApp. Your guests open the card straight away, on any phone.",
  textUr: "ڈیزائن چنیں، اپنی تفصیل لکھیں اور ایک لنک واٹس ایپ پر بھیج دیں۔ مہمان کسی بھی فون پر فوراً کارڈ دیکھ لیتے ہیں۔",
  cta1Label: "Create your invitation",
  cta1LabelUr: "اپنا دعوت نامہ بنائیں",
  cta1Href: "/categories",
  cta2Label: "Browse all designs",
  cta2LabelUr: "تمام ڈیزائن دیکھیں",
  cta2Href: "/templates",
  facts: [
    { text: "{designs} ready designs", textUr: "{designs} تیار ڈیزائن" },
    { text: "One link to share on WhatsApp", textUr: "واٹس ایپ کے لیے ایک لنک" },
    { text: "English and Urdu", textUr: "انگریزی اور اردو" },
  ],
  showSeasons: true,
  slides: HERO_EVENTS.map(([category, template]) => ({ category, template })),
};

const str = (v, max = 300) => (typeof v === "string" ? v.slice(0, max).trim() : "");
const href = (v) => {
  const s = str(v, 300);
  return /^\/(?!\/)[^\s]*$/.test(s) || s.startsWith("#") || /^https?:\/\/[^\s]+$/i.test(s) ? s : "";
};
const slug = (v) => str(v, 60).toLowerCase().replace(/[^a-z0-9_-]/g, "");

/** Sanitises what the admin saved; an empty heading or button falls back to the built-in one. */
export function cleanHero(b) {
  const h = b && typeof b === "object" ? b : {};
  const slides = (Array.isArray(h.slides) ? h.slides : [])
    .slice(0, MAX_HERO_SLIDES)
    .map((s) => ({ category: slug(s?.category), template: slug(s?.template) }))
    .filter((s) => s.category);
  return {
    kicker: str(h.kicker, 60),
    kickerUr: str(h.kickerUr, 60),
    title: str(h.title, 90) || DEFAULT_HERO.title,
    titleUr: str(h.titleUr, 90),
    text: str(h.text, 260),
    textUr: str(h.textUr, 260),
    cta1Label: str(h.cta1Label, 40) || DEFAULT_HERO.cta1Label,
    cta1LabelUr: str(h.cta1LabelUr, 40),
    cta1Href: href(h.cta1Href) || DEFAULT_HERO.cta1Href,
    cta2Label: str(h.cta2Label, 40),
    cta2LabelUr: str(h.cta2LabelUr, 40),
    cta2Href: href(h.cta2Href),
    facts: (Array.isArray(h.facts) ? h.facts : [])
      .slice(0, MAX_HERO_FACTS)
      .map((f) => ({ text: str(f?.text, 60), textUr: str(f?.textUr, 60) }))
      .filter((f) => f.text),
    showSeasons: h.showSeasons !== false,
    slides: slides.length ? slides : structuredClone(DEFAULT_HERO.slides),
  };
}

/** Set in sessionStorage once the opening curtain has played, so it shows once per visit. */
export const INTRO_KEY = "bi_intro";
/** Fired on `window` when the curtain starts to lift (or straight away when it is skipped). */
export const INTRO_EVENT = "bi:intro-done";

/**
 * A tiny script for the page, placed after the curtain and the hero. When the curtain has already
 * played in this visit it hides it and marks the hero, so the first slide is there at once instead
 * of waiting for the page's scripts to load.
 */
export const introSkipScript = () =>
  `try{if(sessionStorage.getItem(${JSON.stringify(INTRO_KEY)})){var i=document.getElementById("bi-intro"),h=document.querySelector(".eh");if(i)i.style.display="none";if(h)h.setAttribute("data-seen","")}}catch(e){}`;

/**
 * The event's own colour, darkened just enough for cream text to read on it.
 * Bright colours (marigold, pink) keep their hue; already dark ones stay as they are.
 */
export function heroShade(hex, target = 0.33) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex ?? "");
  if (!m) return "#3b4a1f";
  const rgb = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  const luma = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
  const k = luma > target ? target / luma : 1;
  return `#${rgb.map((v) => Math.round(v * k).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Slides for the hero from the live catalogue: [{ category, template, count, bg }].
 * `picks` is the admin's list of { category, template }. An event that is switched off, or has no
 * design left, is skipped; a card that is gone is replaced by another of the same event.
 */
export function heroSlides(categories, templates, picks = DEFAULT_HERO.slides) {
  const seen = new Set();
  return picks.flatMap(({ category: id, template: preferred }) => {
    const category = categories.find((c) => c.id === id || c.slug === id);
    if (!category || seen.has(category.id)) return [];
    seen.add(category.id);
    const all = templates.filter((t) => t.categoryIds.includes(category.id));
    // Drawn designs only: uploaded artwork and HTML designs are large and are not sent to the home page.
    const drawn = all.filter((t) => !t.bgImage && !t.html);
    const template = drawn.find((t) => t.id === preferred) ?? drawn.find((t) => t.featured) ?? drawn[0];
    return template ? [{ category, template, count: all.length, bg: heroShade(category.color) }] : [];
  });
}
