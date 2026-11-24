import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { deleteCustomer } from "@/lib/db";

/** Deletes a customer account and their requests. Their invitations keep working but are no longer linked. */
export async function DELETE(_req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  await deleteCustomer(id);
  return NextResponse.json({ ok: true });
}
