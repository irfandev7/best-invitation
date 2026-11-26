import { FONT_IDS, FONT_LIST, LETTER_FX } from "./fonts";
import { PALETTES } from "./palettes";

/**
 * "Design your own card": the customer's own choices saved inside the invitation as `data.design`.
 * The card renderer applies them on top of the base template, so no new database table is needed.
 * Most choice lists are built from combinations (shape × frame, font × finish, motif × arrangement…)
 * so every option stays distinct while the code stays small.
 */

const r2 = (n) => Math.round(n * 100) / 100;

/* ================================================================ layout: shape × frame (× 3D) */

/** Polygon from points in card units (x 0–100, y 0–140) to a CSS clip-path. */
const poly = (pts) => `polygon(${pts.map(([x, y]) => `${r2(x)}% ${r2(y / 1.4)}%`).join(", ")})`;

/** Walks the card's edge, pushing each side inwards by `prof` (0..1 within each bump) × amp. */
function edged(prof, amp, n, samples = 8) {
  const pts = [];
  const side = (x0, y0, x1, y1, nx, ny, bumps) => {
    for (let b = 0; b < bumps; b++)
      for (let s = 0; s < samples; s++) {
        const f = s / samples;
        const t = (b + f) / bumps;
        const d = amp * prof(f, b);
        pts.push([x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d]);
      }
  };
  const m = Math.round(n * 1.4);
  side(0, 0, 100, 0, 0, 1, n);
  side(100, 0, 100, 140, -1, 0, m);
  side(100, 140, 0, 140, 0, -1, n);
  side(0, 140, 0, 0, 1, 0, m);
  return poly(pts);
}

