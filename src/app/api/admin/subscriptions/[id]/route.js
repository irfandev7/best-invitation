import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { deleteSubscription, nextPlanStart, updateSubscription } from "@/lib/db";
import { addPeriod } from "@/lib/plans";
import { str } from "@/lib/validate";

const when = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? new Date(`${v}T00:00:00Z`).toISOString() : "");

/**
 * Admin: { action: "activate" | "reject" | "cancel" | "dates" | "note", startsAt?, expiresAt?, adminNote? }.
 * Activating starts the plan now (or when the customer's current paid time ends) unless dates are given.
 */
export async function PATCH(req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const b = await req.json().catch(() => ({}));
  let error = "";
  let start = "";
  const s = await updateSubscription(id, async (cur) => {
    const next = { ...cur, updatedAt: new Date().toISOString() };
    if (typeof b.adminNote === "string") next.adminNote = str(b.adminNote, 600);
    if (b.action === "activate" || b.action === "dates") {
      start = when(b.startsAt) || (b.action === "dates" && cur.startsAt) || (await nextPlanStart(cur.customerId, cur.id));
      next.startsAt = start;
      next.expiresAt = when(b.expiresAt) || (b.action === "dates" && !b.startsAt && cur.expiresAt) || addPeriod(start, cur.period);
      if (next.expiresAt <= next.startsAt) error = "The expiry date must be after the start date.";
      next.status = "active";
    } else if (b.action === "reject") next.status = "rejected";
    else if (b.action === "cancel") next.status = "cancelled";
    return error ? cur : next;
  });
  if (!s) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (error) return NextResponse.json({ error }, { status: 400 });
  return NextResponse.json({ ok: true, subscription: s });
}

export async function DELETE(_req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  await deleteSubscription(id);
  return NextResponse.json({ ok: true });
}
