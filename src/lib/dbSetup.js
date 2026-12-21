import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { DEFAULT_CONTACT, DEFAULT_FAQS, DEFAULT_SHOWCASE } from "./content";
import { SAMPLE_PRODUCTS } from "./print";
import { buildDesignCatalog, buildExtraCatalog } from "./printArt";
import { DDL, T } from "./schema";
import { buildSeed, CATEGORY_UR, SEED_VERSION, V5_CATEGORY_IDS, V6_CATEGORY_IDS } from "./seed";
import { insertRows, pool, query, tx } from "./sql";
import { EMPTY_V2 } from "./utils";

/**
 * Creates the tables on first use, then fills them: from the old JSON files (data/db.json and
 * data/analytics.json) when they exist, otherwise with the built-in catalogue. Later catalogue
 * versions (SEED_VERSION in seed.js) add their new templates/categories on startup.
 */

const LEGACY_DB = path.join(process.cwd(), "data", "db.json");
const LEGACY_ANALYTICS = path.join(process.cwd(), "data", "analytics.json");

/** Number of built-in templates that shipped with each catalogue version. Add a line when bumping SEED_VERSION. */
const SEED_COUNTS = { 1: 40, 2: 80, 3: 101, 4: 101, 5: 204, 6: 267, 7: 767, 8: 815 };
/** Categories that first shipped in catalogue v3. */
const V3_CATEGORY_IDS = ["full-wedding", "bismillah-ameen", "quran-khwani", "bridal-shower", "milad", "hajj-umrah", "dinner-dawat"];

const g = globalThis;

/** Resolves once the database is ready to use. Every data function awaits this first. */
export function ready() {
  if (!g.__biReady) {
    g.__biReady = setup();
    g.__biReady.catch(() => (g.__biReady = undefined));
  }
  return g.__biReady;
}

async function setup() {
  const conn = await pool().getConnection();
  try {
    // Only one server process sets up at a time.
    await conn.query("SELECT GET_LOCK('best_invitation_setup', 60)");
    for (const sql of DDL) await conn.query(sql);
    const [[packet]] = await conn.query("SELECT @@max_allowed_packet AS n");
    if (Number(packet.n) < 16 * 1024 * 1024) {
      console.warn(`[db] max_allowed_packet is ${Math.round(Number(packet.n) / 1024)} KB, uploaded card artwork can be larger. Set max_allowed_packet=64M in the MySQL config.`);
    }
    const [[row]] = await conn.query("SELECT value FROM settings WHERE name = 'seedVersion'");
    if (!row) await firstRun();
    else if (Number(JSON.parse(row.value)) < SEED_VERSION) await upgradeCatalogue(Number(JSON.parse(row.value)));
    await addMissingColumns(conn);
    await widenColumns(conn);
    await seedPrintProducts();
    await seedPlans();
    await seedPrintDesigns();
    await seedExtraDesigns();
    await removeUnusedMedia(conn);
  } finally {
    await conn.query("SELECT RELEASE_LOCK('best_invitation_setup')").catch(() => undefined);
    conn.release();
  }
}

/**
 * Adds the sample print products once. They are saved hidden: the admin checks the prices and
 * switches them on (Admin → Print orders → Products).
 */
async function seedPrintProducts() {
  const [[done]] = await pool().query("SELECT value FROM settings WHERE name = 'printSeeded'");
  if (done) return;
  await tx(async (conn) => {
    const [[n]] = await conn.query("SELECT COUNT(*) AS n FROM print_products");
    if (!Number(n.n)) {
      const now = Date.now();
      const products = SAMPLE_PRODUCTS.map((p, i) => ({
        ...p,
        id: `pp${i + 1}`,
        image: "",
        active: false,
        order: i + 1,
        createdAt: new Date(now + i).toISOString(),
      }));
      await insertRows(T.printProducts, products, conn);
    }
    await insertRows(T.settings, [{ name: "printSeeded", value: true }], conn);
  });
}

/** Columns added after a table first shipped: CREATE TABLE IF NOT EXISTS doesn't add them to existing tables. */
const LATER_COLUMNS = [
  ["print_products", "art", "VARCHAR(255) NULL AFTER image"],
  ["print_products", "media", "VARCHAR(500) NULL AFTER art"],
  ["templates", "html", "VARCHAR(255) NULL AFTER layout"],
  ["print_products", "customer_id", "VARCHAR(64) COLLATE utf8mb4_bin NULL AFTER active"],
  ["invitations", "paid_at", "DATETIME(3) NULL AFTER paid"],
];

