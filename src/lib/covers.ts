import type { Palette } from "./types";

/**
 * Invitation covers: what guests see before the card, and how it opens.
 * A cover = an opening animation (kind) + colours + a pattern (motif).
 * The catalogue is generated from curated combinations, so ids stay stable.
 */

export const COVER_KINDS = ["envelope", "doors", "curtains", "gatefold", "book", "scroll", "seal", "shutters", "giftbox", "petals", "portal", "veil", "blinds", "mosaic", "flip", "iris", "accordion"] as const;
export type CoverKind = (typeof COVER_KINDS)[number];

export const MOTIFS = ["plain", "mandala", "floral", "jaali", "damask", "stars", "paisley", "hearts", "confetti", "snow", "crescent", "leaves", "lotus", "peacock", "lanterns", "geometric", "balloons", "roses"] as const;
export type Motif = (typeof MOTIFS)[number];

/**
 * Living effects: a looping, video-like animation layer that plays on top of a closed cover
 * (sparkles twinkling, petals falling, light rays turning…). Pure CSS, so it is light enough for grids.
 */
export const FX = ["none", "sparkles", "petals", "rays", "fireflies", "snowfall", "glitter", "hearts", "bokeh", "confetti"] as const;
export type Fx = (typeof FX)[number];

export const FX_LABEL: Record<Fx, [string, string]> = {
  none: ["Still", "ساکن"],
  sparkles: ["Twinkling Sparkles", "چمکتے ستارے"],
  petals: ["Falling Petals", "گرتی پنکھڑیاں"],
  rays: ["Golden Rays", "سنہری کرنیں"],
  fireflies: ["Fireflies", "جگنو"],
  snowfall: ["Snowfall", "برف باری"],
  glitter: ["Gold Glitter", "سنہری چمک"],
  hearts: ["Floating Hearts", "اڑتے دل"],
  bokeh: ["Soft Lights", "نرم روشنیاں"],
  confetti: ["Confetti Rain", "کنفیٹی"],
};

export const KIND_LABEL: Record<CoverKind, [string, string]> = {
  envelope: ["Envelope", "لفافہ"],
  doors: ["Palace Doors", "محل کے دروازے"],
  curtains: ["Curtains", "پردے"],
  gatefold: ["Gatefold", "دو طرفہ کارڈ"],
  book: ["Storybook", "کتاب"],
  scroll: ["Royal Scroll", "شاہی طومار"],
  seal: ["Wax Seal", "مہر"],
  shutters: ["Jharokha", "جھروکہ"],
  giftbox: ["Gift Box", "تحفے کا ڈبہ"],
  petals: ["Blooming Petals", "کھلتی پنکھڑیاں"],
  portal: ["Mandala Portal", "منڈلا دروازہ"],
  veil: ["Silk Veil", "ریشمی گھونگھٹ"],
  blinds: ["Venetian Blinds", "جھلملی"],
  mosaic: ["Mosaic Tiles", "موزیک ٹائلیں"],
  flip: ["Card Flip", "پلٹتا کارڈ"],
  iris: ["Golden Iris", "سنہری دائرہ"],
  accordion: ["Accordion Fold", "تہہ دار کارڈ"],
};

/** How long the opening animation runs before the full invitation appears (ms). */
export const OPEN_MS: Record<CoverKind, number> = {
  envelope: 1900,
  doors: 2000,
  curtains: 2100,
  gatefold: 2000,
  book: 1900,
  scroll: 2300,
  seal: 2100,
  shutters: 2000,
  giftbox: 2200,
  petals: 2000,
  portal: 1900,
  veil: 2100,
  blinds: 2000,
  mosaic: 2200,
  flip: 1900,
  iris: 2000,
  accordion: 2100,
};

export const MOTIF_LABEL: Record<Motif, string> = {
  plain: "Classic",
  mandala: "Mandala",
  floral: "Floral",
  jaali: "Jaali",
  damask: "Damask",
  stars: "Starry",
  paisley: "Paisley",
  hearts: "Hearts",
  confetti: "Confetti",
  snow: "Snowy",
  crescent: "Crescent",
  leaves: "Vine",
  lotus: "Lotus",
  peacock: "Peacock",
  lanterns: "Lantern",
  geometric: "Arabesque",
  balloons: "Balloon",
  roses: "Rose",
};

