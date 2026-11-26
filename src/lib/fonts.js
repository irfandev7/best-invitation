/**
 * Heading fonts for invitation names. Each one is loaded in src/app/fonts.js as the CSS
 * variable --font-<id>. `cw` is the rough average glyph width (em) used to fit long names;
 * `kind` groups them in the designer (script fonts also get script spacing on the card).
 */
export const FONT_LIST = [
  // the original six
  { id: "script", label: "Great Vibes", kind: "script", cw: 0.4 },
  { id: "classic", label: "Cinzel", kind: "royal", cw: 0.74 },
  { id: "elegant", label: "Cormorant Garamond", kind: "serif", cw: 0.47 },
  { id: "serif", label: "Playfair Display", kind: "serif", cw: 0.56 },
  { id: "sans", label: "Poppins", kind: "modern", cw: 0.66 },
  { id: "round", label: "Fredoka", kind: "playful", cw: 0.56 },
  // script
  { id: "pinyon", label: "Pinyon Script", kind: "script", cw: 0.46 },
  { id: "parisienne", label: "Parisienne", kind: "script", cw: 0.44 },
  { id: "alexbrush", label: "Alex Brush", kind: "script", cw: 0.4 },
  { id: "allura", label: "Allura", kind: "script", cw: 0.38 },
  { id: "tangerine", label: "Tangerine", kind: "script", cw: 0.3 },
  { id: "dancing", label: "Dancing Script", kind: "script", cw: 0.45 },
  { id: "sacramento", label: "Sacramento", kind: "script", cw: 0.38 },
  { id: "rouge", label: "Rouge Script", kind: "script", cw: 0.38 },
  { id: "italianno", label: "Italianno", kind: "script", cw: 0.32 },
  { id: "satisfy", label: "Satisfy", kind: "script", cw: 0.45 },
  { id: "kaushan", label: "Kaushan Script", kind: "script", cw: 0.5 },
  { id: "mrdehaviland", label: "Mr De Haviland", kind: "script", cw: 0.38 },
  { id: "monsieur", label: "Monsieur La Doulaise", kind: "script", cw: 0.42 },
  { id: "petitformal", label: "Petit Formal Script", kind: "script", cw: 0.52 },
  { id: "herrvon", label: "Herr Von Muellerhoff", kind: "script", cw: 0.34 },
  { id: "lobster", label: "Lobster", kind: "playful", cw: 0.48 },
  { id: "pacifico", label: "Pacifico", kind: "playful", cw: 0.56 },
  // royal & serif display
  { id: "cinzeldeco", label: "Cinzel Decorative", kind: "royal", cw: 0.8 },
  { id: "marcellus", label: "Marcellus", kind: "royal", cw: 0.62 },
  { id: "cormorantsc", label: "Cormorant SC", kind: "royal", cw: 0.62 },
  { id: "forum", label: "Forum", kind: "royal", cw: 0.55 },
  { id: "italiana", label: "Italiana", kind: "royal", cw: 0.56 },
  { id: "gilda", label: "Gilda Display", kind: "serif", cw: 0.58 },
  { id: "prata", label: "Prata", kind: "serif", cw: 0.6 },
  { id: "yeseva", label: "Yeseva One", kind: "serif", cw: 0.6 },
  { id: "abril", label: "Abril Fatface", kind: "serif", cw: 0.62 },
  { id: "bodoni", label: "Bodoni Moda", kind: "serif", cw: 0.56 },
  { id: "dmserif", label: "DM Serif Display", kind: "serif", cw: 0.55 },
  { id: "baskerville", label: "Libre Baskerville", kind: "serif", cw: 0.62 },
  { id: "rozha", label: "Rozha One", kind: "serif", cw: 0.6 },
  // modern
  { id: "montserrat", label: "Montserrat", kind: "modern", cw: 0.68 },
  { id: "josefin", label: "Josefin Sans", kind: "modern", cw: 0.6 },
  { id: "raleway", label: "Raleway", kind: "modern", cw: 0.62 },
  { id: "tenor", label: "Tenor Sans", kind: "modern", cw: 0.64 },
  { id: "poiret", label: "Poiret One", kind: "modern", cw: 0.56 },
  { id: "philosopher", label: "Philosopher", kind: "modern", cw: 0.56 },
  { id: "quicksand", label: "Quicksand", kind: "playful", cw: 0.58 },
  { id: "comfortaa", label: "Comfortaa", kind: "playful", cw: 0.66 },
];

export const FONT_IDS = FONT_LIST.map((f) => f.id);
export const fontInfo = (id) => FONT_LIST.find((f) => f.id === id);

export const FONT_KINDS = [
  ["script", "Script", "خوشخط"],
  ["royal", "Royal", "شاہی"],
  ["serif", "Classic serif", "کلاسیکی"],
  ["modern", "Modern", "جدید"],
  ["playful", "Playful", "خوش مزاج"],
];

/** Finishes for the names: flat ink, metallic foil, or pressed into the paper. */
export const LETTER_FX = [
  ["plain", "Ink", "سیاہی"],
  ["foil", "Gold foil", "سنہری فوائل"],
  ["emboss", "Embossed", "ابھرا ہوا"],
];
