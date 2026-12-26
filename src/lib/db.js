import "server-only";
import { customAlphabet } from "nanoid";
import { DEFAULT_CONTACT } from "./content";
import { DEFAULT_FOOTER, DEFAULT_HEADER } from "./headerFooter";
import { DEFAULT_HERO } from "./hero";
import { DEFAULT_SEASONS, seasonState } from "./seasons";
import { DEFAULT_PRINT_SETTINGS } from "./print";
import { mergeCategories } from "./printCategories";
import { insertTemplates, ready } from "./dbSetup";
import { T } from "./schema";
import { fromRow, insertRows, isDuplicate, query, selectRows, tx, updateFields, updateRow } from "./sql";
import { EMPTY_V2 } from "./utils";

/**
 * All database access goes through this module (MySQL / MariaDB, see sql.js and schema.js).
 * Functions return the same plain objects the rest of the app has always used.
 */

const g = globalThis;

const run = async (sql, params, conn) => (await ready(), query(sql, params, conn));
const rows = async (t, clause, params) => (await ready(), selectRows(t, clause, params));
const insert = async (t, objs) => (await ready(), insertRows(t, objs));
const transaction = async (fn) => (await ready(), tx(fn));

export const newId = customAlphabet("0123456789abcdefghijklmnopqrstuvwxyz", 10);
export const newSlug = customAlphabet("abcdefghjkmnpqrstuvwxyz23456789", 8);
export const newToken = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789", 24);

/** Loads the row with this key (locked for the transaction), lets `fn` return the new version, saves it. */
async function modify(t, key, fn) {
  return transaction(async (conn) => {
    const [cur] = await selectRows(t, `WHERE \`${t.keyColumn}\` = ? FOR UPDATE`, [key], conn);
    if (!cur) throw new Error("Not found");
    const next = (await fn(cur, conn)) ?? cur;
    await updateRow(t, next, conn);
    return next;
  });
}

const count = async (sql, params, conn) => Number((await (conn ? query(sql, params, conn) : run(sql, params)))[0]?.n ?? 0);

// ---------- catalogue cache ----------
// Categories, templates, FAQs and site settings change only from the admin panel, so each server
// keeps a short-lived copy. Admin changes clear it at once here; other servers refresh within CACHE_MS.

const CACHE_MS = 30_000;

function cached(key, load) {
  const cache = (g.__biCache ??= new Map());
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value;
  const value = load();
  cache.set(key, { at: Date.now(), value });
  value.catch(() => cache.delete(key));
  return value;
}

const invalidate = (...keys) => keys.forEach((k) => g.__biCache?.delete(k));

const loadCategories = () => cached("categories", () => rows(T.categories, "ORDER BY sort_order, id"));

const loadTemplates = () =>
  cached("templates", async () => {
    const [list, links] = await Promise.all([
      rows(T.templates, "ORDER BY position, id"),
      run("SELECT template_id, category_id FROM template_categories ORDER BY template_id, position"),
    ]);
    const byTemplate = new Map();
    for (const l of links) byTemplate.set(l.template_id, [...(byTemplate.get(l.template_id) ?? []), l.category_id]);
    // eslint-disable-next-line no-unused-vars
    return list.map(({ position, ...t }) => ({ ...t, categoryIds: byTemplate.get(t.id) ?? [] }));
  });

const loadSite = () => cached("site", async () => Object.fromEntries((await rows(T.settings)).map((r) => [r.name, r.value])));

const loadFaqs = () => cached("faqs", () => rows(T.faqs, "ORDER BY sort_order, id"));

// ---------- categories ----------

export async function getCategories(includeInactive = false) {
  return (await loadCategories()).filter((c) => includeInactive || c.active);
}

export async function getCategory(slug) {
  return (await loadCategories()).find((c) => c.slug === slug || c.id === slug) ?? null;
}

export async function createCategory(c) {
  try {
    await insert(T.categories, [c]);
  } catch (e) {
    if (isDuplicate(e)) throw new Error("A category with this slug already exists");
    throw e;
  }
  invalidate("categories");
  return c;
}

export async function updateCategory(id, fn) {
  const c = await modify(T.categories, id, fn);
  invalidate("categories");
  return c;
}

export async function deleteCategory(id) {
  await transaction(async (conn) => {
    if (await count("SELECT COUNT(*) AS n FROM invitations WHERE category_id = ?", [id], conn))
      throw new Error("This category has invitations. Deactivate it instead of deleting.");
    // Template links go with it (foreign key cascade).
    await query("DELETE FROM categories WHERE id = ?", [id], conn);
  });
  invalidate("categories", "templates");
}

