import { NextResponse } from "next/server";
import { cleanReviewInput } from "@/lib/content";
import { getCustomer } from "@/lib/customerAuth";
import { newId, submitReview } from "@/lib/db";
import { tooMany } from "@/lib/rateLimit";
import { str } from "@/lib/validate";

const MAX_PENDING = 200;
const MAX_PENDING_PER_CUSTOMER = 3;

/** A visitor writes a review. It stays hidden until the admin approves it. */
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  if (str(body.website, 100)) return NextResponse.json({ ok: true }); // honeypot
  let input;
  try {
    input = cleanReviewInput(body);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
  if (tooMany(req, "review")) return NextResponse.json({ error: "busy" }, { status: 429 });
  const me = await getCustomer();
  try {
    await submitReview(
      { ...input, id: newId(), approved: false, featured: false, reply: "", source: "customer", customerId: me?.id, createdAt: new Date().toISOString() },
      MAX_PENDING,
      MAX_PENDING_PER_CUSTOMER,
    );
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
