import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { deleteVisitor } from "@/lib/analytics";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;
  await deleteVisitor((await params).id);
  return NextResponse.json({ ok: true });
}
