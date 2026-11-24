import { NextResponse } from "next/server";
import { clearSession, normEmail, setSession, verifyPassword } from "@/lib/customerAuth";
import { findCustomerByEmail, updateCustomer } from "@/lib/db";
import { clientIp, isLimited, limited, LIMITS, resetLimit } from "@/lib/rateLimit";

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const email = normEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  // Failed tries are counted per IP and per account, so changing IP doesn't help guess one password.
  const keys = [`login-ip:${clientIp(req)}`, `login-email:${email}`];
  if (keys.some((k) => isLimited(k, LIMITS.login[0]))) return NextResponse.json({ error: "locked" }, { status: 429 });

  const c = await findCustomerByEmail(email);
  if (!c || !c.passwordHash || !verifyPassword(password, c.passwordHash)) {
    keys.forEach((k) => limited(k, ...LIMITS.login));
    await new Promise((r) => setTimeout(r, 500));
    return NextResponse.json({ error: c && !c.passwordHash ? "google" : "invalid" }, { status: 401 });
  }
  resetLimit(keys[1]);
  await updateCustomer(c.id, { lastLoginAt: new Date().toISOString() });
  const res = NextResponse.json({ ok: true });
  setSession(res, c.id);
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  clearSession(res);
  return res;
}
