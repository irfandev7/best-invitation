import { cleanArt } from "./printArt";
import { cleanMedia } from "./printMedia";

/**
 * Bulk printing: cards, boxes, banners, visiting cards and more (categories in printCategories.js). Shared by the DB layer, API routes, admin panel and the site,
 * so it imports nothing server-only.
 */

const str = (v, max = 300) => (typeof v === "string" ? v.slice(0, max).trim() : "");
const int = (v, min, max, d = min) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d;
};

/** A product's category id (see printCategories.js); the API checks it names a real category. */
export const KIND_PATTERN = /^[a-z0-9-]{2,30}$/;

/** Order life cycle, in order. `cancelled` is off the main track. */
export const ORDER_STATUSES = {
  awaiting_payment: { en: "Awaiting payment", ur: "ادائیگی کا انتظار", tone: "amber" },
  payment_review: { en: "Payment being checked", ur: "ادائیگی کی تصدیق جاری", tone: "sky" },
  confirmed: { en: "Confirmed", ur: "تصدیق شدہ", tone: "emerald" },
  printing: { en: "In production", ur: "تیاری میں", tone: "violet" },
  shipped: { en: "Dispatched", ur: "روانہ", tone: "violet" },
  delivered: { en: "Delivered", ur: "پہنچا دیا گیا", tone: "emerald" },
  cancelled: { en: "Cancelled", ur: "منسوخ", tone: "red" },
};
export const ORDER_TRACK = ["awaiting_payment", "payment_review", "confirmed", "printing", "shipped", "delivered"];

export const PAYMENT_METHODS = {
  jazzcash: "JazzCash",
  easypaisa: "Easypaisa",
  bank: "Bank transfer",
};

export const MAX_DESIGN_FILES = 4;
export const MAX_TIERS = 6;
export const MAX_QTY = 1_000_000;

/** Price per piece for this quantity: the best tier the quantity reaches, else the base price. */
export function unitPriceFor(product, qty) {
  let unit = product.price;
  for (const t of [...(product.tiers ?? [])].sort((a, b) => a.minQty - b.minQty)) if (qty >= t.minQty) unit = t.price;
  return unit;
}

/** Totals for an order; the server always recomputes these. */
export function orderTotals(product, qty, deliveryFee = 0) {
  const unitPrice = unitPriceFor(product, qty);
  const subtotal = unitPrice * qty;
  return { unitPrice, subtotal, deliveryFee, total: subtotal + deliveryFee };
}

/** Lowest price per piece the product can reach (for "from Rs X / piece"). */
export const lowestUnitPrice = (p) => Math.min(p.price, ...(p.tiers ?? []).map((t) => t.price));