// ---------- templates ----------

/** Public templates are visible to everyone; private custom designs only to their customer. */
export const visibleTo = (t, customerId) => !t.customerId || t.customerId === customerId;

/**
 * Templates for listings. Private custom designs are left out unless `customerId`
 * is their owner (pass the logged-in customer / invitation owner).
 */
export async function getTemplates(opts = {}) {
  return (await loadTemplates()).filter(
    (t) => (opts.includeInactive || t.active) && visibleTo(t, opts.customerId) && (!opts.categoryId || t.categoryIds.includes(opts.categoryId)),
  );
}

/** Every template, including inactive ones and private custom designs (admin). */
export async function getAllTemplates() {
  return loadTemplates();
}

export async function getTemplate(id) {
  return (await loadTemplates()).find((t) => t.id === id) ?? null;
}

async function checkCustomer(id, conn) {
  if (id && !(await count("SELECT COUNT(*) AS n FROM customers WHERE id = ?", [id], conn))) throw new Error("Customer not found");
}

const categoryIdSet = async (conn) => new Set((await query("SELECT id FROM categories", [], conn)).map((r) => r.id));

/**
 * Adds a template at the top of the list. With `requestId` (a customer's custom-design request)
 * the design is linked to that request and the customer is told it is ready.
 */
export async function createTemplate(tpl, requestId) {
  const t = await transaction(async (conn) => {
    await checkCustomer(tpl.customerId, conn);
    const [request] = typeof requestId === "string" ? await selectRows(T.requests, "WHERE id = ? FOR UPDATE", [requestId], conn) : [];
    if (request) {
      tpl.customerId ??= request.customerId;
      tpl.requestId = request.id;
      await updateFields(T.requests, request.id, {
        templateId: tpl.id,
        status: "done",
        reply: request.reply || `Your custom design "${tpl.name}" is ready! Open "Custom designs" in your account to use it.`,
        updatedAt: new Date().toISOString(),
      }, conn);
    }
    const [{ first }] = await query("SELECT COALESCE(MIN(position), 0) AS first FROM templates", [], conn);
    const cats = await categoryIdSet(conn);
    const t = { ...tpl, categoryIds: tpl.categoryIds.filter((c) => cats.has(c)) };
    await insertTemplates([{ ...t, position: Number(first) - 1 }], cats, conn);
    return t;
  });
  invalidate("templates");
  return t;
}

export async function updateTemplate(id, fn) {
  const t = await transaction(async (conn) => {
    const [cur] = await selectRows(T.templates, "WHERE id = ? FOR UPDATE", [id], conn);
    if (!cur) throw new Error("Not found");
    const links = await query("SELECT category_id FROM template_categories WHERE template_id = ? ORDER BY position", [id], conn);
    const { position, ...existing } = cur;
    const next = fn({ ...existing, categoryIds: links.map((l) => l.category_id) });
    await checkCustomer(next.customerId, conn);
    const cats = await categoryIdSet(conn);
    next.categoryIds = [...new Set(next.categoryIds)].filter((c) => cats.has(c));
    await updateRow(T.templates, { ...next, position }, conn);
    await query("DELETE FROM template_categories WHERE template_id = ?", [id], conn);
    if (next.categoryIds.length) await query("INSERT INTO template_categories (template_id, category_id, position) VALUES ?", [next.categoryIds.map((c, i) => [id, c, i])], conn);
    return next;
  });
  invalidate("templates");
  return t;
}

export async function deleteTemplate(id) {
  await transaction(async (conn) => {
    if (await count("SELECT COUNT(*) AS n FROM invitations WHERE template_id = ?", [id], conn))
      throw new Error("Invitations use this template. Deactivate it instead of deleting.");
    await query("DELETE FROM templates WHERE id = ?", [id], conn);
  });
  invalidate("templates");
}

// ---------- site settings, contact page, home showcase ----------

/** The stored records as they are: { settings, contact, showcase }. */
export async function getSiteContent() {
  return loadSite();
}

export async function getSettings() {
  return (await loadSite()).settings;
}

/** Contact page details; the WhatsApp number falls back to the one in Settings. */
export async function getContact() {
  const s = await loadSite();
  return { ...DEFAULT_CONTACT, ...s.contact, whatsapp: s.contact?.whatsapp || s.settings.whatsappNumber };
}

/** Home page "Guest dashboard" sample card. */
export async function getShowcase() {
  return (await loadSite()).showcase;
}

