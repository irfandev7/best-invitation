import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { mutate } from "@/lib/db";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    await mutate((db) => {
      const inv = db.invitations.find((i) => i.id === id);
      if (!inv) throw new Error("Not found");
      if (typeof body.paid === "boolean") inv.paid = body.paid;
      if (body.status === "active" || body.status === "disabled") inv.status = body.status;
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  await mutate((db) => {
    db.invitations = db.invitations.filter((i) => i.id !== id);
  });
  return NextResponse.json({ ok: true });
}
