import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { updateRequest } from "@/lib/db";
import { str } from "@/lib/validate";

/** Admin replies to a customer's change request and/or marks it done. */
export async function PATCH(req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const ok = await updateRequest(id, (r) => {
    if (typeof body.reply === "string") r.reply = str(body.reply, 2000);
    if (body.status === "open" || body.status === "done") r.status = body.status;
    r.updatedAt = new Date().toISOString();
  });
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
