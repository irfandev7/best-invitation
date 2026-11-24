import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { DEFAULT_CONTACT, DEFAULT_FAQS, DEFAULT_SHOWCASE } from "./content";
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
      console.warn(`[db] max_allowed_packet is ${Math.round(Number(packet.n) / 1024)} KB — uploaded card artwork can be larger. Set max_allowed_packet=64M in the MySQL config.`);
    }
    const [[row]] = await conn.query("SELECT value FROM settings WHERE name = 'seedVersion'");
    if (!row) await firstRun();
    else if (Number(JSON.parse(row.value)) < SEED_VERSION) await upgradeCatalogue(Number(JSON.parse(row.value)));
  } finally {
    await conn.query("SELECT RELEASE_LOCK('best_invitation_setup')").catch(() => undefined);
    conn.release();
  }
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
