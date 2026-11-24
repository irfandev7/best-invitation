import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { deleteMessage, updateMessage } from "@/lib/db";

/** Mark a contact-form message as read / unread. */
export async function PUT(req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    const msg = await updateMessage(id, (m) => ({ ...m, status: body.status === "read" ? "read" : "new" }));
    return NextResponse.json(msg);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(_req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  await deleteMessage(id);
  return NextResponse.json({ ok: true });
}