export const money = (amount, currency = "Rs") => `${currency} ${Number(amount || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

/** "12 Jan 2027" from an ISO date / timestamp. */
export const shortDate = (v) => (v ? new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");

/** The date (YYYY-MM-DD) `days` calendar days after `from`. */
export function addDays(from, days) {
  const d = new Date(from);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// ---------- page settings (Admin → Print orders → Settings) ----------

export const DEFAULT_PRINT_SETTINGS = {
  enabled: true,
  heading: "Professional printing for weddings, events & business",
  headingUr: "شادیوں، تقریبات اور کاروبار کے لیے پروفیشنل پرنٹنگ",
  intro:
    "Wedding cards, mithai boxes, banners, visiting cards, flyers, stickers and more, printed in bulk on premium stock. Pick one of our designs or send your own, and we deliver to your door.",
  introUr: "شادی کارڈ، مٹھائی کے ڈبے، بینر، وزیٹنگ کارڈ، فلائر، اسٹیکر اور بہت کچھ، اعلیٰ معیار پر تھوک میں چھپائی۔ ہمارا ڈیزائن چنیں یا اپنا بھیجیں، ہم آپ کے گھر پہنچائیں گے۔",
  deliveryFee: 0,
  paymentNote: "Pay the full amount to one of the accounts below, then enter the transaction ID and upload the receipt screenshot.",
  paymentNoteUr: "پوری رقم نیچے دیے گئے کسی ایک اکاؤنٹ میں بھیجیں، پھر ٹرانزیکشن آئی ڈی لکھیں اور رسید کا اسکرین شاٹ لگائیں۔",
  accounts: [
    { method: "jazzcash", title: "Dastak Dai", number: "0300 1234567" },
    { method: "easypaisa", title: "Dastak Dai", number: "0300 1234567" },
    { method: "bank", title: "Dastak Dai - Meezan Bank", number: "PK00 MEZN 0000 0000 0000 0000" },
  ],
  // The people behind the printing (designer, press worker ...). Shown on the printing page once filled in.
  team: [],
};

export function cleanPrintSettings(b) {
  const s = b && typeof b === "object" ? b : {};
  return {
    enabled: s.enabled !== false,
    heading: str(s.heading, 120) || DEFAULT_PRINT_SETTINGS.heading,
    headingUr: str(s.headingUr, 120),
    intro: str(s.intro, 600),
    introUr: str(s.introUr, 600),
    deliveryFee: int(s.deliveryFee, 0, 1_000_000, 0),
    paymentNote: str(s.paymentNote, 600),
    paymentNoteUr: str(s.paymentNoteUr, 600),
    accounts: (Array.isArray(s.accounts) ? s.accounts : [])
      .slice(0, 6)
      .map((a) => ({ method: a?.method in PAYMENT_METHODS ? a.method : "bank", title: str(a?.title, 80), number: str(a?.number, 60) }))
      .filter((a) => a.number),
    team: (Array.isArray(s.team) ? s.team : [])
      .slice(0, 8)
      .map((m) => ({ name: str(m?.name, 60), role: str(m?.role, 80), roleUr: str(m?.roleUr, 80), about: str(m?.about, 200), aboutUr: str(m?.aboutUr, 200), phone: str(m?.phone, 30) }))
      .filter((m) => m.name),
  };
}

// ---------- products ----------

/** Shown on an empty catalogue; saved inactive so the admin sets real prices before they go live. */
export const SAMPLE_PRODUCTS = [
  {
    kind: "card",
    name: "Classic printed wedding card",
    nameUr: "کلاسک چھپا ہوا شادی کارڈ",
    description: "350gsm art card, full colour both sides, with envelope.",
    descriptionUr: "350 جی ایس ایم آرٹ کارڈ، دونوں طرف مکمل رنگین، لفافے کے ساتھ۔",
    price: 60,
    minQty: 100,
    deliveryDays: 7,
    tiers: [{ minQty: 300, price: 50 }, { minQty: 500, price: 42 }],
  },
  {
    kind: "card",
    name: "Luxury foil card with box",
    nameUr: "فوائل والا لگژری کارڈ مع ڈبہ",
    description: "Gold-foil printing on textured paper, presented in a rigid box.",
    descriptionUr: "ٹیکسچرڈ کاغذ پر سنہری فوائل پرنٹنگ، مضبوط ڈبے میں۔",
    price: 450,
    minQty: 50,
    deliveryDays: 12,
    tiers: [{ minQty: 150, price: 400 }],
  },
  {
    kind: "box",
    name: "Mithai box (1 kg)",
    nameUr: "مٹھائی کا ڈبہ (1 کلو)",
    description: "Printed cardboard mithai box with your names and design.",
    descriptionUr: "آپ کے ناموں اور ڈیزائن کے ساتھ چھپا ہوا گتے کا مٹھائی کا ڈبہ۔",
    price: 120,
    minQty: 100,
    deliveryDays: 10,
    tiers: [{ minQty: 500, price: 95 }],
  },
  {
    kind: "box",
    name: "Favour / bid box",
    nameUr: "تحفے / بِد کا ڈبہ",
    description: "Small printed box for chocolates, dry fruit or favours.",
    descriptionUr: "چاکلیٹ، خشک میوے یا تحائف کے لیے چھوٹا چھپا ہوا ڈبہ۔",
    price: 70,
    minQty: 100,
    deliveryDays: 8,
    tiers: [{ minQty: 500, price: 55 }],
  },
];

/** Product image: an uploaded picture (data URL), an https:// link or a site path. */
export function cleanProductImage(v, max = 1_500_000) {
  const s = typeof v === "string" ? v : "";
  if (!s || s.length > max) return "";
  return /^data:image\/(png|jpe?g|webp);base64,/.test(s) || /^https:\/\/\S+$/.test(s) || /^\/(?!\/)\S+$/.test(s) ? s : "";
}

export function cleanProduct(b, existing) {
  const p = b && typeof b === "object" ? b : {};
  const name = str(p.name, 120);
  if (!name) throw new Error("Name is required");
  const minQty = int(p.minQty, 1, MAX_QTY, 100);
  const price = int(p.price, 0, 10_000_000, 0);
  return {
    id: existing?.id ?? "",
    kind: KIND_PATTERN.test(p.kind ?? "") ? p.kind : "card",
    name,
    nameUr: str(p.nameUr, 120),
    description: str(p.description, 1000),
    descriptionUr: str(p.descriptionUr, 1000),
    image: cleanProductImage(p.image),
    art: cleanArt(p.art, KIND_PATTERN.test(p.kind ?? "") ? p.kind : "card"),
    media: cleanMedia(p.media),
    price,
    minQty,
    deliveryDays: int(p.deliveryDays, 1, 365, 7),
    tiers: (Array.isArray(p.tiers) ? p.tiers : [])
      .slice(0, MAX_TIERS)
      .map((t) => ({ minQty: int(t?.minQty, 1, MAX_QTY, 0), price: int(t?.price, 0, 10_000_000, 0) }))
      .filter((t) => t.minQty > minQty)
      .sort((a, b) => a.minQty - b.minQty),
    active: p.active !== false,
    // Private design made for one customer: only they see and order it ("" = everyone).
    customerId: typeof p.customerId === "string" && /^[\w-]{1,64}$/.test(p.customerId) ? p.customerId : undefined,
    order: int(p.order, 0, 9999, 99),
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  };
}
