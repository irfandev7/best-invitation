import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { deleteCategory, updateCategory } from "@/lib/db";
import { cleanCategory } from "@/lib/clean";

export async function PUT(req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    const c = await updateCategory(id, (existing) => cleanCategory(body, existing));
    return NextResponse.json(c);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(_req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  try {
    await deleteCategory(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
