import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { cleanReviewAdmin, reviewError } from "@/lib/content";
import { mutate, newId } from "@/lib/db";

/** Admin adds a review they received elsewhere (WhatsApp, Facebook…). */
export async function POST(req) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  try {
    const review = await mutate((db) => {
      const r = { ...cleanReviewAdmin(body), id: newId(), source: "admin", createdAt: new Date().toISOString() };
      db.reviews.push(r);
      return r;
    });
    return NextResponse.json(review);
  } catch (e) {
    return NextResponse.json({ error: reviewError(e.message) }, { status: 400 });
  }
}
