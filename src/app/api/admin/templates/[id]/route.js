import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { deleteTemplate, updateTemplate } from "@/lib/db";
import { cleanTemplate } from "@/lib/clean";

export async function PUT(req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    const t = await updateTemplate(id, (existing) => cleanTemplate(body, existing));
    return NextResponse.json(t);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(_req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  try {
    await deleteTemplate(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
