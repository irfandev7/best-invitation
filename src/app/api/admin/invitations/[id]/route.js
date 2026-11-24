import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { deleteInvitation, setInvitationFlags } from "@/lib/db";

export async function PATCH(req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    await setInvitationFlags(id, { paid: body.paid, status: body.status });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(_req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  await deleteInvitation(id);
  return NextResponse.json({ ok: true });
}