/** Cubic bezier points. */
function bez(p0, p1, p2, p3, n = 16) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
  });
}
/** A top made of a curve from the left shoulder to the middle, mirrored. */
function topCurve(h, c1, c2) {
  const left = bez([0, h], c1, c2, [50, 0]);
  const right = left.slice(0, -1).reverse().map(([x, y]) => [100 - x, y]);
  return poly([[0, 140], ...left, ...right, [100, 140]]);
}
function seeded(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
const rnd = seeded(91);
const deckleOffsets = Array.from({ length: 600 }, () => rnd());

/** Card outlines. `pad` is extra text space [top, right, bottom, left] in % of the card width. */
export const SHAPES = [
  { id: "rect", label: ["Classic", "کلاسک"] },
  { id: "rounded", label: ["Soft corners", "نرم کونے"], radius: "7% / 5%" },
  { id: "arch", label: ["Arch", "محراب"], radius: "50% 50% 3% 3% / 26% 26% 2% 2%", pad: [7, 0, 0, 0] },
  { id: "dome", label: ["Dome", "گنبد"], clip: poly([[0, 140], ...Array.from({ length: 33 }, (_, i) => { const a = Math.PI - (i / 32) * Math.PI; return [50 + 50 * Math.cos(a), 50 - 50 * Math.sin(a)]; }), [100, 140]]), pad: [14, 0, 0, 0] },
  { id: "mughal", label: ["Mughal ogee", "مغلیہ محراب"], clip: topCurve(40, [0, 8], [50, 30]), pad: [13, 0, 0, 0] },
  { id: "gothic", label: ["Pointed arch", "نوکیلی محراب"], clip: topCurve(36, [0, 14], [26, 5]), pad: [11, 0, 0, 0] },
  { id: "lantern", label: ["Lantern", "فانوس"], radius: "50% 50% 50% 50% / 24% 24% 24% 24%", pad: [7, 0, 7, 0] },
  { id: "capsule", label: ["Capsule", "کیپسول"], radius: "50% / 35.7%", pad: [12, 2, 12, 2] },
  { id: "medallion", label: ["Medallion", "تمغہ"], radius: "50%", pad: [12, 8, 12, 8] },
  { id: "leaf", label: ["Leaf", "پتا"], radius: "32% 0 32% 0 / 23% 0 23% 0", pad: [4, 3, 4, 3] },
  { id: "scallop", label: ["Scalloped", "لہریں دار گول"], clip: edged((f) => 1 - Math.sin(Math.PI * f), 2.2, 9), pad: [3, 3, 3, 3] },
  { id: "stamp", label: ["Postage stamp", "ڈاک ٹکٹ"], clip: edged((f) => Math.sqrt(Math.max(0, 1 - ((f - 0.5) / 0.3) ** 2)), 1.6, 18, 10), pad: [3, 3, 3, 3] },
  { id: "wave", label: ["Wavy edge", "لہر دار کنارہ"], clip: edged((f) => (1 - Math.cos(2 * Math.PI * f)) / 2, 2, 7, 10), pad: [3, 3, 3, 3] },
  { id: "zigzag", label: ["Pinked edge", "دندانے دار"], clip: edged((f) => Math.abs(1 - 2 * f), 1.8, 22, 2), pad: [3, 3, 3, 3] },
  { id: "deckle", label: ["Torn deckle", "ہاتھ کا پھٹا کنارہ"], clip: edged((f, b) => deckleOffsets[(b * 7 + Math.round(f * 6)) % 600], 1.6, 40, 2), pad: [2, 2, 2, 2] },
  { id: "ticket", label: ["Ticket", "ٹکٹ"], clip: poly(corners()), pad: [2, 2, 2, 2] },
  { id: "octagon", label: ["Cut corners", "کٹے کونے"], clip: poly([[11, 0], [89, 0], [100, 11], [100, 129], [89, 140], [11, 140], [0, 129], [0, 11]]), pad: [3, 3, 3, 3] },
  { id: "gem", label: ["Gem", "نگینہ"], clip: poly([[50, 0], [100, 16], [100, 124], [50, 140], [0, 124], [0, 16]]), pad: [9, 2, 9, 2] },
  { id: "pennant", label: ["Pennant", "جھنڈی"], clip: poly([[0, 0], [100, 0], [100, 118], [50, 140], [0, 118]]), pad: [0, 0, 12, 0] },
];

/** Ticket outline: each corner bitten by a quarter circle. */
function corners() {
  const r = 9;
  const q = (cx, cy, a0, a1) => Array.from({ length: 9 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 8; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const P = Math.PI;
  return [...q(100, 0, P, P / 2), ...q(100, 140, -P / 2, -P), ...q(0, 140, 0, -P / 2), ...q(0, 0, P / 2, 0)];
}

/** Borders following the outline (insets in % of the card width). */
export const FRAMES = [
  { id: "none", label: ["No frame", "بغیر فریم"], layers: [] },
  { id: "gilded", label: ["Gilded edge", "سنہرا کنارہ"], layers: [["primary", 0], ["bg", 1]], pad: 1 },
  { id: "line", label: ["Fine line", "باریک لکیر"], layers: [["primary", 2.6], ["bg", 3]], pad: 2 },
  { id: "double", label: ["Double line", "دہری لکیر"], layers: [["primary", 2.2], ["bg", 2.6], ["primary", 3.6], ["bg", 4]], pad: 3 },
  { id: "mat", label: ["Border mat", "حاشیہ"], layers: [["mat", 0], ["bg", 4.2]], pad: 3 },
  { id: "matline", label: ["Mat & gold", "حاشیہ اور سنہرا"], layers: [["mat", 0], ["primary", 4.2], ["bg", 4.7]], pad: 4 },
];

/** Every layout tile: shape × frame. 3D Luxe is a switch on top of any of them. */
export const LAYOUTS = SHAPES.flatMap((s) => FRAMES.map((f) => ({ id: `${s.id}.${f.id}`, shape: s.id, frame: f.id, label: s.label, sub: f.label })));

const LEGACY_LAYOUT = { classic: ["rect", "none", false], arch: ["arch", "none", false], rounded: ["rounded", "none", false], framed: ["rect", "mat", false], luxe3d: ["rect", "none", true] };

/** Shape, frame and 3D flag of a design (also reads designs saved before shapes had frames). */
export function shapeOf(design) {
  const legacy = LEGACY_LAYOUT[design?.layout];
  const shape = SHAPES.find((s) => s.id === (legacy ? legacy[0] : design?.layout)) ?? SHAPES[0];
  const frame = FRAMES.find((f) => f.id === (legacy ? legacy[1] : design?.frame)) ?? FRAMES[0];
  return { shape, frame, luxe: legacy ? legacy[2] || design?.luxe === true : design?.luxe === true };
}

/* ================================================================ colours */

const titleCase = (k) => k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

function hsl(h, s, l) {
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return "#" + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("");
}
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};

const HUES = [["Ruby", "یاقوتی", 352], ["Coral", "مرجانی", 12], ["Amber", "کہربائی", 34], ["Olive", "زیتونی", 62], ["Leaf", "پتوں جیسا", 105], ["Jade", "یشب", 150], ["Teal", "فیروزی", 178], ["Sky", "آسمانی", 202], ["Indigo", "نیلا", 228], ["Violet", "بنفشی", 262], ["Orchid", "آرکڈ", 290], ["Rose", "گلابی", 325]];

const GENERATED = Object.fromEntries(
  HUES.flatMap(([en, , h]) => [
    [`deep${en}`, { bg: hsl(h, 50, 9), bg2: hsl(h, 48, 19), primary: hsl(43, 72, 62), accent: hsl(h, 60, 74), text: hsl(h, 30, 94) }],
    [`soft${en}`, { bg: hsl(h, 60, 97), bg2: hsl(h, 55, 88), primary: hsl(h, 48, 33), accent: hsl((h + 40) % 360, 55, 62), text: hsl(h, 40, 17) }],
    [`silver${en}`, { bg: hsl(h, 35, 12), bg2: hsl(h, 32, 24), primary: hsl(h, 12, 84), accent: hsl(h, 55, 68), text: hsl(h, 15, 95) }],
  ]),
);
const GEN_LABEL = Object.fromEntries(
  HUES.flatMap(([en, ur]) => [
    [`deep${en}`, [`Deep ${en} & gold`, `گہرا ${ur} اور سنہرا`]],
    [`soft${en}`, [`Soft ${en}`, `ہلکا ${ur}`]],
    [`silver${en}`, [`${en} & silver`, `${ur} اور چاندی`]],
  ]),
);

export const ALL_PALETTES = { ...PALETTES, ...GENERATED };

export const PALETTE_GROUPS = [
  ["all", "All", "سب"],
  ["dark", "Dark & rich", "گہرے"],
  ["light", "Light & soft", "ہلکے"],
  ["bright", "Bright & fun", "شوخ"],
];

/** [key, english name, urdu name, group] for every palette (all are included). */
export const PALETTE_CHOICES = Object.entries(ALL_PALETTES).map(([k, p]) => {
  const [en, ur] = GEN_LABEL[k] ?? [titleCase(k), titleCase(k)];
  const sat = (() => {
    const n = parseInt(p.primary.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255];
    return (Math.max(...c) - Math.min(...c)) / 255;
  })();
  const group = lum(p.bg) < 0.4 ? "dark" : sat > 0.55 && lum(p.bg2) > 0.6 ? "bright" : "light";
  return [k, en, ur, group];
});

/** Colour roles a customer can mix themselves. */
export const COLOR_ROLES = [
  ["bg", "Background", "پس منظر"],
  ["bg2", "Glow", "روشنی"],
  ["primary", "Names & gold", "نام اور سنہرا"],
  ["accent", "Accent", "دوسرا رنگ"],
  ["text", "Text", "عبارت"],
];

/* ================================================================ ornaments */

/** Motifs drawn by the pattern generator (see DesignOrnaments). */
export const MOTIFS = [
  ["lotus", "Lotus", "کنول"],
  ["paisley", "Paisley", "کیری"],
  ["star", "Islamic star", "اسلامی ستارہ"],
  ["crescent", "Crescent", "ہلال"],
  ["diamond", "Diamond", "ہیرا"],
  ["sprig", "Leaf sprig", "ٹہنی"],
  ["heart", "Hearts", "دل"],
  ["rosette", "Rosette", "گلاب نما"],
  ["kite", "Kites", "پتنگ"],
  ["lantern", "Lanterns", "قندیل"],
  ["bell", "Bells", "گھنٹیاں"],
  ["feather", "Peacock feather", "مور پنکھ"],
  ["butterfly", "Butterflies", "تتلیاں"],
  ["tulip", "Tulips", "ٹیولپ"],
  ["marigold", "Marigold", "گیندا"],
];

/** How the generator places the motifs, with the text space each leaves. */
export const ARRANGEMENTS = [
  ["corners", "Corner sprays", "کونوں میں", [19, 15, 19, 15]],
  ["bands", "Top & bottom bands", "اوپر نیچے پٹیاں", [19, 13, 19, 13]],
  ["frame", "Full border", "مکمل حاشیہ", [17, 16, 17, 16]],
  ["archway", "Archway", "محراب نما", [27, 15, 16, 15]],
  ["garland", "Hanging garland", "لٹکتی لڑیاں", [28, 14, 15, 14]],
  ["scatter", "Scattered", "بکھرے ہوئے", [17, 15, 17, 15]],
  ["crown", "Crown & base", "تاج اور بنیاد", [25, 14, 23, 14]],
];

/** Built-in decoration styles from the template catalogue. */
const CATALOGUE = [
  ["royal", "Royal", "شاہی"], ["floral", "Florals", "پھول"], ["arch", "Mughal arches", "مغلیہ محراب"], ["minimal", "Minimal", "سادہ"],
  ["celestial", "Celestial", "آسمانی"], ["playful", "Playful", "خوش مزاج"], ["modern", "Modern band", "جدید"], ["botanical", "Botanical", "نباتاتی"],
  ["deco", "Art deco", "آرٹ ڈیکو"], ["mandala", "Mandala", "منڈلا"], ["watercolor", "Watercolour", "آبی رنگ"], ["garland", "Genda garland", "گیندے کی لڑی"],
  ["jaali", "Jaali", "جالی"], ["bunting", "Bunting", "جھنڈیاں"], ["winter", "Winter", "سردی"], ["fireworks", "Fireworks", "آتش بازی"],
  ["hydrangea", "Hydrangea", "ہائیڈرینجیا"], ["palace", "Palace", "محل"], ["goldrose", "Gold rose", "سنہرا گلاب"], ["pressed", "Pressed foil", "دبا ہوا فوائل"],
];

export const ORNAMENT_GROUPS = [
  ["all", "All", "سب"],
  ["heritage", "Pakistani heritage", "پاکستانی ورثہ"],
  ["classic", "Classic artwork", "کلاسک آرٹ"],
  ...ARRANGEMENTS.map(([id, en, ur]) => [id, en, ur]),
];

export const ORNAMENTS = [
  { id: "arches", style: "arch", group: "classic", label: ["Mughal arches", "مغلیہ محراب"] },
  { id: "florals", style: "floral", group: "classic", label: ["Florals", "پھول"] },
  { id: "truckart", style: "royal", own: true, group: "heritage", pad: [24, 16, 24, 16], label: ["Truck art", "ٹرک آرٹ"] },
  { id: "ajrak", style: "royal", own: true, group: "heritage", pad: [27, 15, 27, 15], label: ["Ajrak", "اجرک"] },
  { id: "phulkari", style: "royal", own: true, group: "heritage", pad: [22, 17, 22, 17], label: ["Phulkari", "پھلکاری"] },
  { id: "paper3d", style: "royal", own: true, group: "heritage", pad: [27, 14, 30, 14], label: ["3D paper art", "تھری ڈی کاغذی آرٹ"] },
  ...CATALOGUE.filter(([s]) => s !== "arch" && s !== "floral").map(([s, en, ur]) => ({ id: `s-${s}`, style: s, group: "classic", label: [en, ur] })),
  ...ARRANGEMENTS.flatMap(([a, aen, aur, pad]) =>
    MOTIFS.map(([m, men, mur]) => ({ id: `g-${m}-${a}`, style: "royal", own: true, gen: [m, a], group: a, pad, label: [`${men} · ${aen}`, `${mur} · ${aur}`] })),
  ),
];

/* ================================================================ paper */

export const PAPER_FAMILIES = [
  ["smooth", "Smooth matte", "ہموار"], ["linen", "Linen", "لینن"], ["canvas", "Canvas", "کینوس"], ["handmade", "Handmade", "ہاتھ کا بنا"],
  ["cotton", "Cotton rag", "سوتی"], ["silk", "Silk sheen", "ریشمی چمک"], ["satin", "Satin", "ساٹن"], ["shimmer", "Gold shimmer", "سنہری چمک"],
  ["glitter", "Glitter", "چمکی"], ["marble", "Marble", "سنگ مرمر"], ["parchment", "Parchment", "پرانا کاغذ"], ["kraft", "Kraft", "بھورا کاغذ"],
  ["watercolor", "Watercolour wash", "آبی رنگ"], ["velvet", "Velvet", "مخمل"], ["dots", "Polka dots", "نقطے"], ["pinstripe", "Pinstripe", "باریک دھاریاں"],
  ["stripes", "Wide stripes", "چوڑی دھاریاں"], ["chevron", "Chevron", "شیورون"], ["herringbone", "Herringbone", "ہیرنگ بون"], ["grid", "Grid", "خانے"],
  ["lattice", "Lattice", "جالی دار"], ["terrazzo", "Terrazzo", "ٹیرازو"], ["foil", "Foil flakes", "فوائل کے ٹکڑے"], ["crumpled", "Crushed paper", "مڑا تڑا کاغذ"],
  ["rays", "Sunburst", "سورج کی کرنیں"], ["washi", "Washi fibres", "واشی ریشے"],
];
const PAPER_VARIANTS = [["", "", ""], ["deep", "Deep", "گہرا"], ["gold", "Gold-tinted", "سنہری رنگت"], ["deepgold", "Deep gold", "گہرا سنہرا"]];

export const PAPERS = PAPER_FAMILIES.flatMap(([f, en, ur]) =>
  (f === "smooth" ? [PAPER_VARIANTS[0]] : PAPER_VARIANTS).map(([v, ven, vur]) => ({ id: v ? `${f}:${v}` : f, family: f, label: [ven ? `${en} · ${ven}` : en, vur ? `${ur} · ${vur}` : ur] })),
);

/* ================================================================ lettering */

export const LETTERINGS = FONT_LIST.flatMap((f) => LETTER_FX.map(([fx, en, ur]) => ({ id: `${f.id}.${fx}`, font: f.id, fx, kind: f.kind, label: [f.label, `${f.label}`], sub: [en, ur] })));

/* ================================================================ date reveal */

export const REVEAL_MODES = [
  ["scratch", "Scratch", "کھرچیں", "Guests scratch the panel away", "مہمان پرت کھرچتے ہیں"],
  ["tap", "Tap to flip", "ٹیپ کر کے پلٹیں", "A door swings open with one tap", "ایک ٹیپ سے دروازہ کھلتا ہے"],
  ["doors", "Double doors", "دو پٹ دروازے", "Two doors part in the middle", "دو دروازے بیچ سے کھلتے ہیں"],
  ["slide", "Slide to open", "سرکا کر کھولیں", "Guests drag the panel aside", "مہمان پردہ سرکاتے ہیں"],
  ["hold", "Press & hold", "دبا کر رکھیں", "A ring fills, then the date appears", "دائرہ بھرتا ہے، پھر تاریخ آتی ہے"],
  ["shatter", "Tap to shatter", "ٹیپ کر کے بکھیریں", "The panel breaks into falling tiles", "پرت ٹکڑوں میں بکھر جاتی ہے"],
];

/** Panel finishes: gradient stops plus an optional sprinkle. */
export const REVEAL_SKINS = [
  ["theme", "Card colours", "کارڈ کے رنگ", null],
  ["gold", "Gold foil", "سنہرا فوائل", ["#b8860b", "#fff3c4", "#d4af37", "#8a6d1f"]],
  ["silver", "Silver", "چاندی", ["#8e9196", "#ffffff", "#c0c4c9", "#6b6e73"]],
  ["rosegold", "Rose gold", "روز گولڈ", ["#b76e79", "#ffe1d6", "#e8b4a0", "#8c4a52"]],
  ["copper", "Copper", "تانبا", ["#8b4513", "#ffd2a6", "#c8733a", "#5c2c0c"]],
  ["bronze", "Bronze", "کانسی", ["#6e4b1f", "#f0d39b", "#a87b3c", "#4a3214"]],
  ["holo", "Holographic", "ہولوگرافک", ["#ff9ad5", "#a0f0ff", "#fff6a8", "#b3a0ff"]],
  ["emerald", "Emerald", "زمرد", ["#0b5d3b", "#a6f0c6", "#1f8a5b", "#063d26"]],
  ["ruby", "Ruby", "یاقوت", ["#8a0f2a", "#ffb3c1", "#c2183c", "#5a0619"]],
  ["sapphire", "Sapphire", "نیلم", ["#123a8a", "#b3cdff", "#2456c2", "#0a2259"]],
  ["amethyst", "Amethyst", "جمشت", ["#5b2a86", "#e0c3ff", "#7e44b8", "#3a1758"]],
  ["pearl", "Pearl", "موتی", ["#e9e4dc", "#ffffff", "#f6efe6", "#cfc6ba"]],
  ["onyx", "Onyx", "سنگ سیاہ", ["#111111", "#5a5a5a", "#262626", "#000000"]],
  ["glitter", "Gold glitter", "سنہری چمکی", ["#c9a227", "#fff1b8", "#e0b84a", "#a07c12"], "glitter"],
  ["confetti", "Confetti", "کنفیٹی", ["#fff0f6", "#ffe3a3", "#e0f7ff", "#ffd6e7"], "confetti"],
  ["hearts", "Hearts", "دل", ["#ff8fab", "#ffe0e9", "#ff4d8d", "#c9184a"], "hearts"],
  ["stars", "Starry night", "تاروں بھری رات", ["#0b1026", "#3b4a9e", "#1c2452", "#05081a"], "stars"],
];

export const DATE_REVEALS = [
  ...REVEAL_MODES.flatMap(([m, en, ur, sen, sur]) =>
    REVEAL_SKINS.map(([s, ken, kur]) => ({ id: `${m}.${s}`, mode: m, skin: s, label: [`${en} · ${ken}`, `${ur} · ${kur}`], sub: [sen, sur] })),
  ),
  { id: "plain", mode: "plain", skin: "theme", label: ["Show it straight away", "فوراً دکھائیں"], sub: ["No surprise, the date animates in", "بغیر سرپرائز کے"] },
];
/** Old saved values ("scratch", "tap") keep working. */
export const revealOf = (id) => DATE_REVEALS.find((r) => r.id === id) ?? DATE_REVEALS.find((r) => r.id === `${id}.theme`) ?? DATE_REVEALS.find((r) => r.id === "plain");

/* ================================================================ functions & card parts */

/** Parts of the card the customer can switch off. Names are always shown. */
export const SHOW_PARTS = [
  ["quote", "Top line (Bismillah / quote)", "اوپر کی سطر (بسم اللہ)"],
  ["hostLine", "Family line", "خاندان کی سطر"],
  ["title", "Event title", "تقریب کا عنوان"],
  ["time", "Time", "وقت"],
  ["address", "Venue address", "جگہ کا پتہ"],
  ["functions", "List of functions", "فنکشنز کی فہرست"],
  ["dressCode", "Dress code", "ڈریس کوڈ"],
  ["message", "Message", "پیغام"],
  ["photo", "Photo on the card", "کارڈ پر تصویر"],
];

/** Functions offered on the "Functions and photos" step, grouped. */
export const FUNCTION_GROUPS = [
  ["Shaadi", "شادی", ["Mayun", "Ubtan", "Dholki", "Mehndi", "Rasm-e-Hina", "Haldi", "Sangeet", "Nikah", "Barat", "Sehra Bandi", "Rukhsati", "Walima", "Chauthi", "Mukhlawa", "Bridal Shower", "Groom's Dinner"]],
  ["Before the wedding", "شادی سے پہلے", ["Rishta", "Mangni", "Engagement", "Baat Pakki", "Dua-e-Khair", "Mithai", "Bachelor Party"]],
  ["Religious", "مذہبی", ["Milad", "Quran Khwani", "Dua", "Aqiqah", "Bismillah", "Ameen", "Khatam-e-Quran", "Iftar", "Eid Milan", "Hajj Mubarak"]],
  ["Family & parties", "خاندان اور تقریبات", ["Dinner", "Lunch", "Hi-Tea", "Reception", "Birthday Party", "Anniversary Dinner", "Baby Shower", "Gender Reveal", "Housewarming", "Graduation", "Farewell", "Reunion", "Qawwali Night", "Musical Night", "Bonfire Night", "Pool Party"]],
];
export const FUNCTION_CHOICES = FUNCTION_GROUPS.flatMap((g) => g[2]);

/* ================================================================ the design itself */

export const DEFAULT_DESIGN = {
  layout: "rect",
  frame: "none",
  luxe: false,
  palette: "maroonGold",
  colors: PALETTES.maroonGold,
  ornament: "arches",
  paper: "smooth",
  lettering: "script",
  letterFx: "plain",
  dateReveal: "scratch.gold",
  show: { quote: true, hostLine: true, title: true, time: true, address: true, functions: true, dressCode: true, message: true, photo: false, gallery: true },
};

/** Where the wizard hands its choices to the card editor. */
export const DRAFT_KEY = "bi_design_draft";
/** What the customer typed on the details page after the wizard, kept so they can go back and forth. */
export const DETAILS_KEY = "bi_design_details";

const pick = (list, v, d) => (list.some((x) => x.id === v) ? v : d);
const hex = (v, d) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : d);

/** Sanitises a design sent by the browser (undefined = no custom design). */
export function cleanDesign(v) {
  if (!v || typeof v !== "object") return undefined;
  const d = DEFAULT_DESIGN;
  const c = v.colors && typeof v.colors === "object" ? v.colors : {};
  const s = v.show && typeof v.show === "object" ? v.show : {};
  const palette = typeof v.palette === "string" && (ALL_PALETTES[v.palette] || v.palette === "custom") ? v.palette : d.palette;
  const base = ALL_PALETTES[palette] ?? d.colors;
  const { shape, frame, luxe } = shapeOf(v);
  return {
    layout: shape.id,
    frame: frame.id,
    luxe,
    palette,
    colors: Object.fromEntries(["bg", "bg2", "primary", "accent", "text"].map((k) => [k, hex(c[k], base[k])])),
    ornament: pick(ORNAMENTS, v.ornament, d.ornament),
    paper: pick(PAPERS, v.paper, d.paper),
    lettering: FONT_IDS.includes(v.lettering) ? v.lettering : d.lettering,
    letterFx: LETTER_FX.some(([x]) => x === v.letterFx) ? v.letterFx : d.letterFx,
    dateReveal: revealOf(v.dateReveal).id,
    show: Object.fromEntries(Object.keys(d.show).map((k) => [k, typeof s[k] === "boolean" ? s[k] : d.show[k]])),
  };
}

export const ornamentOf = (id) => ORNAMENTS.find((o) => o.id === id) ?? ORNAMENTS[0];

/** The template the card is drawn with once the customer's design is applied. */
export function applyDesign(template, design) {
  if (!design || typeof design !== "object" || !template) return template;
  const o = ornamentOf(design.ornament);
  return {
    ...template,
    style: o.style,
    headingFont: design.lettering || template.headingFont,
    palette: design.colors || template.palette,
    bgImage: undefined,
    layout: undefined,
    design,
  };
}

/** Card data with the parts the customer switched off removed (they then hide like empty ones). */
export function shownData(data, design) {
  const s = design?.show;
  if (!s) return data;
  return {
    ...data,
    quote: s.quote === false ? "" : data.quote,
    hostLine: s.hostLine === false ? "" : data.hostLine,
    title: s.title === false ? "" : data.title,
    time: s.time === false ? "" : data.time,
    address: s.address === false ? "" : data.address,
    functions: s.functions === false ? [] : data.functions,
    dressCode: s.dressCode === false ? "" : data.dressCode,
    message: s.message === false ? "" : data.message,
    photoUrl: s.photo === false ? "" : data.photoUrl,
  };
}

/**
 * Fills fresh invitation data from a saved wizard draft: the design, cover, music and the
 * chosen functions (main function first, the others a day apart).
 */
export function dataFromDraft(data, draft) {
  const design = cleanDesign(draft?.design);
  if (!design) return data;
  const names = Array.isArray(draft.functions) ? draft.functions.filter((n) => typeof n === "string" && n.trim()).slice(0, 8) : null;
  const next = { ...data, design };
  if (typeof draft.cover === "string") next.cover = draft.cover;
  if (typeof draft.music === "string") next.music = draft.music;
  if (typeof draft.coverSound === "boolean") next.coverSound = draft.coverSound;
  if (names?.length) {
    const day = (offset) => {
      const x = new Date((data.date || new Date().toISOString().slice(0, 10)) + "T00:00:00");
      x.setDate(x.getDate() + offset);
      return x.toISOString().slice(0, 10);
    };
    // Functions the customer already filled in (main one included) keep their date, venue etc.
    const keys = ["date", "time", "venue", "address", "mapUrl", "dressCode"];
    const known = new Map();
    known.set((data.mainFunctionName || data.title || "").trim().toLowerCase(), Object.fromEntries(keys.map((k) => [k, data[k]])));
    for (const fn of data.functions ?? []) known.set(fn.name.trim().toLowerCase(), fn);
    const find = (name) => known.get(name.trim().toLowerCase());
    const base = { time: data.time || "19:30", venue: data.venue, address: data.address, mapUrl: "", dressCode: "" };

    next.mainFunctionName = names[0];
    const main = find(names[0]);
    if (main) for (const k of keys) next[k] = main[k] ?? next[k];
    next.functions = names.slice(1).map((name, i) => {
      const old = find(name);
      return old ? { ...base, ...Object.fromEntries(keys.map((k) => [k, old[k] ?? base[k] ?? ""])), id: `f${i + 1}`, name } : { ...base, id: `f${i + 1}`, name, date: day(i + 1) };
    });
  }
  return next;
}

/** A soft silhouette used as the sample photo in the wizard preview. */
export function samplePhoto(p) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${p.bg2}"/><circle cx="50" cy="40" r="17" fill="${p.primary}" opacity=".55"/><path d="M18 100c3-22 17-33 32-33s29 11 32 33z" fill="${p.primary}" opacity=".55"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