/** Website header (navbar) and footer, falling back to the built-in ones until the admin saves. */
export async function getHeaderFooter() {
  const s = await loadSite();
  return {
    header: { ...DEFAULT_HEADER, ...s.header },
    footer: { ...DEFAULT_FOOTER, ...s.footer },
  };
}

/** Home page hero words, buttons and slides (Admin > Hero & seasons). */
export async function getHero() {
  return { ...DEFAULT_HERO, ...(await loadSite()).hero };
}

/** The season calendar as the admin keeps it (built-in until it is saved). */
export async function getSeasons() {
  return (await loadSite()).seasons?.list ?? DEFAULT_SEASONS;
}

/** What the calendar says today: { effect, current, upcoming }. */
export async function getSeasonState() {
  return seasonState(await getSeasons());
}

/** Saves one of "settings" | "contact" | "showcase" | "header" | "footer" | "hero" | "seasons". `fn` gets the current value and returns the new one. */
export async function updateSiteContent(name, fn) {
  const value = await transaction(async (conn) => {
    const [cur] = await selectRows(T.settings, "WHERE name = ? FOR UPDATE", [name], conn);
    const next = fn(structuredClone(cur?.value ?? {}));
    const json = JSON.stringify(next);
    await query("INSERT INTO settings (name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = ?", [name, json, json], conn);
    return next;
  });
  invalidate("site");
  return value;
}

/** Print shop categories (built-in ones with the admin's changes, plus the admin's own). */
export async function getPrintCategories({ includeHidden = false } = {}) {
  const list = mergeCategories((await loadSite()).printCategories);
  return includeHidden ? list : list.filter((c) => c.visible);
}

/** Bulk printing page texts, delivery fee and payment accounts. */
export async function getPrintSettings() {
  const s = await loadSite();
  return { ...DEFAULT_PRINT_SETTINGS, ...s.print };
}

// ---------- print products & orders (physical cards and boxes, bulk) ----------

const toProduct = (p) => ({ ...p, tiers: p.tiers ?? [] });

/**
 * Print products. The shop shows live, public ones; `forCustomer` adds that customer's own
 * private designs; `includeHidden` (admin) returns everything.
 */
export async function listPrintProducts({ includeHidden = false, forCustomer } = {}) {
  const where = includeHidden
    ? ""
    : forCustomer
      ? "WHERE active = 1 AND (customer_id IS NULL OR customer_id = ?)"
      : "WHERE active = 1 AND customer_id IS NULL";
  const list = await rows(T.printProducts, `${where} ORDER BY sort_order, created_at`, forCustomer && !includeHidden ? [forCustomer] : []);
  return list.map(toProduct);
}

export async function getPrintProduct(id) {
  const [p] = await rows(T.printProducts, "WHERE id = ?", [id]);
  return p ? toProduct(p) : null;
}

export async function createPrintProduct(p) {
  const product = { ...p, id: `pp${newId()}` };
  await insert(T.printProducts, [product]);
  return product;
}

export async function updatePrintProduct(id, fn) {
  try {
    return toProduct(await modify(T.printProducts, id, (cur) => fn(toProduct(cur))));
  } catch (e) {
    if (e.message === "Not found") return null;
    throw e;
  }
}

export async function setPrintProductsActive(ids, active) {
  const r = await run("UPDATE print_products SET active = ? WHERE id IN (?)", [active ? 1 : 0, ids]);
  return r.affectedRows;
}

export async function deletePrintProduct(id) {
  await run("DELETE FROM print_products WHERE id = ?", [id]);
}

// ---------- uploaded design files (print_media) ----------

const MEDIA_CHUNK = 256 * 1024;

/** Stores a file in pieces and returns its id ("m" + 10 chars). */
export async function saveMedia({ type, mime, name, data }) {
  const id = `m${newId()}`;
  await transaction(async (conn) => {
    await query(
      "INSERT INTO print_media (id, type, mime, name, size, chunk_size, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW(3))",
      [id, type, mime, name.slice(0, 255), data.length, MEDIA_CHUNK],
      conn,
    );
    for (let i = 0, seq = 0; i < data.length; i += MEDIA_CHUNK, seq++) {
      await query("INSERT INTO print_media_chunks (media_id, seq, data) VALUES (?, ?, ?)", [id, seq, data.subarray(i, i + MEDIA_CHUNK)], conn);
    }
  });
  return { id, type, name, size: data.length };
}

