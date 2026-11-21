import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { mutate } from "@/lib/db";

/** Deletes a customer account and their requests. Their invitations keep working but are no longer linked. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  await mutate((db) => {
    db.customers = db.customers.filter((c) => c.id !== id);
    db.requests = db.requests.filter((r) => r.customerId !== id);
    db.invitations.forEach((i) => {
      if (i.customerId === id) delete i.customerId;
    });
  });
  return NextResponse.json({ ok: true });
}
