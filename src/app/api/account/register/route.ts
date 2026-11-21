import { NextResponse } from "next/server";
import { hashPassword, normEmail, setSession, validEmail } from "@/lib/customerAuth";
import { mutate, newId } from "@/lib/db";
import { str } from "@/lib/validate";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const name = str(body.name, 80);
  const email = normEmail(body.email);
  const phone = str(body.phone, 30);
  const password = typeof body.password === "string" ? body.password : "";
  if (!name) return NextResponse.json({ error: "name" }, { status: 400 });
  if (!validEmail(email)) return NextResponse.json({ error: "email" }, { status: 400 });
  if (password.length < 6 || password.length > 100) return NextResponse.json({ error: "password" }, { status: 400 });

  try {
    const customer = await mutate((db) => {
      if (db.customers.some((c) => c.email === email)) throw new Error("exists");
      const now = new Date().toISOString();
      const c = { id: newId(), name, email, phone, passwordHash: hashPassword(password), googleId: "", avatar: "", createdAt: now, lastLoginAt: now };
      db.customers.push(c);
      return c;
    });
    const res = NextResponse.json({ ok: true });
    setSession(res, customer.id);
    return res;
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message === "exists" ? "exists" : "failed" }, { status: 400 });
  }
}