export async function getMediaInfo(id) {
  const [m] = await run("SELECT id, type, mime, name, size, chunk_size AS chunkSize FROM print_media WHERE id = ?", [id]);
  return m ?? null;
}

/** Bytes start..end (inclusive) of a stored file, reading only the pieces needed. */
export async function readMedia(info, start, end) {
  const first = Math.floor(start / info.chunkSize);
  const last = Math.floor(end / info.chunkSize);
  const parts = await run("SELECT data FROM print_media_chunks WHERE media_id = ? AND seq BETWEEN ? AND ? ORDER BY seq", [info.id, first, last]);
  const buf = Buffer.concat(parts.map((r) => r.data));
  const offset = start - first * info.chunkSize;
  return buf.subarray(offset, offset + (end - start + 1));
}

export async function deleteMedia(ids) {
  if (ids.length) await run("DELETE FROM print_media WHERE id IN (?)", [ids]);
}

const newOrderNo = customAlphabet("23456789ABCDEFGHJKLMNPQRSTUVWXYZ", 6);
const toOrder = (o) => ({ ...o, designFiles: o.designFiles ?? [] });

/** Saves a new order and gives it a short order number (e.g. "P-7KD2QX"). Throws "limit" past `maxOpen` unpaid orders. */
export async function createPrintOrder(o, maxOpen) {
  return transaction(async (conn) => {
    if (o.customerId && (await count("SELECT COUNT(*) AS n FROM print_orders WHERE customer_id = ? AND status = 'awaiting_payment'", [o.customerId], conn)) >= maxOpen)
      throw new Error("limit");
    for (let tries = 0; ; tries++) {
      const order = { ...o, id: newId(), orderNo: `P-${newOrderNo()}` };
      try {
        await insertRows(T.printOrders, [order], conn, 1);
        return order;
      } catch (e) {
        if (!isDuplicate(e) || tries > 4) throw e;
      }
    }
  });
}

export async function listPrintOrders({ customerId } = {}) {
  const list = await rows(T.printOrders, `${customerId ? "WHERE customer_id = ?" : ""} ORDER BY created_at DESC`, customerId ? [customerId] : []);
  return list.map(toOrder);
}

export async function getPrintOrder(id) {
  const [o] = await rows(T.printOrders, "WHERE id = ?", [id]);
  return o ? toOrder(o) : null;
}

export async function updatePrintOrder(id, fn) {
  try {
    return toOrder(await modify(T.printOrders, id, (cur) => fn(toOrder(cur))));
  } catch (e) {
    if (e.message === "Not found") return null;
    throw e;
  }
}

export async function deletePrintOrder(id) {
  await run("DELETE FROM print_orders WHERE id = ?", [id]);
}

export async function printOrderCounts() {
  const list = await run("SELECT status, COUNT(*) AS n FROM print_orders GROUP BY status");
  return Object.fromEntries(list.map((r) => [r.status, Number(r.n)]));
}

// ---------- FAQs ----------

export async function getFaqs({ includeHidden = false, home = false } = {}) {
  return (await loadFaqs()).filter((f) => includeHidden || (f.active && (!home || f.showOnHome)));
}

export async function createFaq(f) {
  await insert(T.faqs, [f]);
  invalidate("faqs");
  return f;
}

export async function updateFaq(id, fn) {
  const f = await modify(T.faqs, id, fn);
  invalidate("faqs");
  return f;
}

export async function deleteFaq(id) {
  await run("DELETE FROM faqs WHERE id = ?", [id]);
  invalidate("faqs");
}

// ---------- reviews ----------

/** Approved reviews for the website: featured first, then newest. */
export async function getReviews({ includePending = false, limit } = {}) {
  const where = includePending ? "" : "WHERE approved = 1";
  return rows(T.reviews, `${where} ORDER BY featured DESC, created_at DESC ${limit ? "LIMIT ?" : ""}`, limit ? [limit] : []);
}

/** A visitor's review, hidden until approved. Limits stop spam from filling the inbox. */
export async function submitReview(review, maxPending, maxPerCustomer) {
  await transaction(async (conn) => {
    if ((await count("SELECT COUNT(*) AS n FROM reviews WHERE approved = 0", [], conn)) >= maxPending) throw new Error("busy");
    if (review.customerId && (await count("SELECT COUNT(*) AS n FROM reviews WHERE approved = 0 AND customer_id = ?", [review.customerId], conn)) >= maxPerCustomer)
      throw new Error("limit");
    await insertRows(T.reviews, [review], conn);
  });
}

export async function createReview(r) {
  await insert(T.reviews, [r]);
  return r;
}