export const COVER_PALETTES: Record<string, Palette & { label: string }> = {
  royalGold: { label: "Royal Gold", bg: "#1a0f0a", bg2: "#3b2314", primary: "#d4af37", accent: "#f5e6b8", text: "#f8eedb" },
  emerald: { label: "Emerald", bg: "#062a22", bg2: "#0d4a3a", primary: "#d4af37", accent: "#f3e2a9", text: "#f1f5ef" },
  maroon: { label: "Maroon", bg: "#3d0a14", bg2: "#6b1424", primary: "#e6c068", accent: "#ffd9a0", text: "#fff3e3" },
  ruby: { label: "Ruby", bg: "#2b040b", bg2: "#5c0a1a", primary: "#f5c26b", accent: "#ff6f91", text: "#fff0f3" },
  plum: { label: "Plum", bg: "#2a0f2e", bg2: "#4b1d52", primary: "#f0c674", accent: "#e8a3c9", text: "#fbeffc" },
  navy: { label: "Navy", bg: "#0f1b33", bg2: "#1f335c", primary: "#e0b354", accent: "#9fb4d9", text: "#f3f6fb" },
  midnight: { label: "Midnight", bg: "#070b1d", bg2: "#151d3b", primary: "#e6c36a", accent: "#7f9cf5", text: "#f1f3ff" },
  onyx: { label: "Onyx", bg: "#0a0a0a", bg2: "#1c1a17", primary: "#d4af37", accent: "#8a6d1f", text: "#f5efe0" },
  teal: { label: "Teal Foil", bg: "#0b3433", bg2: "#14524f", primary: "#e8c77a", accent: "#f4a99a", text: "#f4efe6" },
  wine: { label: "Wine", bg: "#24060d", bg2: "#4a0f1f", primary: "#e2b862", accent: "#f2a7b5", text: "#fff1ec" },
  henna: { label: "Henna", bg: "#2b1a0c", bg2: "#4d2d12", primary: "#e9a23b", accent: "#9ccc65", text: "#fff3dd" },
  marigold: { label: "Marigold", bg: "#3a1205", bg2: "#6b2410", primary: "#ffb703", accent: "#fb8500", text: "#fff4dc" },
  ivory: { label: "Ivory", bg: "#fffdf8", bg2: "#f3ede2", primary: "#9a7b4f", accent: "#d8c39b", text: "#3d3123" },
  blush: { label: "Blush", bg: "#fff6f3", bg2: "#f6d5cc", primary: "#b76e79", accent: "#e8b4a0", text: "#4a2a2e" },
  pearl: { label: "Pearl", bg: "#fffaf7", bg2: "#f8e1e7", primary: "#a35d6a", accent: "#c9a227", text: "#3d2228" },
  sage: { label: "Sage", bg: "#f4f7f0", bg2: "#dfe8d5", primary: "#5f7d4e", accent: "#a3b18a", text: "#2f3e28" },
  powder: { label: "Powder Blue", bg: "#f6f9ff", bg2: "#dfeafb", primary: "#1e3a6e", accent: "#8fb3e8", text: "#1b2b45" },
  lilac: { label: "Lilac", bg: "#fbf8ff", bg2: "#ece3fa", primary: "#5b3f8c", accent: "#b9a3e3", text: "#2d2142" },
  mehndi: { label: "Mehndi", bg: "#fff8dc", bg2: "#ffe680", primary: "#2e7d32", accent: "#f9a825", text: "#3e2a00" },
  candy: { label: "Candy", bg: "#fff0f6", bg2: "#ffe3a3", primary: "#ff4d8d", accent: "#36cfc9", text: "#3a2140" },
  sky: { label: "Sky", bg: "#eef7ff", bg2: "#cfe8ff", primary: "#3a7bd5", accent: "#ffc8dd", text: "#1d3557" },
  festive: { label: "Festive", bg: "#1b0b2e", bg2: "#3c1361", primary: "#ffcf56", accent: "#ff6b9d", text: "#fff4fb" },
  christmas: { label: "Christmas", bg: "#3a0a0c", bg2: "#6b1016", primary: "#e8c46b", accent: "#8fd18e", text: "#fff4ec" },
  frost: { label: "Frost", bg: "#f4f8fc", bg2: "#d9e6f2", primary: "#2b4c7e", accent: "#9fb8d6", text: "#1c2a3d" },
  pakGreen: { label: "Sabz", bg: "#01411c", bg2: "#0b5a2e", primary: "#ffffff", accent: "#9be7b0", text: "#f2fff6" },
  copper: { label: "Copper", bg: "#1c2126", bg2: "#2e363e", primary: "#d08c60", accent: "#9db4c0", text: "#eef2f4" },
  roseGold: { label: "Rose Gold", bg: "#2a1418", bg2: "#4d2830", primary: "#e8b4a0", accent: "#f7d6c9", text: "#fff1ed" },
  champagne: { label: "Champagne", bg: "#fbf6ec", bg2: "#efe1c6", primary: "#a8803d", accent: "#e2c98f", text: "#3b2e1a" },
  peacock: { label: "Peacock", bg: "#04232e", bg2: "#0a4656", primary: "#3fd0c9", accent: "#e8c35a", text: "#eafcfb" },
  sunset: { label: "Sunset", bg: "#3b0d2e", bg2: "#8a2c3c", primary: "#ffb26b", accent: "#ff7a7a", text: "#fff2e8" },
  mint: { label: "Mint", bg: "#f2fbf7", bg2: "#cfeee0", primary: "#2a7a5b", accent: "#f2b5c4", text: "#173d2e" },
  lavenderNight: { label: "Lavender Night", bg: "#160f2b", bg2: "#2f2357", primary: "#c9b3ff", accent: "#f3c4e9", text: "#f5f0ff" },
};

