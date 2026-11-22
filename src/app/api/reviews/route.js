import { NextResponse } from "next/server";
import { cleanReviewInput } from "@/lib/content";
import { getCustomer } from "@/lib/customerAuth";
import { mutate, newId } from "@/lib/db";
import { str } from "@/lib/validate";

const MAX_PENDING = 200;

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
  const me = await getCustomer();
  try {
    await mutate((db) => {
      if (db.reviews.filter((r) => !r.approved).length >= MAX_PENDING) throw new Error("busy");
      if (me && db.reviews.filter((r) => r.customerId === me.id && !r.approved).length >= 3) throw new Error("limit");
      db.reviews.push({
        ...input,
        id: newId(),
        approved: false,
        featured: false,
        reply: "",
        source: "customer",
        customerId: me?.id,
        createdAt: new Date().toISOString(),
      });
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
