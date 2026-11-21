import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { readDB } from "./db";
import type { Customer } from "./types";

export const USER_COOKIE = "bi_user";
const SESSION_DAYS = 30;

const secret = () => (process.env.ADMIN_SECRET || "dev-secret-change-me") + ":customers";

// ---------- passwords (scrypt) ----------
export function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(password, salt, 64);
  const real = Buffer.from(hash, "hex");
  return real.length === test.length && crypto.timingSafeEqual(real, test);
}

// ---------- session cookie: "<id>.<issued>.<hmac>" ----------
function sign(v: string) {
  return crypto.createHmac("sha256", secret()).update(v).digest("base64url");
}

export function sessionValue(customerId: string) {
  const payload = `${customerId}.${Date.now()}`;
  return `${payload}.${sign(payload)}`;
}

function readSession(value: string | undefined): string | null {
  if (!value) return null;
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const [id, issued, sig] = parts;
  const expected = sign(`${id}.${issued}`);
  if (expected.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;
  if (Date.now() - Number(issued) > SESSION_DAYS * 86400_000) return null;
  return id;
}

export function setSession(res: NextResponse, customerId: string) {
  res.cookies.set(USER_COOKIE, sessionValue(customerId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export function clearSession(res: NextResponse) {
  res.cookies.set(USER_COOKIE, "", { path: "/", maxAge: 0 });
}

/** The logged-in customer, or null. */
export async function getCustomer(): Promise<Customer | null> {
  const id = readSession((await cookies()).get(USER_COOKIE)?.value);
  if (!id) return null;
  const db = await readDB();
  return db.customers.find((c) => c.id === id) ?? null;
}

/** Safe subset for the browser. */
export function publicCustomer(c: Customer) {
  return { id: c.id, name: c.name, email: c.email, phone: c.phone, avatar: c.avatar, hasPassword: !!c.passwordHash, google: !!c.googleId };
}
export type PublicCustomer = ReturnType<typeof publicCustomer>;

// ---------- simple login throttling (per IP + email) ----------
const attempts = new Map<string, { n: number; until: number }>();
export function tooManyAttempts(key: string) {
  const a = attempts.get(key);
  return !!a && a.n >= 8 && Date.now() < a.until;
}
export function noteFailure(key: string) {
  const a = attempts.get(key);
  const until = Date.now() + 15 * 60_000;
  attempts.set(key, a && Date.now() < a.until ? { n: a.n + 1, until } : { n: 1, until });
}
export function clearFailures(key: string) {
  attempts.delete(key);
}

export const normEmail = (e: unknown) => (typeof e === "string" ? e.trim().toLowerCase().slice(0, 120) : "");
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export function googleConfigured() {
  return !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}