export interface Cover {
  id: string;
  name: string;
  kind: CoverKind;
  /** Palette key, or "card" = use the invitation card's own colours. */
  palette: string;
  motif: Motif;
  /** Looping animation layer shown while the cover is closed. */
  fx: Fx;
}

/** Curated colour + pattern pairs; each kind takes 17 of them (offset per kind), plus a "matches your card" cover. */
const POOL: [string, Motif][] = [
  ["royalGold", "mandala"], ["emerald", "jaali"], ["maroon", "paisley"], ["ivory", "floral"], ["blush", "floral"],
  ["navy", "stars"], ["plum", "damask"], ["teal", "leaves"], ["ruby", "mandala"], ["pearl", "hearts"],
  ["midnight", "crescent"], ["onyx", "damask"], ["sage", "leaves"], ["powder", "floral"], ["lilac", "paisley"],
  ["henna", "paisley"], ["marigold", "mandala"], ["mehndi", "floral"], ["wine", "jaali"], ["candy", "confetti"],
  ["sky", "stars"], ["festive", "confetti"], ["christmas", "snow"], ["frost", "snow"], ["pakGreen", "crescent"],
  ["copper", "plain"], ["emerald", "crescent"], ["ivory", "jaali"], ["royalGold", "plain"], ["navy", "damask"],
  ["blush", "hearts"], ["teal", "floral"], ["maroon", "mandala"], ["midnight", "stars"], ["sage", "floral"],
  ["onyx", "stars"], ["plum", "mandala"], ["powder", "leaves"], ["lilac", "hearts"], ["wine", "floral"],
  ["henna", "mandala"], ["candy", "hearts"], ["sky", "confetti"], ["ruby", "damask"], ["pearl", "floral"],
];

const SIGNATURE: Record<CoverKind, Motif> = {
  envelope: "plain", doors: "jaali", curtains: "damask", gatefold: "floral", book: "leaves", scroll: "paisley",
  seal: "plain", shutters: "jaali", giftbox: "confetti", petals: "floral", portal: "mandala", veil: "stars",
  blinds: "damask", mosaic: "geometric", flip: "roses", iris: "lotus", accordion: "peacock",
};

