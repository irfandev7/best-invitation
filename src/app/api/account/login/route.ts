import { NextResponse } from "next/server";
import { clearFailures, clearSession, noteFailure, normEmail, setSession, tooManyAttempts, verifyPassword } from "@/lib/customerAuth";
import { mutate, readDB } from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = normEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  const key = `${req.headers.get("x-forwarded-for") ?? "local"}|${email}`;
  if (tooManyAttempts(key)) return NextResponse.json({ error: "locked" }, { status: 429 });

  const db = await readDB();
  const c = db.customers.find((x) => x.email === email);
  if (!c || !c.passwordHash || !verifyPassword(password, c.passwordHash)) {
    noteFailure(key);
    await new Promise((r) => setTimeout(r, 500));
    return NextResponse.json({ error: c && !c.passwordHash ? "google" : "invalid" }, { status: 401 });
  }
  clearFailures(key);
  await mutate((d) => {
    const x = d.customers.find((y) => y.id === c.id);
    if (x) x.lastLoginAt = new Date().toISOString();
  });
  const res = NextResponse.json({ ok: true });
  setSession(res, c.id);
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  clearSession(res);
  return res;
}
