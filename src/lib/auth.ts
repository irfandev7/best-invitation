import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "bi_admin";

function secret() {
  return process.env.ADMIN_SECRET || "dev-secret-change-me";
}

function sign(value: string) {
  return crypto.createHmac("sha256", secret()).update(value).digest("hex");
}

export function createSessionValue(email: string) {
  const payload = `${email}|${Date.now()}`;
  return `${Buffer.from(payload).toString("base64url")}.${sign(payload)}`;
}

export function verifySessionValue(value: string | undefined): boolean {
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
  return verifySessionValue(store.get(ADMIN_COOKIE)?.value);
}

export function checkCredentials(email: string, password: string) {
  const e = process.env.ADMIN_EMAIL || "admin@bestinvitation.com";
  const p = process.env.ADMIN_PASSWORD || "admin123";
  return email.trim().toLowerCase() === e.toLowerCase() && password === p;
}
