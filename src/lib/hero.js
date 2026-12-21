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
 * An event that is switched off, or has no design left, is skipped.
 */
export function heroSlides(categories, templates) {
  return HERO_EVENTS.flatMap(([id, preferred]) => {
    const category = categories.find((c) => c.id === id);
    if (!category) return [];
    const all = templates.filter((t) => t.categoryIds.includes(id));
    // Drawn designs only: uploaded artwork and HTML designs are large and are not sent to the home page.
    const drawn = all.filter((t) => !t.bgImage && !t.html);
    const template = drawn.find((t) => t.id === preferred) ?? drawn.find((t) => t.featured) ?? drawn[0];
    return template ? [{ category, template, count: all.length, bg: heroShade(category.color) }] : [];
  });
}
