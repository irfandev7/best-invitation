import { NextResponse } from "next/server";
import { mutate } from "@/lib/db";

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const code = new URL(req.url).searchParams.get("g");
  await mutate((db) => {
    const inv = db.invitations.find((i) => i.slug === slug);
    if (!inv) return;
    inv.views += 1;
    const guest = code ? inv.guests.find((g) => g.code === code) : undefined;
    if (guest && !guest.openedAt) guest.openedAt = new Date().toISOString();
  });
  return NextResponse.json({ ok: true });
}
