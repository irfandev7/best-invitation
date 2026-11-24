import { NextResponse } from "next/server";
import { ADMIN_COOKIE, checkCredentials, createSessionValue } from "@/lib/auth";
import { clientIp, isLimited, limited, LIMITS } from "@/lib/rateLimit";

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const key = `admin-login:${clientIp(req)}`;
  if (isLimited(key, LIMITS.adminLogin[0])) return NextResponse.json({ error: "Too many failed attempts. Try again in 15 minutes." }, { status: 429 });
  if (!checkCredentials(String(body.email || ""), String(body.password || ""))) {
    limited(key, ...LIMITS.adminLogin);
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, createSessionValue(String(body.email)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