export const updateReview = (id, fn) => modify(T.reviews, id, fn);

export async function deleteReview(id) {
  await run("DELETE FROM reviews WHERE id = ?", [id]);
}

// ---------- contact form messages ----------

export async function listMessages() {
  return rows(T.messages, "ORDER BY created_at DESC");
}

export async function submitMessage(m, maxUnread) {
  await transaction(async (conn) => {
    const [contact] = await selectRows(T.settings, "WHERE name = 'contact'", [], conn);
    if (!contact?.value?.formEnabled) throw new Error("closed");
    if ((await count("SELECT COUNT(*) AS n FROM messages WHERE status = 'new'", [], conn)) >= maxUnread) throw new Error("busy");
    await insertRows(T.messages, [m], conn);
  });
}

export const updateMessage = (id, fn) => modify(T.messages, id, fn);

export async function deleteMessage(id) {
  await run("DELETE FROM messages WHERE id = ?", [id]);
}

// ---------- customers ----------

export async function getCustomerById(id) {
  return (await rows(T.customers, "WHERE id = ?", [id]))[0] ?? null;
}

export async function findCustomerByEmail(email) {
  return email ? ((await rows(T.customers, "WHERE email = ?", [email]))[0] ?? null) : null;
}

/** Most recently active first. */
export async function listCustomers() {
  return rows(T.customers, "ORDER BY last_login_at DESC");
}

/** Throws Error("exists") when the email is already registered. */
export async function createCustomer(c) {
  try {
    await insert(T.customers, [c]);
  } catch (e) {
    if (isDuplicate(e)) throw new Error("exists");
    throw e;
  }
  return c;
}

export async function updateCustomer(id, fields) {
  await ready();
  await updateFields(T.customers, id, fields);
}

/** Google login: the same Google account, or an existing account with the same verified email, else a new account. */
export async function upsertGoogleCustomer(info) {
  const email = (info.email ?? "").toLowerCase();
  return transaction(async (conn) => {
    const now = new Date().toISOString();
    let [c] = await selectRows(T.customers, "WHERE google_id = ? FOR UPDATE", [info.sub], conn);
    if (!c && info.email_verified && email) {
      [c] = await selectRows(T.customers, "WHERE email = ? FOR UPDATE", [email], conn);
      // Signing up doesn't verify the email, so someone else may have registered it with their own
      // password. Google just proved who owns it: that password stops working (the owner can set a new one).
      if (c && !c.googleId) c.passwordHash = "";
    }
    if (c) {
      c.googleId = info.sub;
      // A picture the customer uploaded themself (a data: URL) is kept; otherwise Google's is used.
      if (!c.avatar?.startsWith("data:")) c.avatar = info.picture ?? c.avatar;
      c.lastLoginAt = now;
      if (!c.name) c.name = info.name ?? "";
      await updateRow(T.customers, c, conn);
    } else {
      c = { id: newId(), name: info.name ?? email.split("@")[0], email, phone: "", passwordHash: "", googleId: info.sub, avatar: info.picture ?? "", createdAt: now, lastLoginAt: now };
      await insertRows(T.customers, [c], conn);
    }
    return c;
  });
}

/** Deletes the account and its requests. Their invitations keep working but are no longer linked. */
export async function deleteCustomer(id) {
  // requests: ON DELETE CASCADE, invitations.customer_id: ON DELETE SET NULL
  await run("DELETE FROM customers WHERE id = ?", [id]);
}

// ---------- customer requests ----------

export async function getRequest(id) {
  const [r] = await rows(T.requests, "WHERE id = ?", [id]);
  return r ? { ...r, images: r.images ?? [] } : null;
}

export async function listRequests({ customerId } = {}) {
  const list = await rows(T.requests, `${customerId ? "WHERE customer_id = ?" : ""} ORDER BY created_at DESC`, customerId ? [customerId] : []);
  return list.map((r) => ({ ...r, images: r.images ?? [] }));
}

/** A change / custom-design request. Throws "invitation" | "category" | "limit" codes the form understands. */
export async function submitRequest(r, maxOpen) {
  await transaction(async (conn) => {
    if (r.invitationSlug && !(await count("SELECT COUNT(*) AS n FROM invitations WHERE slug = ? AND customer_id = ?", [r.invitationSlug, r.customerId], conn)))
      throw new Error("invitation");
    if (r.categoryId && !(await count("SELECT COUNT(*) AS n FROM categories WHERE id = ?", [r.categoryId], conn))) throw new Error("category");
    if ((await count("SELECT COUNT(*) AS n FROM requests WHERE customer_id = ? AND status = 'open'", [r.customerId], conn)) >= maxOpen) throw new Error("limit");
    await insertRows(T.requests, [r], conn, 1);
  });
}

