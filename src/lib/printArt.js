/**
 * Drawn designs for print products: a shape, a colour scheme and a printed pattern.
 * A product without a photo stores one of these as `art` and <ProductArt> draws it.
 * Also generates the built-in catalogue of 100 designs (50 cards, 50 boxes).
 */

export const PALETTES = {
  maroon: { name: "Royal Maroon", ur: "شاہی مہرون", base: "#7a1426", dark: "#4f0b18", foil: "#d9b45a", paper: "#fbf3e6", bg: "#f6e9e4" },
  emerald: { name: "Emerald", ur: "زمردی", base: "#0f5c46", dark: "#083b2d", foil: "#dcbc63", paper: "#f7f3e6", bg: "#e5f0ea" },
  ivory: { name: "Ivory Gold", ur: "آئیوری گولڈ", base: "#efe3c8", dark: "#c9b58b", foil: "#b8892c", paper: "#fffdf7", bg: "#f7f1e3" },
  blush: { name: "Blush Pink", ur: "گلابی", base: "#e8a9b4", dark: "#c47888", foil: "#c9a24f", paper: "#fff7f6", bg: "#fbecee" },
  navy: { name: "Midnight Navy", ur: "گہرا نیلا", base: "#1c2a4f", dark: "#111a33", foil: "#cfd6e2", paper: "#f5f6fa", bg: "#e6e9f2" },
  olive: { name: "Olive", ur: "زیتونی", base: "#556b2f", dark: "#3b4a1f", foil: "#e2c56d", paper: "#fbfaf0", bg: "#eef1e1" },
  teal: { name: "Peacock Teal", ur: "مور نیلا", base: "#0e6a73", dark: "#08454b", foil: "#e3bf62", paper: "#f3faf9", bg: "#e1f0f0" },
  mustard: { name: "Mehndi Mustard", ur: "مہندی پیلا", base: "#d69a1c", dark: "#9c6d0c", foil: "#6b3f12", paper: "#fffaeb", bg: "#fbf0d4" },
  lavender: { name: "Lavender", ur: "لیونڈر", base: "#9c86c4", dark: "#6c5899", foil: "#d8c07a", paper: "#faf8fd", bg: "#efeaf7" },
  peach: { name: "Peach", ur: "آڑو", base: "#f2a77f", dark: "#c97a55", foil: "#b98a3a", paper: "#fff8f2", bg: "#fdeee4" },
  onyx: { name: "Onyx & Gold", ur: "سیاہ و سنہرا", base: "#1d1d1f", dark: "#0b0b0c", foil: "#d4af37", paper: "#f7f2e4", bg: "#ecebe7" },
  rust: { name: "Rust Terracotta", ur: "ٹیراکوٹا", base: "#a84a2a", dark: "#73301a", foil: "#e8c27a", paper: "#fdf5ec", bg: "#f6e5da" },
};

export const MOTIFS = {
  mughal: { name: "Mughal Arch", ur: "مغل محراب" },
  floral: { name: "Floral", ur: "پھولدار" },
  geometric: { name: "Geometric", ur: "جیومیٹرک" },
  jaali: { name: "Jaali", ur: "جالی" },
  paisley: { name: "Paisley", ur: "کیری" },
  vine: { name: "Vine", ur: "بیل" },
  minimal: { name: "Minimal", ur: "سادہ" },
};

export const CARD_SHAPES = {
  flat: { name: "Flat Card & Envelope", ur: "کارڈ اور لفافہ", price: 55, minQty: 100, days: 7, desc: "350gsm card printed both sides, with matching envelope.", descUr: "دونوں طرف چھپا 350 جی ایس ایم کارڈ، ہم رنگ لفافے کے ساتھ۔" },
  arch: { name: "Arch-Top Card", ur: "محراب نما کارڈ", price: 85, minQty: 100, days: 8, desc: "Die-cut arch-shaped card on thick board, with envelope.", descUr: "موٹے بورڈ پر محراب کی شکل میں کٹا کارڈ، لفافے کے ساتھ۔" },
  folded: { name: "Folded Card", ur: "تہہ والا کارڈ", price: 110, minQty: 100, days: 9, desc: "Gate-fold card with an inside page for all functions.", descUr: "دروازہ نما کھلنے والا کارڈ، اندر تمام فنکشنز کی تفصیل۔" },
  scroll: { name: "Royal Scroll", ur: "شاہی اسکرول", price: 240, minQty: 50, days: 12, desc: "Rolled scroll invitation with rods and tassel, in a tube.", descUr: "ڈنڈیوں اور پھندنے والا لپٹا ہوا دعوت نامہ، ٹیوب میں۔" },
  pocket: { name: "Pocket Card", ur: "پاکٹ کارڈ", price: 150, minQty: 100, days: 10, desc: "Card slipped into a printed pocket sleeve with belly band.", descUr: "چھپی ہوئی جیب میں رکھا کارڈ، پٹی کے ساتھ۔" },
};

