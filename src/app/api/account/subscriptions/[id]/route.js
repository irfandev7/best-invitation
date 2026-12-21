import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/customerAuth";
import { updateSubscription } from "@/lib/db";

/** The customer withdraws a plan request that the team hasn't confirmed yet. */
export async function DELETE(_req, { params }) {
  const me = await getCustomer();
  if (!me) return NextResponse.json({ error: "auth" }, { status: 401 });
  const { id } = await params;
  let allowed = false;
  const s = await updateSubscription(id, (cur) => {
    if (cur.customerId !== me.id || cur.status !== "pending") return cur;
    allowed = true;
    return { ...cur, status: "cancelled", updatedAt: new Date().toISOString() };
  });
  return s && allowed ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