export async function updateRequest(id, fn) {
  try {
    return await modify(T.requests, id, fn);
  } catch (e) {
    if (e.message === "Not found") return null;
    throw e;
  }
}

// ---------- plans & subscriptions ----------

export async function listPlans({ includeHidden = false } = {}) {
  return rows(T.plans, `${includeHidden ? "" : "WHERE active = 1"} ORDER BY sort_order, created_at`);
}

export async function getPlan(id) {
  const [p] = await rows(T.plans, "WHERE id = ?", [id]);
  return p ?? null;
}

/** Inserts the plan, or replaces the one with the same id. */
export async function savePlan(p) {
  if (await getPlan(p.id)) await updateFields(T.plans, p.id, p);
  else await insert(T.plans, [p]);
  return p;
}

/** Subscriptions already bought keep their copy of the name, period and price. */
export async function deletePlan(id) {
  await run("DELETE FROM plans WHERE id = ?", [id]);
}

export async function listSubscriptions({ customerId } = {}) {
  return rows(T.subscriptions, `${customerId ? "WHERE customer_id = ?" : ""} ORDER BY created_at DESC`, customerId ? [customerId] : []);
}

/** A customer asks for a plan. Throws "pending" while an earlier request still waits. */
export async function requestSubscription(s) {
  await transaction(async (conn) => {
    await query("SELECT id FROM customers WHERE id = ? FOR UPDATE", [s.customerId], conn);
    if (await count("SELECT COUNT(*) AS n FROM subscriptions WHERE customer_id = ? AND status = 'pending'", [s.customerId], conn)) throw new Error("pending");
    await insertRows(T.subscriptions, [s], conn);
  });
  return s;
}

export async function addSubscription(s) {
  await insert(T.subscriptions, [s]);
  return s;
}

/** When a new period of this customer's plan should start: now, or when their paid time runs out if later. */
export async function nextPlanStart(customerId, exceptId = "") {
  const [r] = await run("SELECT MAX(expires_at) AS t FROM subscriptions WHERE customer_id = ? AND status = 'active' AND id <> ?", [customerId, exceptId]);
  const end = r?.t ? new Date(r.t).getTime() : 0;
  return new Date(Math.max(Date.now(), end)).toISOString();
}

export async function updateSubscription(id, fn) {
  try {
    return await modify(T.subscriptions, id, fn);
  } catch (e) {
    if (e.message === "Not found") return null;
    throw e;
  }
}

export async function deleteSubscription(id) {
  await run("DELETE FROM subscriptions WHERE id = ?", [id]);
}

// A confirmed plan that has started and not yet run out (the same rule as subscriptionState in plans.js).
const PLAN_RUNNING = "status = 'active' AND (starts_at IS NULL OR starts_at <= ?) AND (expires_at IS NULL OR expires_at > ?)";

/** True while this customer's plan is running: their premium cards need no separate payment. */
export async function hasActivePlan(customerId) {
  if (!customerId) return false;
  const now = new Date();
  return (await count(`SELECT COUNT(*) AS n FROM subscriptions WHERE customer_id = ? AND ${PLAN_RUNNING}`, [customerId, now, now])) > 0;
}

/** Ids of every customer whose plan is running now. */
export async function activePlanCustomerIds() {
  const now = new Date();
  const list = await run(`SELECT DISTINCT customer_id AS id FROM subscriptions WHERE ${PLAN_RUNNING}`, [now, now]);
  return new Set(list.map((r) => r.id));
}

/** Money from print orders and plans for the admin dashboard (amounts and counts only, no pictures). */
export async function salesTotals() {
  const now = new Date();
  const [[print], [plans]] = await Promise.all([
    run(
      `SELECT COALESCE(SUM(CASE WHEN paid = 1 AND status <> 'cancelled' THEN total ELSE 0 END), 0) AS paid,
              COALESCE(SUM(paid = 1 AND status <> 'cancelled'), 0) AS paidCount,
              COALESCE(SUM(CASE WHEN paid = 0 AND status <> 'cancelled' THEN total ELSE 0 END), 0) AS due,
              COALESCE(SUM(paid = 0 AND status <> 'cancelled'), 0) AS dueCount
       FROM print_orders`,
    ),
    run(
      `SELECT COALESCE(SUM(CASE WHEN status = 'active' THEN price ELSE 0 END), 0) AS paid,
              COALESCE(SUM(${PLAN_RUNNING}), 0) AS running,
              COALESCE(SUM(status = 'pending'), 0) AS pendingCount,
              COALESCE(SUM(CASE WHEN status = 'pending' THEN price ELSE 0 END), 0) AS pending
       FROM subscriptions`,
      [now, now],
    ),
  ]);
  const nums = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Number(v)]));
  return { print: nums(print), plans: nums(plans) };
}

