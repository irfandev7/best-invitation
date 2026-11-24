import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { cleanReviewAdmin, reviewError } from "@/lib/content";
import { deleteReview, updateReview } from "@/lib/db";

export async function PUT(req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    const review = await updateReview(id, (existing) => cleanReviewAdmin(body, existing));
    return NextResponse.json(review);
  } catch (e) {
    return NextResponse.json({ error: reviewError(e.message) }, { status: 400 });
  }
}

export async function DELETE(_req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  await deleteReview(id);
  return NextResponse.json({ ok: true });
}
