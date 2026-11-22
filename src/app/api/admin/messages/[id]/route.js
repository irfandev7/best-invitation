import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { mutate } from "@/lib/db";

/** Mark a contact-form message as read / unread. */
export async function PUT(req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    const msg = await mutate((db) => {
      const m = db.messages.find((x) => x.id === id);
      if (!m) throw new Error("Not found");
      m.status = body.status === "read" ? "read" : "new";
      return m;
    });
    return NextResponse.json(msg);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(_req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  await mutate((db) => (db.messages = db.messages.filter((m) => m.id !== id)));
  return NextResponse.json({ ok: true });
}