/** Three starter plans, hidden until the admin checks the prices and switches them on. */
async function seedPlans() {
  const [[done]] = await pool().query("SELECT value FROM settings WHERE name = 'plansSeeded'");
  if (done) return;
  await tx(async (conn) => {
    const [[n]] = await conn.query("SELECT COUNT(*) AS n FROM plans");
    if (!Number(n.n)) {
      const now = Date.now();
      await insertRows(
        T.plans,
        STARTER_PLANS.map((p, i) => ({ ...p, id: `plan-${p.period}`, active: false, order: i + 1, createdAt: new Date(now + i).toISOString() })),
        conn,
      );
    }
    await insertRows(T.settings, [{ name: "plansSeeded", value: true }], conn);
  });
}

const STARTER_PLANS = [
  {
    name: "Weekly", nameUr: "ہفتہ وار", period: "week", price: 499, highlight: false,
    description: "For one event coming up this week.", descriptionUr: "اس ہفتے کی ایک تقریب کے لیے۔",
    perks: ["All premium designs", "No watermark", "Unlimited guests & RSVPs"],
    perksUr: ["تمام پریمیم ڈیزائن", "بغیر واٹر مارک", "لامحدود مہمان اور جوابات"],
  },
  {
    name: "Monthly", nameUr: "ماہانہ", period: "month", price: 1499, highlight: true,
    description: "For a wedding season with several functions.", descriptionUr: "کئی فنکشنز والے شادی کے سیزن کے لیے۔",
    perks: ["All premium designs", "No watermark", "Personal guest links", "Priority WhatsApp support"],
    perksUr: ["تمام پریمیم ڈیزائن", "بغیر واٹر مارک", "مہمانوں کے ذاتی لنک", "واٹس ایپ پر فوری مدد"],
  },
  {
    name: "Yearly", nameUr: "سالانہ", period: "year", price: 9999, highlight: false,
    description: "For planners, families and businesses all year.", descriptionUr: "پلانرز، خاندانوں اور کاروبار کے لیے پورا سال۔",
    perks: ["Everything in Monthly", "One custom design request", "Best price per month"],
    perksUr: ["ماہانہ کی ہر سہولت", "ایک خصوصی ڈیزائن کی درخواست", "فی مہینہ سب سے کم قیمت"],
  },
];

/** Uploads from a product form that was never saved, or that a product no longer uses (kept a day for safety). */
async function removeUnusedMedia(conn) {
  const [products] = await conn.query("SELECT media FROM print_products WHERE media IS NOT NULL");
  const used = new Set();
  for (const { media } of products) {
    try {
      const m = JSON.parse(media);
      if (m?.id) used.add(m.id);
      if (m?.cover) used.add(m.cover);
    } catch {}
  }
  // Invitation templates made from HTML files keep theirs too.
  const [templates] = await conn.query("SELECT html FROM templates WHERE html IS NOT NULL");
  for (const { html } of templates) {
    try {
      const h = JSON.parse(html);
      if (h?.id) used.add(h.id);
    } catch {}
  }
  const [old] = await conn.query("SELECT id FROM print_media WHERE created_at < NOW(3) - INTERVAL 1 DAY");
  const unused = old.map((r) => r.id).filter((id) => !used.has(id));
  if (unused.length) await conn.query("DELETE FROM print_media WHERE id IN (?)", [unused]);
}

/** Columns that turned out too small: [table, column, old type, new definition]. Widened once, data kept. */
const WIDER_COLUMNS = [
  // An uploaded profile picture can be up to 120,000 characters; TEXT holds 65,535.
  ["customers", "avatar", "text", "MEDIUMTEXT NULL COMMENT 'Google picture URL, or an uploaded picture (data: URL)'"],
];

async function widenColumns(conn) {
  for (const [table, column, oldType, def] of WIDER_COLUMNS) {
    const [rows] = await conn.query("SELECT DATA_TYPE AS t FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?", [table, column]);
    if (rows[0]?.t?.toLowerCase() === oldType) await conn.query(`ALTER TABLE \`${table}\` MODIFY COLUMN \`${column}\` ${def}`);
  }
}

