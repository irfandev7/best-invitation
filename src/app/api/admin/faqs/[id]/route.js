import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { cleanFaq } from "@/lib/content";
import { mutate } from "@/lib/db";

export async function PUT(req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    const faq = await mutate((db) => {
      const i = db.faqs.findIndex((f) => f.id === id);
      if (i < 0) throw new Error("Not found");
      db.faqs[i] = cleanFaq(body, db.faqs[i]);
      return db.faqs[i];
    });
    return NextResponse.json(faq);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(_req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  await mutate((db) => (db.faqs = db.faqs.filter((f) => f.id !== id)));
  return NextResponse.json({ ok: true });
}
