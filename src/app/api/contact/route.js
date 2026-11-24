import { NextResponse } from "next/server";
import { newId, submitMessage } from "@/lib/db";
import { tooMany } from "@/lib/rateLimit";
import { str } from "@/lib/validate";

const MAX_UNREAD = 500;

/** Public contact form. Saved to the admin inbox (Admin → Contact page). */
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  // Honeypot: real visitors never see or fill this field.
  if (str(body.website, 100)) return NextResponse.json({ ok: true });
  const name = str(body.name, 80);
  const email = str(body.email, 120);
  const phone = str(body.phone, 30);
  const message = str(body.message, 2000);
  if (tooMany(req, "contact")) return NextResponse.json({ error: "busy" }, { status: 429 });
  if (!name) return NextResponse.json({ error: "name" }, { status: 400 });
  if (!email && !phone) return NextResponse.json({ error: "reach" }, { status: 400 });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "email" }, { status: 400 });
  if (message.length < 5) return NextResponse.json({ error: "message" }, { status: 400 });
  try {
    await submitMessage({ id: newId(), name, email, phone, subject: str(body.subject, 120), message, status: "new", createdAt: new Date().toISOString() }, MAX_UNREAD);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