export const BOX_SHAPES = {
  cube: { name: "Mithai Box", ur: "مٹھائی کا ڈبہ", price: 120, minQty: 100, days: 10, desc: "Rigid printed box for 1 kg mithai, with ribbon.", descUr: "ایک کلو مٹھائی کے لیے مضبوط چھپا ڈبہ، ربن کے ساتھ۔" },
  tall: { name: "Tall Gift Box", ur: "لمبا تحفہ ڈبہ", price: 160, minQty: 100, days: 10, desc: "Tall box for dry fruit, perfume or gift sets.", descUr: "خشک میوے، خوشبو یا تحفہ سیٹ کے لیے لمبا ڈبہ۔" },
  pillow: { name: "Pillow Favour Box", ur: "پلو فیور باکس", price: 45, minQty: 200, days: 7, desc: "Curved pillow box for chocolates and small favours.", descUr: "چاکلیٹ اور چھوٹے تحائف کے لیے خمدار ڈبہ۔" },
  drawer: { name: "Drawer Box", ur: "دراز والا ڈبہ", price: 140, minQty: 100, days: 11, desc: "Slide-out drawer box with ribbon pull.", descUr: "ربن کھینچ والا سلائیڈ دراز ڈبہ۔" },
  hex: { name: "Hexagon Box", ur: "مسدس ڈبہ", price: 130, minQty: 100, days: 11, desc: "Six-sided box with lid, for sweets or bid.", descUr: "ڈھکن والا چھ کونوں کا ڈبہ، مٹھائی یا بِد کے لیے۔" },
  window: { name: "Window Sweet Box", ur: "کھڑکی والا ڈبہ", price: 95, minQty: 100, days: 9, desc: "Box with a clear window to show the sweets inside.", descUr: "شفاف کھڑکی والا ڈبہ تاکہ اندر کی مٹھائی نظر آئے۔" },
};

export const VISITING_SHAPES = {
  "vc-classic": { name: "Classic Visiting Card", ur: "کلاسک وزیٹنگ کارڈ", price: 6, minQty: 500, days: 4, desc: "3.5 × 2 in card on 350gsm matte stock, printed both sides.", descUr: "350 جی ایس ایم میٹ کارڈ، 3.5 × 2 انچ، دونوں طرف چھپائی۔" },
  "vc-vertical": { name: "Vertical Visiting Card", ur: "عمودی وزیٹنگ کارڈ", price: 6, minQty: 500, days: 4, desc: "Portrait-layout card on 350gsm stock, printed both sides.", descUr: "عمودی ترتیب والا 350 جی ایس ایم کارڈ، دونوں طرف چھپائی۔" },
  "vc-rounded": { name: "Rounded Premium Card", ur: "گول کونوں والا پریمیم کارڈ", price: 10, minQty: 500, days: 5, desc: "Thick 450gsm card with rounded corners and soft-touch lamination.", descUr: "گول کونوں اور سافٹ ٹچ لیمینیشن والا موٹا 450 جی ایس ایم کارڈ۔" },
};

export const BANNER_SHAPES = {
  flex: { name: "Panaflex Banner", ur: "پینا فلیکس بینر", price: 2400, minQty: 1, days: 3, desc: "6 × 3 ft weatherproof panaflex with eyelets for hanging.", descUr: "6 × 3 فٹ موسم سے محفوظ پینا فلیکس، لٹکانے کے سوراخوں کے ساتھ۔" },
  rollup: { name: "Roll-up Standee", ur: "رول اپ اسٹینڈی", price: 6500, minQty: 1, days: 4, desc: "2.5 × 6.5 ft roll-up standee with aluminium stand and carry bag.", descUr: "2.5 × 6.5 فٹ رول اپ اسٹینڈی، ایلومینیم اسٹینڈ اور بیگ کے ساتھ۔" },
  backdrop: { name: "Stage Backdrop", ur: "اسٹیج بیک ڈراپ", price: 9500, minQty: 1, days: 5, desc: "8 × 6 ft backdrop for stages, photo booths and event entrances.", descUr: "اسٹیج، فوٹو بوتھ اور داخلی راستوں کے لیے 8 × 6 فٹ بیک ڈراپ۔" },
};

