import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/customerAuth";
import { getPlan, newId, requestSubscription } from "@/lib/db";
import { PAYMENT_METHODS } from "@/lib/print";
import { tooMany } from "@/lib/rateLimit";
import { str } from "@/lib/validate";

/**
 * The customer asks for a plan after paying for it. It waits as "pending" until the team checks the
 * payment and switches it on (Admin → Plans), which sets the start and expiry dates.
 * Body: { planId, paymentMethod, paymentRef }.
 */
export async function POST(req) {
  const me = await getCustomer();
  if (!me) return NextResponse.json({ error: "auth" }, { status: 401 });
  if (tooMany(req, "subscribe")) return NextResponse.json({ error: "limit" }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const plan = typeof body.planId === "string" ? await getPlan(body.planId) : null;
  if (!plan || !plan.active) return NextResponse.json({ error: "plan" }, { status: 400 });
  const paymentMethod = PAYMENT_METHODS[body.paymentMethod] ? body.paymentMethod : "";
  const paymentRef = str(body.paymentRef, 120);
  if (plan.price > 0 && (!paymentMethod || !paymentRef)) return NextResponse.json({ error: "payment" }, { status: 400 });
  const now = new Date().toISOString();
  try {
    await requestSubscription({
      id: newId(),
      customerId: me.id,
      planId: plan.id,
      planName: plan.name,
      planNameUr: plan.nameUr,
      period: plan.period,
      price: plan.price,
      status: "pending",
      paymentMethod,
      paymentRef,
      startsAt: null,
      expiresAt: null,
      adminNote: "",
      createdAt: now,
      updatedAt: now,
    });
  } catch (e) {
    if (e.message === "pending") return NextResponse.json({ error: "pending" }, { status: 409 });
    throw e;
  }
  return NextResponse.json({ ok: true });
}
