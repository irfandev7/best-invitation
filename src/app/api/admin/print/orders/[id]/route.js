import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { deletePrintOrder, getPrintOrder, updatePrintOrder } from "@/lib/db";
import { addDays, ORDER_STATUSES } from "@/lib/print";
import { orderSummary } from "@/lib/printServer";
import { str } from "@/lib/validate";

/** The whole order, with its design pictures and payment receipt. */
export async function GET(_req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const order = await getPrintOrder(id);
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(order);
}

const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v);

/** Body: any of { status, paid, dueDate, adminNote, tracking }. Confirming payment sets the delivery date if none is set. */
export async function PUT(req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const b = await req.json().catch(() => ({}));
  const saved = await updatePrintOrder(id, (o) => {
    const next = { ...o, updatedAt: new Date().toISOString() };
    if (b.status in ORDER_STATUSES) next.status = b.status;
    if (typeof b.paid === "boolean") next.paid = b.paid;
    if (typeof b.dueDate === "string") next.dueDate = isDate(b.dueDate) ? b.dueDate : "";
    if (typeof b.adminNote === "string") next.adminNote = str(b.adminNote, 1000);
    if (typeof b.tracking === "string") next.tracking = str(b.tracking, 250);
    if (next.paid && !o.paid && !next.dueDate) next.dueDate = addDays(new Date().toISOString().slice(0, 10), o.deliveryDays);
    return next;
  });
  if (!saved) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(orderSummary(saved));
}

export async function DELETE(_req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  await deletePrintOrder(id);
  return NextResponse.json({ ok: true });
}