export const FLYER_SHAPES = {
  flyer: { name: "A5 Flyer", ur: "اے 5 فلائر", price: 9, minQty: 500, days: 4, desc: "A5 full-colour flyer on 130gsm gloss paper, printed both sides.", descUr: "130 جی ایس ایم گلوس کاغذ پر اے 5 رنگین فلائر، دونوں طرف چھپائی۔" },
  trifold: { name: "Tri-fold Brochure", ur: "تین تہہ بروشر", price: 22, minQty: 250, days: 5, desc: "A4 brochure folded into three panels, on 170gsm art paper.", descUr: "170 جی ایس ایم آرٹ پیپر پر تین حصوں میں تہہ کیا اے 4 بروشر۔" },
};

export const STICKER_SHAPES = {
  round: { name: "Round Stickers", ur: "گول اسٹیکر", price: 4, minQty: 500, days: 4, desc: "2 in round vinyl stickers, kiss-cut on sheets — great as box seals.", descUr: "شیٹ پر کٹے 2 انچ گول وینائل اسٹیکر — ڈبوں کی سیل کے لیے بہترین۔" },
  label: { name: "Product Labels", ur: "پروڈکٹ لیبل", price: 6, minQty: 500, days: 5, desc: "Waterproof labels for jars, bottles and boxes, any size.", descUr: "جار، بوتل اور ڈبوں کے لیے واٹر پروف لیبل، کسی بھی سائز میں۔" },
};

export const LETTERHEAD_SHAPES = {
  set: { name: "Letterhead & Envelope Set", ur: "لیٹر ہیڈ اور لفافہ سیٹ", price: 14, minQty: 250, days: 5, desc: "A4 letterhead on 100gsm bond paper, with matching DL envelope.", descUr: "100 جی ایس ایم بانڈ پیپر پر اے 4 لیٹر ہیڈ، ہم رنگ لفافے کے ساتھ۔" },
  notepad: { name: "Branded Notepad", ur: "برانڈڈ نوٹ پیڈ", price: 120, minQty: 50, days: 6, desc: "A5 notepad, 50 printed sheets with a card back.", descUr: "اے 5 نوٹ پیڈ، 50 چھپے صفحات اور مضبوط پشت۔" },
};

export const ENVELOPE_SHAPES = {
  shagun: { name: "Shagun Envelope", ur: "شگن لفافہ", price: 30, minQty: 100, days: 6, desc: "Printed money envelope sized for notes, with a sealed flap.", descUr: "نوٹوں کے سائز کا چھپا ہوا لفافہ، بند ہونے والے فلیپ کے ساتھ۔" },
  tassel: { name: "Tassel Gift Envelope", ur: "پھندنے والا تحفہ لفافہ", price: 48, minQty: 100, days: 7, desc: "Tall pocket envelope with a tassel and foil-printed front.", descUr: "پھندنے اور فوائل پرنٹ والا لمبا جیبی لفافہ۔" },
};

const SHAPES = { card: CARD_SHAPES, box: BOX_SHAPES, visiting: VISITING_SHAPES, banner: BANNER_SHAPES, flyer: FLYER_SHAPES, sticker: STICKER_SHAPES, letterhead: LETTERHEAD_SHAPES, envelope: ENVELOPE_SHAPES };
/** A category's drawing styles. Categories the admin adds draw as flyers. */
export const shapesFor = (kind) => SHAPES[kind] ?? FLYER_SHAPES;

/** The drawn design of a product; old products without one get a default for their kind. */
export function artOf(p) {
  const a = p.art && typeof p.art === "object" ? p.art : {};
  const shapes = shapesFor(p.kind);
  return {
    shape: a.shape in shapes ? a.shape : Object.keys(shapes)[0],
    palette: a.palette in PALETTES ? a.palette : "olive",
    motif: a.motif in MOTIFS ? a.motif : "mughal",
  };
}

export function cleanArt(v, kind) {
  if (!v || typeof v !== "object") return undefined;
  return artOf({ kind, art: v });
}

// ---------- the built-in catalogue ----------

const FOIL_MOTIFS = new Set(["mughal", "paisley", "jaali"]);

