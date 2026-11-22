import { NextResponse } from "next/server";
import { getInvitation } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Tiny check that open guest pages poll, so edits show up within seconds. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const inv = await getInvitation(slug);
  if (!inv) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ v: inv.updatedAt, status: inv.status, paid: inv.paid }, { headers: { "Cache-Control": "no-store" } });
}