/** Newer colour + pattern pairs (kept separate so the ids generated from POOL never change). */
const POOL2: [string, Motif][] = [
  ["roseGold", "roses"], ["champagne", "lotus"], ["peacock", "peacock"], ["sunset", "lanterns"], ["mint", "balloons"],
  ["lavenderNight", "geometric"], ["royalGold", "lotus"], ["emerald", "peacock"], ["maroon", "roses"], ["midnight", "lanterns"],
  ["ivory", "geometric"], ["blush", "roses"], ["navy", "peacock"], ["festive", "balloons"], ["teal", "lotus"],
  ["onyx", "geometric"], ["pearl", "lotus"], ["candy", "balloons"], ["plum", "lanterns"], ["sky", "balloons"],
  ["wine", "roses"], ["pakGreen", "lanterns"], ["henna", "lotus"], ["copper", "geometric"], ["lilac", "roses"],
  ["sage", "lotus"], ["ruby", "peacock"], ["marigold", "lanterns"], ["powder", "geometric"], ["frost", "geometric"],
  ["roseGold", "hearts"], ["champagne", "damask"], ["peacock", "paisley"], ["sunset", "mandala"], ["mint", "floral"],
  ["lavenderNight", "stars"], ["roseGold", "floral"], ["champagne", "jaali"], ["peacock", "mandala"], ["sunset", "confetti"],
];

/** The living effect each pattern gets by default. */
const MOTIF_FX: Record<Motif, Fx> = {
  plain: "sparkles", mandala: "rays", floral: "petals", jaali: "glitter", damask: "sparkles", stars: "fireflies",
  paisley: "glitter", hearts: "hearts", confetti: "confetti", snow: "snowfall", crescent: "fireflies", leaves: "petals",
  lotus: "petals", peacock: "bokeh", lanterns: "fireflies", geometric: "rays", balloons: "confetti", roses: "petals",
};

/** Covers per opening animation. */
const PER_KIND = 30;

const nameOf = (kind: CoverKind, palette: string, motif: Motif) =>
  `${COVER_PALETTES[palette].label} ${motif === "plain" || MOTIF_LABEL[motif] === COVER_PALETTES[palette].label ? "" : MOTIF_LABEL[motif] + " "}${KIND_LABEL[kind][0]}`.replace(/\s+/g, " ");

export const COVERS: Cover[] = COVER_KINDS.flatMap((kind, k) => {
  const list: Omit<Cover, "fx">[] = [{ id: `${kind}-card`, name: `Classic ${KIND_LABEL[kind][0]}`, kind, palette: "card", motif: SIGNATURE[kind] }];
  for (let i = 0; i < 17; i++) {
    const [palette, motif] = POOL[(k * 7 + i * 2 + (i >= 22 ? 1 : 0)) % POOL.length];
    if (list.some((c) => c.palette === palette && c.motif === motif)) continue;
    list.push({
      id: `${kind}-${palette}-${motif}`,
      name: `${COVER_PALETTES[palette].label} ${motif === "plain" ? "" : MOTIF_LABEL[motif] + " "}${KIND_LABEL[kind][0]}`.replace(/\s+/g, " "),
      kind,
      palette,
      motif,
    });
  }
  // Top up to 18 per kind if a combination repeated.
  for (let j = 0; list.length < 18 && j < POOL.length; j++) {
    const [palette, motif] = POOL[(k * 5 + j) % POOL.length];
    if (list.some((c) => c.palette === palette && c.motif === motif)) continue;
    list.push({ id: `${kind}-${palette}-${motif}`, name: nameOf(kind, palette, motif), kind, palette, motif });
  }
  // Then the newer palettes and patterns, up to PER_KIND per kind.
  for (let j = 0; list.length < PER_KIND && j < POOL2.length; j++) {
    const [palette, motif] = POOL2[(k * 3 + j) % POOL2.length];
    if (list.some((c) => c.palette === palette && c.motif === motif)) continue;
    list.push({ id: `${kind}-${palette}-${motif}`, name: nameOf(kind, palette, motif), kind, palette, motif });
  }
  return list.map((c) => ({ ...c, fx: MOTIF_FX[c.motif] }));
});

const BY_ID = new Map(COVERS.map((c) => [c.id, c]));

/** The default cover: the classic envelope in the card's colours (what invitations always had). */
export const DEFAULT_COVER = "envelope-card";

export function getCover(id: string | undefined): Cover {
  return BY_ID.get(id || "") ?? BY_ID.get(DEFAULT_COVER)!;
}

export const isCoverId = (id: unknown): id is string => typeof id === "string" && BY_ID.has(id);

export function coverPalette(c: Cover, cardPalette: Palette): Palette {
  return c.palette === "card" ? cardPalette : COVER_PALETTES[c.palette] ?? cardPalette;
}