/** 50 card + 50 box designs, each a different shape / colour / pattern combination. */
export function buildDesignCatalog() {
  const palettes = Object.keys(PALETTES);
  const motifs = Object.keys(MOTIFS);
  const out = [];
  for (const [kind, shapes, prefix] of [["card", CARD_SHAPES, "c"], ["box", BOX_SHAPES, "b"]]) {
    const shapeKeys = Object.keys(shapes);
    const combos = [];
    palettes.forEach((pal, pi) => shapeKeys.forEach((shape, si) => combos.push({ pal, shape, motif: motifs[(pi * 2 + si * 3) % motifs.length] })));
    // Spread the 50 picks over all combinations so neighbours differ.
    const step = combos.length / 50;
    for (let i = 0; i < 50; i++) {
      const { pal, shape, motif } = combos[Math.floor(i * step)];
      const s = shapes[shape];
      const P = PALETTES[pal];
      const M = MOTIFS[motif];
      const foil = FOIL_MOTIFS.has(motif);
      out.push({
        id: `pd-${prefix}${String(i + 1).padStart(2, "0")}`,
        kind,
        name: `${P.name} ${M.name} ${s.name}`,
        nameUr: `${P.ur} ${M.ur} ${s.ur}`,
        description: `${s.desc} ${M.name} pattern in ${P.name.toLowerCase()}${foil ? " with foil printing" : ""}.`,
        descriptionUr: `${s.descUr} ${P.ur} رنگ میں ${M.ur} ڈیزائن${foil ? "، فوائل پرنٹنگ کے ساتھ" : ""}۔`,
        image: "",
        art: { shape, palette: pal, motif },
        price: s.price + (foil ? 15 : 0),
        minQty: s.minQty,
        deliveryDays: s.days + (foil ? 2 : 0),
        tiers: [
          { minQty: s.minQty * 3, price: Math.round((s.price + (foil ? 15 : 0)) * 0.85) },
          { minQty: s.minQty * 5, price: Math.round((s.price + (foil ? 15 : 0)) * 0.75) },
        ],
        order: 100 + out.length,
      });
    }
  }
  return out;
}

/**
 * Designs for the other categories (visiting cards, banners, flyers, stickers, stationery, envelopes).
 * Business items use the plainer patterns; wedding items use all of them.
 */
const EXTRA = [
  ["visiting", "v", 24, ["minimal", "geometric", "vine", "floral", "jaali"]],
  ["banner", "n", 18, Object.keys(MOTIFS)],
  ["flyer", "f", 15, ["geometric", "minimal", "vine", "floral"]],
  ["sticker", "s", 15, ["floral", "geometric", "minimal", "vine", "paisley"]],
  ["letterhead", "l", 12, ["minimal", "geometric", "vine"]],
  ["envelope", "e", 18, Object.keys(MOTIFS)],
];

/** Shop-style prices: Rs 1,968 → 1,950; 87 → 85; small prices stay exact. */
const tidy = (n) => (n >= 1000 ? Math.round(n / 50) * 50 : n >= 50 ? Math.round(n / 5) * 5 : Math.max(1, Math.round(n)));

/** Two bulk tiers, each cheaper than the one before (also for Rs 4–6 items). */
function tiersFor(price, minQty) {
  const [q1, q2, d1, d2] = minQty === 1 ? [5, 10, 0.9, 0.82] : [minQty * 3, minQty * 5, 0.85, 0.75];
  const p1 = Math.min(tidy(price * d1), price - 1);
  const p2 = Math.min(tidy(price * d2), p1 - 1);
  return [{ minQty: q1, price: p1 }, { minQty: q2, price: p2 }].filter((t) => t.price > 0);
}

export function buildExtraCatalog() {
  const palettes = Object.keys(PALETTES);
  const out = [];
  for (const [kind, prefix, count, motifs] of EXTRA) {
    const shapes = SHAPES[kind];
    const shapeKeys = Object.keys(shapes);
    const combos = [];
    // Each colour starts with a different style, so every style is picked however many designs there are.
    palettes.forEach((pal, pi) =>
      shapeKeys.forEach((_, n) => {
        const si = (n + pi) % shapeKeys.length;
        combos.push({ pal, shape: shapeKeys[si], motif: motifs[(pi * 2 + si * 3) % motifs.length] });
      }),
    );
    const step = combos.length / count;
    for (let i = 0; i < count; i++) {
      const { pal, shape, motif } = combos[Math.floor(i * step)];
      const s = shapes[shape];
      const P = PALETTES[pal];
      const M = MOTIFS[motif];
      const foil = FOIL_MOTIFS.has(motif);
      // Foil and fine patterns cost a little more and take two more days.
      const price = foil ? tidy(s.price * 1.2) : s.price;
      out.push({
        id: `pd-${prefix}${String(i + 1).padStart(2, "0")}`,
        kind,
        name: `${P.name} ${M.name} ${s.name}`,
        nameUr: `${P.ur} ${M.ur} ${s.ur}`,
        description: `${s.desc} ${M.name} design in ${P.name.toLowerCase()}${foil ? " with foil printing" : ""}.`,
        descriptionUr: `${s.descUr} ${P.ur} رنگ میں ${M.ur} ڈیزائن${foil ? "، فوائل پرنٹنگ کے ساتھ" : ""}۔`,
        image: "",
        art: { shape, palette: pal, motif },
        price,
        minQty: s.minQty,
        deliveryDays: s.days + (foil ? 2 : 0),
        tiers: tiersFor(price, s.minQty),
        order: 300 + out.length,
      });
    }
  }
  return out;
}
