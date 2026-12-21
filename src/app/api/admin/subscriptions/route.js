import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { addSubscription, getPlan, listCustomers, newId, nextPlanStart } from "@/lib/db";
import { addPeriod } from "@/lib/plans";
import { str } from "@/lib/validate";

const when = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? new Date(`${v}T00:00:00Z`).toISOString() : "");

/** Admin gives a customer a plan directly (paid in cash, a gift, …). Body: { customerId, planId, startsAt?, expiresAt?, adminNote? }. */
export async function POST(req) {
  const denied = await guard();
  if (denied) return denied;
  const b = await req.json().catch(() => ({}));
  const plan = typeof b.planId === "string" ? await getPlan(b.planId) : null;
  if (!plan) return NextResponse.json({ error: "Choose a plan." }, { status: 400 });
  const customer = (await listCustomers()).find((c) => c.id === b.customerId);
  if (!customer) return NextResponse.json({ error: "Choose a customer." }, { status: 400 });
  const startsAt = when(b.startsAt) || (await nextPlanStart(customer.id));
  const expiresAt = when(b.expiresAt) || addPeriod(startsAt, plan.period);
  if (expiresAt <= startsAt) return NextResponse.json({ error: "The expiry date must be after the start date." }, { status: 400 });
  const now = new Date().toISOString();
  const s = {
    id: newId(),
    customerId: customer.id,
    planId: plan.id,
    planName: plan.name,
    planNameUr: plan.nameUr,
    period: plan.period,
    price: plan.price,
    status: "active",
    paymentMethod: "",
    paymentRef: "",
    startsAt,
    expiresAt,
    adminNote: str(b.adminNote, 600),
    createdAt: now,
    updatedAt: now,
  };
  await addSubscription(s);
  return NextResponse.json({ ok: true, subscription: s });
}
