import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";
import { appSecret } from "./auth";
import { getCustomerById } from "./db";

export const USER_COOKIE = "bi_user";
const SESSION_DAYS = 30;

const secret = () => appSecret() + ":customers";

// ---------- passwords (scrypt) ----------
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(password, salt, 64);
  const real = Buffer.from(hash, "hex");
  return real.length === test.length && crypto.timingSafeEqual(real, test);
}

// ---------- session cookie: "<id>.<issued>.<hmac>" ----------
function sign(v) {
  return crypto.createHmac("sha256", secret()).update(v).digest("base64url");
}

export function sessionValue(customerId) {
  const payload = `${customerId}.${Date.now()}`;
  return `${payload}.${sign(payload)}`;
}

function readSession(value) {
  if (!value) return null;
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const [id, issued, sig] = parts;
  let expected;
  try {
    expected = sign(`${id}.${issued}`);
  } catch (e) {
    console.error(e.message); // ADMIN_SECRET missing in production: nobody is logged in.
    return null;
  }
  if (expected.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;
  if (Date.now() - Number(issued) > SESSION_DAYS * 86400_000) return null;
  return id;
}

export function setSession(res, customerId) {
  res.cookies.set(USER_COOKIE, sessionValue(customerId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export function clearSession(res) {
  res.cookies.set(USER_COOKIE, "", { path: "/", maxAge: 0 });
}

/** The logged-in customer, or null. */
export async function getCustomer() {
  const id = readSession((await cookies()).get(USER_COOKIE)?.value);
  return id ? getCustomerById(id) : null;
}

/** Safe subset for the browser. */
export function publicCustomer(c) {
  return { id: c.id, name: c.name, email: c.email, phone: c.phone, avatar: c.avatar, hasPassword: !!c.passwordHash, google: !!c.googleId };
}

export const normEmail = (e) => (typeof e === "string" ? e.trim().toLowerCase().slice(0, 120) : "");
export const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export function googleConfigured() {
  return !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}