async function addMissingColumns(conn) {
  for (const [table, column, def] of LATER_COLUMNS) {
    const [rows] = await conn.query("SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?", [table, column]);
    if (!rows.length) await conn.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${def}`);
  }
}

/**
 * Adds the built-in catalogue of 100 drawn designs (50 cards, 50 boxes) once. Like the samples they
 * start hidden: the admin checks prices and shows them (Admin → Print orders → Products → Show all).
 */
async function seedPrintDesigns() {
  const [[done]] = await pool().query("SELECT value FROM settings WHERE name = 'printDesigns'");
  if (done) return;
  await tx(async (conn) => {
    const [have] = await conn.query("SELECT id FROM print_products");
    const ids = new Set(have.map((r) => r.id));
    const now = Date.now();
    const designs = buildDesignCatalog()
      .filter((d) => !ids.has(d.id))
      .map((d, i) => ({ ...d, active: true, createdAt: new Date(now + i).toISOString() }));
    if (designs.length) await insertRows(T.printProducts, designs, conn);
    await insertRows(T.settings, [{ name: "printDesigns", value: 1 }], conn);
    console.log(`[db] Added ${designs.length} print designs (hidden until shown in the admin panel).`);
  });
}

/** Designs for visiting cards, banners, flyers, stickers, stationery and envelopes; added once, shown on the site. */
async function seedExtraDesigns() {
  const [[done]] = await pool().query("SELECT value FROM settings WHERE name = 'printDesigns2'");
  if (done) return;
  await tx(async (conn) => {
    const [have] = await conn.query("SELECT id FROM print_products");
    const ids = new Set(have.map((r) => r.id));
    const now = Date.now();
    const designs = buildExtraCatalog()
      .filter((d) => !ids.has(d.id))
      .map((d, i) => ({ ...d, active: true, createdAt: new Date(now + i).toISOString() }));
    if (designs.length) await insertRows(T.printProducts, designs, conn);
    await insertRows(T.settings, [{ name: "printDesigns2", value: 1 }], conn);
    console.log(`[db] Added ${designs.length} print designs for banners, visiting cards and more.`);
  });
}

async function readJson(file) {
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return null;
    throw new Error(`${file} could not be read: ${e.message}`);
  }
}

async function firstRun() {
  const legacy = await readJson(LEGACY_DB);
  const db = legacy ? upgradeLegacy(legacy) : buildSeed();
  db.invitations ??= [];
  db.customers ??= [];
  db.requests ??= [];
  db.reviews ??= [];
  db.messages ??= [];
  db.contact ??= { ...DEFAULT_CONTACT };
  db.faqs ??= structuredClone(DEFAULT_FAQS);
  db.showcase ??= structuredClone(DEFAULT_SHOWCASE);
  const analytics = (await readJson(LEGACY_ANALYTICS)) ?? { visitors: {}, views: [] };

  await tx(async (conn) => {
    await insertRows(T.settings, [
      { name: "settings", value: db.settings },
      { name: "contact", value: db.contact },
      { name: "showcase", value: db.showcase },
    ], conn);
    await insertRows(T.categories, db.categories, conn);
    await insertTemplates(db.templates.map((t, i) => ({ ...t, position: i })), new Set(db.categories.map((c) => c.id)), conn);

    await insertRows(T.customers, db.customers, conn);
    const customerIds = new Set(db.customers.map((c) => c.id));
    const invitations = db.invitations.map((i) => ({ ...i, customerId: customerIds.has(i.customerId) ? i.customerId : undefined }));
    await insertRows(T.invitations, invitations, conn, 20);
    for (const key of ["guests", "rsvps", "wishes"]) {
      await insertRows(T[key], invitations.flatMap((i) => i[key].map((x) => ({ ...x, invitationId: i.id }))), conn, 200);
    }
    await insertRows(T.requests, db.requests.filter((r) => customerIds.has(r.customerId)).map((r) => ({ kind: "change", ...r })), conn, 5);
    await insertRows(T.reviews, db.reviews, conn);
    await insertRows(T.messages, db.messages, conn);
    await insertRows(T.faqs, db.faqs, conn);

    const visitors = Object.values(analytics.visitors ?? {});
    const visitorIds = new Set(visitors.map((v) => v.id));
    await insertRows(T.visitors, visitors, conn, 200);
    await insertRows(T.pageViews, (analytics.views ?? []).filter((v) => visitorIds.has(v.vid)).map((v) => ({ ...v, lastPing: v.lastPing ?? v.at })), conn, 500);

    // Written last: if anything above fails, the next start tries again from scratch.
    await insertRows(T.settings, [{ name: "seedVersion", value: SEED_VERSION }], conn);
  });
  console.log(
    legacy
      ? `[db] Imported data/db.json into MySQL (${db.invitations.length} invitations, ${db.customers.length} customers, ${db.templates.length} templates).`
      : `[db] Created a new database with ${db.templates.length} templates.`,
  );
}

/** Inserts templates plus their category links (links to unknown categories are dropped). */
export async function insertTemplates(templates, categoryIds, conn) {
  const now = new Date().toISOString();
  await insertRows(T.templates, templates.map((t) => ({ ...t, createdAt: t.createdAt ?? now })), conn);
  const links = templates.flatMap((t) => [...new Set(t.categoryIds)].filter((c) => categoryIds.has(c)).map((c, i) => [t.id, c, i]));
  for (let i = 0; i < links.length; i += 500) {
    await query("INSERT INTO template_categories (template_id, category_id, position) VALUES ?", [links.slice(i, i + 500)], conn);
  }
}

/** Adds built-in templates/categories introduced after this database's catalogue version. */
async function upgradeCatalogue(version) {
  const seed = buildSeed();
  await tx(async (conn) => {
    const haveTemplates = new Set((await query("SELECT id FROM templates", [], conn)).map((r) => r.id));
    const haveCategories = new Set((await query("SELECT id FROM categories", [], conn)).map((r) => r.id));
    // Items the admin deleted from older versions are not brought back.
    const templates = seed.templates.slice(SEED_COUNTS[version] ?? 0).filter((t) => !haveTemplates.has(t.id));
    const categories = seed.categories.filter((c) => !haveCategories.has(c.id) && templates.some((t) => t.categoryIds.includes(c.id)));
    await insertRows(T.categories, categories, conn);
    categories.forEach((c) => haveCategories.add(c.id));
    const [[{ last }]] = await conn.query("SELECT COALESCE(MAX(position), 0) AS last FROM templates");
    await insertTemplates(templates.map((t, i) => ({ ...t, position: Number(last) + 1 + i })), haveCategories, conn);
    await query("UPDATE settings SET value = ? WHERE name = 'seedVersion'", [JSON.stringify(SEED_VERSION)], conn);
    console.log(`[db] Catalogue updated to v${SEED_VERSION}: ${templates.length} new templates, ${categories.length} new categories.`);
  });
}

// ---------- old JSON data ----------

/** Fills fields added after an invitation was saved, so old data keeps working. */
function normalizeInvitation(inv) {
  inv.data = { ...EMPTY_V2, ...inv.data };
  inv.guests ??= [];
  inv.wishes ??= [];
  inv.rsvps ??= [];
}

/** Brings a data/db.json file from any older catalogue version up to the current one. */
function upgradeLegacy(db) {
  db.invitations.forEach(normalizeInvitation);
  const version = db.seedVersion ?? 1;
  if (version >= SEED_VERSION) return db;
  const seed = buildSeed();
  const existing = new Set(db.templates.map((t) => t.id));
  db.templates.push(...seed.templates.slice(SEED_COUNTS[version] ?? 0).filter((t) => !existing.has(t.id)));
  const addCategories = (ids) => {
    const cats = new Set(db.categories.map((c) => c.id));
    db.categories.push(...seed.categories.filter((c) => ids.includes(c.id) && !cats.has(c.id)));
  };
  if (version < 3) {
    addCategories(V3_CATEGORY_IDS);
    const mehndi = db.categories.find((c) => c.id === "mehndi");
    if (mehndi && mehndi.name === "Mehndi") mehndi.name = "Mehndi & Mayun";
  }
  if (version < 4) {
    // v4: Urdu names for built-in events.
    db.categories.forEach((c) => {
      const ur = CATEGORY_UR[c.id];
      if (ur && !c.nameUr) [c.nameUr, c.taglineUr] = ur;
    });
  }
  if (version < 5) addCategories(V5_CATEGORY_IDS);
  if (version < 6) addCategories(V6_CATEGORY_IDS);
  // Later versions only add templates; categories they need come from the seed.
  const cats = new Set(db.categories.map((c) => c.id));
  db.categories.push(...seed.categories.filter((c) => !cats.has(c.id) && db.templates.some((t) => t.categoryIds.includes(c.id))));
  return db;
}
