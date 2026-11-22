import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { customAlphabet } from "nanoid";
import { buildSeed, CATEGORY_UR, SEED_VERSION, V5_CATEGORY_IDS, V6_CATEGORY_IDS } from "./seed";
import type { Category, DB, Invitation, PublicInvitation, Template } from "./types";
import { EMPTY_V2 } from "./utils";

/**
 * Simple JSON-file database. Good for development and small deployments on a
 * VPS. For serverless hosting (Vercel), swap these functions for a real DB
 * (MongoDB / Postgres) — the rest of the app only talks to this module.
 */
const DB_PATH = path.join(process.cwd(), "data", "db.json");

// Kept on globalThis so dev hot-reloads share one in-memory copy.
const g = globalThis as unknown as { __biDb?: Promise<DB>; __biChain?: Promise<void> };
let writeChain: Promise<void> = g.__biChain ?? Promise.resolve();

/** Number of built-in templates that shipped with each catalogue version. */
const SEED_COUNTS: Record<number, number> = { 1: 40, 2: 80, 3: 101, 4: 101, 5: 204, 6: 267, 7: 767 };
/** Categories that first shipped in catalogue v3. */
const V3_CATEGORY_IDS = ["full-wedding", "bismillah-ameen", "quran-khwani", "bridal-shower", "milad", "hajj-umrah", "dinner-dawat"];

/** Fills fields added after an invitation was saved, so old data keeps working. */
function normalizeInvitation(inv: Invitation) {
  inv.data = { ...EMPTY_V2, ...inv.data };
  inv.guests ??= [];
  inv.wishes ??= [];
  inv.rsvps ??= [];
}

/**
 * Adds built-in templates/categories introduced after this DB's catalogue version.
 * Items the admin deleted from older versions are not brought back.
 */
function migrate(db: DB): boolean {
  const version = db.seedVersion ?? 1;
  if (version >= SEED_VERSION) return false;
  const seed = buildSeed();
  const existing = new Set(db.templates.map((t) => t.id));
  db.templates.push(...seed.templates.slice(SEED_COUNTS[version] ?? 0).filter((t) => !existing.has(t.id)));
  if (version < 3) {
    const cats = new Set(db.categories.map((c) => c.id));
    db.categories.push(...seed.categories.filter((c) => V3_CATEGORY_IDS.includes(c.id) && !cats.has(c.id)));
    const mehndi = db.categories.find((c) => c.id === "mehndi");
    if (mehndi && mehndi.name === "Mehndi") mehndi.name = "Mehndi & Mayun";
    db.invitations.forEach(normalizeInvitation);
  }
  if (version < 4) {
    // v4: Urdu names for built-in events.
    db.categories.forEach((c) => {
      const ur = CATEGORY_UR[c.id];
      if (ur && !c.nameUr) [c.nameUr, c.taglineUr] = ur;
    });
    db.invitations.forEach(normalizeInvitation);
  }
  if (version < 5) {
    // v5: new events (Dholki, Rukhsati, Qawwali, Grand Opening, Farewell, Reunion, Retirement, Gender Reveal).
    const cats = new Set(db.categories.map((c) => c.id));
    db.categories.push(...seed.categories.filter((c) => V5_CATEGORY_IDS.includes(c.id) && !cats.has(c.id)));
  }
  if (version < 6) {
    // v6: festivals & holidays (Christmas, New Year, Diwali, Holi, Easter, Basant…) and more.
    const cats = new Set(db.categories.map((c) => c.id));
    db.categories.push(...seed.categories.filter((c) => V6_CATEGORY_IDS.includes(c.id) && !cats.has(c.id)));
  }
  db.seedVersion = SEED_VERSION;
  return true;
}

function load(): Promise<DB> {
  if (!g.__biDb) {
    g.__biDb = (async () => {
      let raw: string;
      try {
        raw = await fs.readFile(DB_PATH, "utf8");
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
        const seed = buildSeed();
        await persist(seed);
        return seed;
      }
      const db = JSON.parse(raw) as DB;
      db.customers ??= [];
      db.requests ??= [];
      return db;
    })();
    g.__biDb.catch(() => (g.__biDb = undefined));
  }
  // Also runs on an already-cached copy, so a running dev server picks up new designs.
  return g.__biDb.then(async (db) => {
    // Collections added later (also covers a copy already cached by a running server).
    db.customers ??= [];
    db.requests ??= [];
    if (migrate(db)) await persist(db);
    return db;
  });
}

async function persist(db: DB) {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  const tmp = `${DB_PATH}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, DB_PATH);
}

/** Serialised read-modify-write so concurrent requests don't clobber each other. */
export async function mutate<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  let result!: T;
  const run = writeChain.then(async () => {
    const db = await load();
    result = await fn(db);
    await persist(db);
  });
  writeChain = g.__biChain = run.catch(() => undefined);
  await run;
  return result;
}

export async function readDB(): Promise<DB> {
  return load();
}

export const newId = customAlphabet("0123456789abcdefghijklmnopqrstuvwxyz", 10);
export const newSlug = customAlphabet("abcdefghjkmnpqrstuvwxyz23456789", 8);
export const newToken = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789", 24);

export async function getCategories(includeInactive = false): Promise<Category[]> {
  const db = await load();
  return db.categories
    .filter((c) => includeInactive || c.active)
    .sort((a, b) => a.order - b.order);
}

export async function getCategory(slug: string) {
  const db = await load();
  return db.categories.find((c) => c.slug === slug || c.id === slug) ?? null;
}

/** Public templates are visible to everyone; private custom designs only to their customer. */
export const visibleTo = (t: Template, customerId?: string | null) => !t.customerId || t.customerId === customerId;

/**
 * Templates for listings. Private custom designs are left out unless `customerId`
 * is their owner (pass the logged-in customer / invitation owner).
 */
export async function getTemplates(
  opts: { categoryId?: string; includeInactive?: boolean; customerId?: string | null } = {},
): Promise<Template[]> {
  const db = await load();
  return db.templates.filter(
    (t) =>
      (opts.includeInactive || t.active) &&
      visibleTo(t, opts.customerId) &&
      (!opts.categoryId || t.categoryIds.includes(opts.categoryId)),
  );
}

export async function getTemplate(id: string) {
  const db = await load();
  return db.templates.find((t) => t.id === id) ?? null;
}

export async function getSettings() {
  return (await load()).settings;
}

export function toPublic(inv: Invitation): PublicInvitation {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { editToken, ...rest } = inv;
  return rest;
}

/** What a guest's browser may see: no tokens, owner details, guest list, RSVPs or pending wishes. */
export function toGuestView(inv: Invitation): PublicInvitation {
  return {
    ...toPublic(inv),
    ownerPhone: "",
    data: { ...inv.data, passwordHash: inv.data.passwordHash ? "set" : "" },
    rsvps: [],
    guests: [],
    wishes: inv.wishes.filter((w) => w.approved).slice(-60),
  };
}

export async function getInvitation(slug: string) {
  const db = await load();
  return db.invitations.find((i) => i.slug === slug) ?? null;
}
