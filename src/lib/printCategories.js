/**
 * Print shop categories: each has its own page (/print/<slug>) and products (product.kind = category id).
 * The built-in ones can be renamed, hidden and reordered in Admin → Print orders → Categories, and the
 * admin can add more. Saved changes live in the `printCategories` settings row and are merged over these.
 * Safe for client and server.
 */

const str = (v, max = 200) => (typeof v === "string" ? v.slice(0, max).trim() : "");

export const BUILT_IN_CATEGORIES = [
  {
    id: "card",
    slug: "wedding-cards",
    icon: "💌",
    name: "Wedding & Invitation Cards",
    nameUr: "شادی اور دعوتی کارڈ",
    tagline: "Flat, folded, arch, scroll and pocket cards with matching envelopes.",
    taglineUr: "سادہ، تہہ والے، محراب، اسکرول اور پاکٹ کارڈ، ہم رنگ لفافوں کے ساتھ۔",
    unit: "card",
    unitUr: "کارڈ",
  },
  {
    id: "box",
    slug: "boxes",
    icon: "🎁",
    name: "Mithai & Gift Boxes",
    nameUr: "مٹھائی اور تحفے کے ڈبے",
    tagline: "Printed mithai, favour, dry-fruit and gift boxes for every function.",
    taglineUr: "ہر تقریب کے لیے چھپے ہوئے مٹھائی، فیور، میوے اور تحفے کے ڈبے۔",
    unit: "box",
    unitUr: "ڈبہ",
  },
  {
    id: "visiting",
    slug: "visiting-cards",
    icon: "🪪",
    name: "Visiting Cards",
    nameUr: "وزیٹنگ کارڈ",
    tagline: "Business cards on premium card stock — matte, gloss, rounded or spot UV.",
    taglineUr: "اعلیٰ کارڈ اسٹاک پر بزنس کارڈ — میٹ، گلوس، گول کونے یا اسپاٹ یو وی۔",
    unit: "card",
    unitUr: "کارڈ",
  },
  {
    id: "banner",
    slug: "banners",
    icon: "🏳️",
    name: "Banners & Panaflex",
    nameUr: "بینر اور پینا فلیکس",
    tagline: "Panaflex banners, roll-up standees and stage backdrops for events and shops.",
    taglineUr: "تقریبات اور دکانوں کے لیے پینا فلیکس بینر، رول اپ اسٹینڈ اور اسٹیج بیک ڈراپ۔",
    unit: "banner",
    unitUr: "بینر",
  },
  {
    id: "flyer",
    slug: "flyers-brochures",
    icon: "📰",
    name: "Flyers & Brochures",
    nameUr: "فلائر اور بروشر",
    tagline: "Full-colour flyers, pamphlets and tri-fold brochures for promotions.",
    taglineUr: "تشہیر کے لیے رنگین فلائر، پمفلٹ اور تین تہہ والے بروشر۔",
    unit: "piece",
    unitUr: "عدد",
  },
  {
    id: "sticker",
    slug: "stickers-labels",
    icon: "🏷️",
    name: "Stickers & Labels",
    nameUr: "اسٹیکر اور لیبل",
    tagline: "Custom stickers, box seals and product labels in any shape.",
    taglineUr: "کسی بھی شکل میں اسٹیکر، ڈبے کی سیل اور پروڈکٹ لیبل۔",
    unit: "sticker",
    unitUr: "اسٹیکر",
  },
  {
    id: "letterhead",
    slug: "letterheads-stationery",
    icon: "📄",
    name: "Letterheads & Stationery",
    nameUr: "لیٹر ہیڈ اور اسٹیشنری",
    tagline: "Letterheads, envelopes and notepads that match your brand.",
    taglineUr: "آپ کے برانڈ کے مطابق لیٹر ہیڈ، لفافے اور نوٹ پیڈ۔",
    unit: "piece",
    unitUr: "عدد",
  },
  {
    id: "envelope",
    slug: "shagun-envelopes",
    icon: "✉️",
    name: "Shagun & Gift Envelopes",
    nameUr: "شگن اور تحفے کے لفافے",
    tagline: "Printed shagun lifafay and money envelopes for weddings and Eid.",
    taglineUr: "شادی اور عید کے لیے چھپے ہوئے شگن لفافے۔",
    unit: "envelope",
    unitUr: "لفافہ",
  },
];

const BUILT_IN_IDS = new Set(BUILT_IN_CATEGORIES.map((c) => c.id));
export const MAX_CATEGORIES = 30;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ID = /^[a-z0-9-]{2,30}$/;

export const isBuiltInCategory = (id) => BUILT_IN_IDS.has(id);

/** Built-in categories with the admin's changes, plus the admin's own; sorted. `visible: false` hides one from the site. */
export function mergeCategories(stored) {
  const saved = Array.isArray(stored) ? stored : [];
  const byId = new Map(saved.filter((c) => c && typeof c === "object").map((c) => [c.id, c]));
  const list = BUILT_IN_CATEGORIES.map((b, i) => ({ ...b, visible: true, order: i, custom: false, ...pickEditable(byId.get(b.id)) }));
  for (const c of saved) if (c && !BUILT_IN_IDS.has(c.id) && ID.test(c.id ?? "")) list.push({ icon: "🖨️", visible: true, order: 99, ...pickEditable(c), id: c.id, custom: true });
  // Two categories can't share a page address.
  const seen = new Set();
  for (const c of list) {
    if (!SLUG.test(c.slug ?? "") || seen.has(c.slug)) c.slug = c.id;
    seen.add(c.slug);
  }
  return list.sort((a, b) => a.order - b.order);
}

function pickEditable(c) {
  if (!c) return {};
  const out = {};
  for (const k of ["slug", "icon", "name", "nameUr", "tagline", "taglineUr", "unit", "unitUr"]) if (typeof c[k] === "string" && c[k].trim()) out[k] = c[k].trim();
  if (typeof c.visible === "boolean") out.visible = c.visible;
  if (Number.isFinite(Number(c.order))) out.order = Number(c.order);
  return out;
}

/** What the admin saves: the editable fields of every category, in order. */
export function cleanCategories(input) {
  const list = (Array.isArray(input) ? input : []).slice(0, MAX_CATEGORIES);
  const out = [];
  const ids = new Set();
  list.forEach((c, i) => {
    if (!c || typeof c !== "object") return;
    const id = str(c.id, 30).toLowerCase();
    if (!ID.test(id) || ids.has(id)) return;
    const name = str(c.name, 80);
    if (!name && !BUILT_IN_IDS.has(id)) return;
    ids.add(id);
    out.push({
      id,
      slug: str(c.slug, 60).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || id,
      icon: str(c.icon, 8),
      name,
      nameUr: str(c.nameUr, 80),
      tagline: str(c.tagline, 200),
      taglineUr: str(c.taglineUr, 200),
      unit: str(c.unit, 20),
      unitUr: str(c.unitUr, 20),
      visible: c.visible !== false,
      order: i,
    });
  });
  return out;
}

export const findCategory = (list, idOrSlug) => list.find((c) => c.id === idOrSlug || c.slug === idOrSlug) ?? null;

/** "card" → "cards" for counts in English; Urdu units stay as they are. */
export const unitPlural = (unit, n) => (n === 1 || !unit ? unit : unit.endsWith("x") ? `${unit}es` : unit.endsWith("s") ? unit : `${unit}s`);
