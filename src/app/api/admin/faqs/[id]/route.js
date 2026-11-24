import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { cleanFaq } from "@/lib/content";
import { deleteFaq, updateFaq } from "@/lib/db";

export async function PUT(req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    const faq = await updateFaq(id, (existing) => cleanFaq(body, existing));
    return NextResponse.json(faq);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(_req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  await deleteFaq(id);
  return NextResponse.json({ ok: true });
}
