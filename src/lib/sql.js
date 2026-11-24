import "server-only";
import mysql from "mysql2/promise";

/**
 * MySQL / MariaDB connection pool and small helpers shared by db.js and analytics.js.
 * Configure with DATABASE_URL, e.g. mysql://user:password@localhost:3306/best_invitation
 */

// Kept on globalThis so dev hot-reloads reuse one pool.
const g = globalThis;

export function pool() {
  if (!g.__biPool) {
    const uri = process.env.DATABASE_URL;
    if (!uri) throw new Error("DATABASE_URL is not set. Add it to .env.local, e.g. DATABASE_URL=mysql://root:@localhost:3306/best_invitation");
    g.__biPool = mysql.createPool({
      uri,
      connectionLimit: Number(process.env.DB_POOL_SIZE) || 10,
      waitForConnections: true,
      charset: "utf8mb4",
      // DATETIME columns hold UTC; JS Dates are written and read as UTC.
      timezone: "Z",
      supportBigNumbers: true,
    });
  }
  return g.__biPool;
}

/** Runs one statement on the pool, or on `conn` inside a transaction. Returns rows / the result header. */
export async function query(sql, params = [], conn) {
  const [rows] = await (conn ?? pool()).query(sql, params);
  return rows;
}

export async function tx(fn) {
  const conn = await pool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (e) {
    await conn.rollback().catch(() => undefined);
    throw e;
  } finally {
    conn.release();
  }
}

export const isDuplicate = (e) => e?.code === "ER_DUP_ENTRY";

// ---------- object <-> row mapping ----------
// Each table is described once as [field, column?, type?]; the app keeps working with the
// same camelCase objects it used before, and these helpers translate to snake_case columns.

const snake = (s) => s.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);

const parseJson = (v) => (typeof v === "string" ? JSON.parse(v) : v);

const WRITE = {
  str: (v) => (v == null ? "" : String(v)),
  num: (v) => Number(v) || 0,
  bool: (v) => (v ? 1 : 0),
  json: (v) => (v === undefined ? null : JSON.stringify(v)),
  date: (v) => (v ? new Date(v) : null),
  /** Optional value: "" / undefined are stored as NULL. */
  opt: (v) => (v === undefined || v === "" ? null : v),
  /** Like opt, but read back as "" (unique columns where "" would clash, e.g. email). */
  optstr: (v) => (v === undefined || v === "" ? null : v),
};

const READ = {
  str: (v) => v ?? "",
  num: (v) => Number(v ?? 0),
  bool: (v) => !!v,
  // MariaDB returns JSON columns as text, MySQL 8 as parsed values.
  json: (v) => (v == null ? undefined : (parseJson(v) ?? undefined)),
  date: (v) => (v ? new Date(v).toISOString() : null),
  opt: (v) => v ?? undefined,
  optstr: (v) => v ?? "",
};

export function table(name, spec, key = "id") {
  const cols = spec.map(([field, column, type = "str"]) => ({ field, column: column || snake(field), type }));
  return { name, key, keyColumn: cols.find((c) => c.field === key)?.column ?? key, cols };
}

export function fromRow(t, row) {
  const o = {};
  for (const c of t.cols) {
    const v = READ[c.type](row[c.column]);
    if (v !== undefined) o[c.field] = v;
  }
  return o;
}

const toValues = (t, o) => t.cols.map((c) => WRITE[c.type](o[c.field]));

/** Inserts objects in chunks so one statement stays well below max_allowed_packet. */
export async function insertRows(t, objs, conn, chunk = 50) {
  const columns = t.cols.map((c) => `\`${c.column}\``).join(", ");
  for (let i = 0; i < objs.length; i += chunk) {
    const rows = objs.slice(i, i + chunk).map((o) => toValues(t, o));
    await query(`INSERT INTO \`${t.name}\` (${columns}) VALUES ?`, [rows], conn);
  }
}

export async function updateRow(t, o, conn) {
  const cols = t.cols.filter((c) => c.field !== t.key);
  const set = cols.map((c) => `\`${c.column}\` = ?`).join(", ");
  await query(`UPDATE \`${t.name}\` SET ${set} WHERE \`${t.keyColumn}\` = ?`, [...cols.map((c) => WRITE[c.type](o[c.field])), o[t.key]], conn);
}

/** Updates only the given fields of the row whose key is `key`. */
export async function updateFields(t, key, fields, conn) {
  const cols = t.cols.filter((c) => c.field in fields && c.field !== t.key);
  if (!cols.length) return { affectedRows: 0 };
  const set = cols.map((c) => `\`${c.column}\` = ?`).join(", ");
  return query(`UPDATE \`${t.name}\` SET ${set} WHERE \`${t.keyColumn}\` = ?`, [...cols.map((c) => WRITE[c.type](fields[c.field])), key], conn);
}

/** SELECT * with an optional trailing clause ("WHERE … ORDER BY …"), mapped to objects. */
export async function selectRows(t, clause = "", params = [], conn) {
  const rows = await query(`SELECT * FROM \`${t.name}\` ${clause}`, params, conn);
  return rows.map((r) => fromRow(t, r));
}
