import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { cleanReviewAdmin, reviewError } from "@/lib/content";
import { mutate } from "@/lib/db";

export async function PUT(req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    const review = await mutate((db) => {
      const i = db.reviews.findIndex((r) => r.id === id);
      if (i < 0) throw new Error("Not found");
      db.reviews[i] = cleanReviewAdmin(body, db.reviews[i]);
      return db.reviews[i];
    });
    return NextResponse.json(review);
  } catch (e) {
    return NextResponse.json({ error: reviewError(e.message) }, { status: 400 });
  }
}

export async function DELETE(_req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  await mutate((db) => (db.reviews = db.reviews.filter((r) => r.id !== id)));
  return NextResponse.json({ ok: true });
}
