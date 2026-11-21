import { NextResponse } from "next/server";
import { getCustomer, hashPassword, verifyPassword } from "@/lib/customerAuth";
import { mutate } from "@/lib/db";
import { str } from "@/lib/validate";

/** Update name/phone, and optionally set or change the password. */
export async function PUT(req: Request) {
  const me = await getCustomer();
  if (!me) return NextResponse.json({ error: "auth" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const name = str(body.name, 80);
  if (!name) return NextResponse.json({ error: "name" }, { status: 400 });
  const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
  if (newPassword) {
    if (newPassword.length < 6 || newPassword.length > 100) return NextResponse.json({ error: "password" }, { status: 400 });
    // Changing an existing password requires the current one.
    if (me.passwordHash && !verifyPassword(String(body.currentPassword ?? ""), me.passwordHash)) {
      return NextResponse.json({ error: "current" }, { status: 400 });
    }
  }
  await mutate((db) => {
    const c = db.customers.find((x) => x.id === me.id);
    if (!c) return;
    c.name = name;
    c.phone = str(body.phone, 30);
    if (newPassword) c.passwordHash = hashPassword(newPassword);
  });
  return NextResponse.json({ ok: true });
}
