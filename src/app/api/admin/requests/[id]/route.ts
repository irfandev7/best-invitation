import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { mutate } from "@/lib/db";
import { str } from "@/lib/validate";

/** Admin replies to a customer's change request and/or marks it done. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const ok = await mutate((db) => {
    const r = db.requests.find((x) => x.id === id);
    if (!r) return false;
    if (typeof body.reply === "string") r.reply = str(body.reply, 2000);
    if (body.status === "open" || body.status === "done") r.status = body.status;
    r.updatedAt = new Date().toISOString();
    return true;
  });
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
