import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE = "bi_admin";

const isProd = process.env.NODE_ENV === "production";

/**
 * Signs every session cookie and unlock cookie. In production it must be a long random string —
 * with the public fallback anyone could forge an admin session — so until it is set, signing fails
 * and nobody can log in (the public website keeps working).
 */
export function appSecret() {
  const s = process.env.ADMIN_SECRET ?? "";
  if (s.length >= 16) return s;
  if (isProd) throw new Error("ADMIN_SECRET must be set to a random string of at least 16 characters.");
  return "dev-secret-change-me";
}

function sign(value) {
  return crypto.createHmac("sha256", appSecret()).update(value).digest("hex");
}

export function createSessionValue(email) {
  const payload = `${email}|${Date.now()}`;
  return `${Buffer.from(payload).toString("base64url")}.${sign(payload)}`;
}

export function verifySessionValue(value) {
  if (!value) return false;
  const [b64, sig] = value.split(".");
  if (!b64 || !sig) return false;
  const payload = Buffer.from(b64, "base64url").toString();
  const expected = sign(payload);
  if (expected.length !== sig.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return false;
  const issued = Number(payload.split("|")[1]);
  return Date.now() - issued < 1000 * 60 * 60 * 24 * 7; // 7 days
}

export async function isAdmin() {
  const store = await cookies();
  try {
    return verifySessionValue(store.get(ADMIN_COOKIE)?.value);
  } catch (e) {
    console.error(e.message);
    return false;
  }
}

/**
 * Call at the top of every admin page. The panel layout also checks, but Next.js can render a
 * page without re-running its layout (client navigations), so pages must not rely on it.
 */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export function checkCredentials(email, password) {
  const e = process.env.ADMIN_EMAIL || "admin@bestinvitation.com";
  const p = process.env.ADMIN_PASSWORD || "admin123";
  // The built-in demo login only works on a development machine.
  if (isProd && (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || p === "admin123")) {
    console.error("Admin login is disabled: set ADMIN_EMAIL and a strong ADMIN_PASSWORD.");
    return false;
  }
  return email.trim().toLowerCase() === e.toLowerCase() && password === p;
}
