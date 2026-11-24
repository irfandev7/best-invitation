import { NextResponse } from "next/server";
import { hashPassword, normEmail, setSession, validEmail } from "@/lib/customerAuth";
import { createCustomer, newId } from "@/lib/db";
import { tooMany } from "@/lib/rateLimit";
import { str } from "@/lib/validate";

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const name = str(body.name, 80);
  const email = normEmail(body.email);
  const phone = str(body.phone, 30);
  const password = typeof body.password === "string" ? body.password : "";
  if (tooMany(req, "register")) return NextResponse.json({ error: "busy" }, { status: 429 });
  if (!name) return NextResponse.json({ error: "name" }, { status: 400 });
  if (!validEmail(email)) return NextResponse.json({ error: "email" }, { status: 400 });
  if (password.length < 6 || password.length > 100) return NextResponse.json({ error: "password" }, { status: 400 });

  try {
    const now = new Date().toISOString();
    const customer = await createCustomer({ id: newId(), name, email, phone, passwordHash: hashPassword(password), googleId: "", avatar: "", createdAt: now, lastLoginAt: now });
    const res = NextResponse.json({ ok: true });
    setSession(res, customer.id);
    return res;
  } catch (e) {
    return NextResponse.json({ error: e.message === "exists" ? "exists" : "failed" }, { status: 400 });
  }
}
