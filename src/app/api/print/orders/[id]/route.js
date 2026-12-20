import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/customerAuth";
import { getPrintOrder, updatePrintOrder } from "@/lib/db";
import { cleanMethod, cleanUpload } from "@/lib/printServer";
import { tooMany } from "@/lib/rateLimit";
import { str } from "@/lib/validate";

/**
 * The customer's own order. `{ action: "pay", paymentMethod, paymentRef, paymentProof }` sends payment
 * details for checking; `{ action: "cancel" }` cancels an order that hasn't been paid.
 */
export async function PUT(req, { params }) {
  const me = await getCustomer();
  if (!me) return NextResponse.json({ error: "auth" }, { status: 401 });
  const { id } = await params;
  const order = await getPrintOrder(id);
  if (!order || order.customerId !== me.id) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  const b = await req.json().catch(() => ({}));

  if (b.action === "pay") {
    if (tooMany(req, "printPayment")) return NextResponse.json({ error: "Too many attempts — please try again later." }, { status: 429 });
    const paymentRef = str(b.paymentRef, 100);
    const paymentProof = cleanUpload(b.paymentProof);
    if (!paymentRef && !paymentProof) return NextResponse.json({ error: "Add the transaction ID or a receipt screenshot." }, { status: 400 });
    const saved = await updatePrintOrder(id, (o) => {
      if (o.paid || !["awaiting_payment", "payment_review"].includes(o.status)) throw new Error("state");
      return { ...o, paymentMethod: cleanMethod(b.paymentMethod), paymentRef, paymentProof: paymentProof || o.paymentProof, status: "payment_review", updatedAt: new Date().toISOString() };
    }).catch((e) => (e.message === "state" ? "state" : Promise.reject(e)));
    if (saved === "state") return NextResponse.json({ error: "This order's payment is already confirmed." }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (b.action === "cancel") {
    const saved = await updatePrintOrder(id, (o) => {
      if (o.status !== "awaiting_payment") throw new Error("state");
      return { ...o, status: "cancelled", updatedAt: new Date().toISOString() };
    }).catch((e) => (e.message === "state" ? "state" : Promise.reject(e)));
    if (saved === "state") return NextResponse.json({ error: "Only an unpaid order can be cancelled here — message us on WhatsApp." }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