// ---------- invitations ----------

const CHILDREN = ["guests", "rsvps", "wishes"];

/** Fills fields added after an invitation was saved, so old data keeps working. */
function toInvitation(row) {
  const inv = fromRow(T.invitations, row);
  inv.data = { ...EMPTY_V2, ...inv.data };
  inv.guests = [];
  inv.rsvps = [];
  inv.wishes = [];
  return inv;
}

/** Fills each invitation's guests, rsvps and wishes (in the order they were added). */
async function attachChildren(invs, conn) {
  if (!invs.length) return invs;
  const byId = new Map(invs.map((i) => [i.id, i]));
  for (const key of CHILDREN) {
    const list = await selectRows(T[key], "WHERE invitation_id IN (?) ORDER BY seq", [[...byId.keys()]], conn);
    // eslint-disable-next-line no-unused-vars
    for (const { invitationId, ...x } of list) byId.get(invitationId)[key].push(x);
  }
  return invs;
}

/** One invitation with its guests, RSVPs and wishes (`children: false` skips those). */
export async function getInvitation(slug, { children = true } = {}) {
  if (typeof slug !== "string") return null;
  const [row] = await run("SELECT * FROM invitations WHERE slug = ?", [slug]);
  if (!row) return null;
  const inv = toInvitation(row);
  return children ? (await attachChildren([inv]))[0] : inv;
}

/** Newest first. Without `children` the guests/rsvps/wishes arrays are left empty (use invitationStats). */
export async function listInvitations({ customerId, slugs, children = false } = {}) {
  const where = customerId ? "WHERE customer_id = ?" : slugs ? "WHERE slug IN (?)" : "";
  if (slugs && !slugs.length) return [];
  const list = (await run(`SELECT * FROM invitations ${where} ORDER BY created_at DESC`, customerId ? [customerId] : slugs ? [slugs] : [])).map(toInvitation);
  return children ? attachChildren(list) : list;
}

/** Per-invitation counts: RSVPs, people coming, guests on the list, wishes waiting for approval. */
export async function invitationStats(ids) {
  const stats = new Map(ids.map((id) => [id, { rsvps: 0, guestsComing: 0, guests: 0, pendingWishes: 0 }]));
  if (!ids.length) return stats;
  const [r, gs, w] = await Promise.all([
    run("SELECT invitation_id AS id, COUNT(*) AS n, COALESCE(SUM(CASE WHEN attending = 1 THEN guests ELSE 0 END), 0) AS coming FROM invitation_rsvps WHERE invitation_id IN (?) GROUP BY invitation_id", [ids]),
    run("SELECT invitation_id AS id, COUNT(*) AS n FROM invitation_guests WHERE invitation_id IN (?) GROUP BY invitation_id", [ids]),
    run("SELECT invitation_id AS id, COUNT(*) AS n FROM invitation_wishes WHERE invitation_id IN (?) AND approved = 0 GROUP BY invitation_id", [ids]),
  ]);
  for (const x of r) Object.assign(stats.get(x.id), { rsvps: Number(x.n), guestsComing: Number(x.coming) });
  for (const x of gs) stats.get(x.id).guests = Number(x.n);
  for (const x of w) stats.get(x.id).pendingWishes = Number(x.n);
  return stats;
}

/** How many invitations use each category / template: { [id]: count }. */
export async function invitationCountsBy(column) {
  if (column !== "category_id" && column !== "template_id") throw new Error("Unknown column");
  const list = await run(`SELECT ${column} AS k, COUNT(*) AS n FROM invitations GROUP BY ${column}`);
  return Object.fromEntries(list.map((x) => [x.k, Number(x.n)]));
}

/** Creates an invitation with a fresh unique slug. `build(slug)` returns the full invitation object. */
export async function createInvitation(build) {
  return transaction(async (conn) => {
    let slug = newSlug();
    while (await count("SELECT COUNT(*) AS n FROM invitations WHERE slug = ?", [slug], conn)) slug = newSlug();
    const inv = build(slug);
    await insertRows(T.invitations, [inv], conn);
    return inv;
  });
}

/**
 * Loads an invitation with its guests, RSVPs and wishes inside a transaction (row locked), lets `fn`
 * change it like a plain object, then saves only what changed. `fn` receives null if it doesn't exist.
 */
export async function withInvitation(slug, fn) {
  if (typeof slug !== "string") return fn(null);
  return transaction(async (conn) => {
    const [row] = await query("SELECT * FROM invitations WHERE slug = ? FOR UPDATE", [slug], conn);
    const inv = row ? (await attachChildren([toInvitation(row)], conn))[0] : null;
    const before = inv && structuredClone(inv);
    const result = await fn(inv);
    if (inv) await saveInvitation(before, inv, conn);
    return result;
  });
}

async function saveInvitation(before, inv, conn) {
  // eslint-disable-next-line no-unused-vars
  const main = ({ guests, rsvps, wishes, ...rest }) => JSON.stringify(rest);
  if (main(before) !== main(inv)) await updateRow(T.invitations, inv, conn);
  for (const key of CHILDREN) {
    const old = new Map(before[key].map((x) => [x.id, JSON.stringify(x)]));
    const kept = new Set();
    const added = [];
    for (const x of inv[key]) {
      kept.add(x.id);
      if (!old.has(x.id)) added.push({ ...x, invitationId: inv.id });
      else if (old.get(x.id) !== JSON.stringify(x)) await updateRow(T[key], { ...x, invitationId: inv.id }, conn);
    }
    const removed = [...old.keys()].filter((id) => !kept.has(id));
    if (removed.length) await query(`DELETE FROM ${T[key].name} WHERE id IN (?)`, [removed], conn);
    if (added.length) await insertRows(T[key], added, conn, 200);
  }
}

/** A guest opened the invitation page (with `guestCode`: their personal link). */
export async function recordInvitationView(slug, guestCode) {
  await run("UPDATE invitations SET views = views + 1 WHERE slug = ?", [slug]);
  if (typeof guestCode === "string" && guestCode) {
    await run(
      "UPDATE invitation_guests g JOIN invitations i ON i.id = g.invitation_id SET g.opened_at = ? WHERE i.slug = ? AND g.code = ? AND g.opened_at IS NULL",
      [new Date(), slug, guestCode],
    );
  }
}

/** Links invitations made before logging in to the account; each needs its edit token. Returns how many. */
export async function claimInvitations(customerId, items) {
  let n = 0;
  for (const it of items) {
    if (typeof it?.slug !== "string" || typeof it?.token !== "string") continue;
    const r = await run("UPDATE invitations SET customer_id = ? WHERE slug = ? AND edit_token = ? AND customer_id IS NULL", [customerId, it.slug, it.token]);
    n += r.affectedRows;
  }
  return n;
}

/** Admin: mark paid / unpaid, enable / disable. */
export async function setInvitationFlags(id, { paid, status }) {
  const fields = {};
  if (typeof paid === "boolean") fields.paid = paid;
  if (paid === false) fields.paidAt = null;
  if (status === "active" || status === "disabled") fields.status = status;
  await ready();
  if (!(await count("SELECT COUNT(*) AS n FROM invitations WHERE id = ?", [id]))) throw new Error("Not found");
  await updateFields(T.invitations, id, fields);
  // The day it was first marked paid is kept (shown to the customer as the purchase date).
  if (paid === true) await run("UPDATE invitations SET paid_at = COALESCE(paid_at, ?) WHERE id = ?", [new Date(), id]);
}

export async function deleteInvitation(id) {
  // Guests, RSVPs and wishes go with it (foreign key cascade).
  await run("DELETE FROM invitations WHERE id = ?", [id]);
}

export function toPublic(inv) {
  // eslint-disable-next-line no-unused-vars
  const { editToken, ...rest } = inv;
  return rest;
}

/** What a guest's browser may see: no tokens, owner or account details, payment, guest list, RSVPs or pending wishes. */
export function toGuestView(inv) {
  return {
    slug: inv.slug,
    templateId: inv.templateId,
    categoryId: inv.categoryId,
    status: inv.status,
    updatedAt: inv.updatedAt,
    data: { ...inv.data, passwordHash: inv.data.passwordHash ? "set" : "" },
    rsvps: [],
    guests: [],
    wishes: inv.wishes.filter((w) => w.approved).slice(-60).map(({ id, name, text, at }) => ({ id, name, text, at })),
  };
}
