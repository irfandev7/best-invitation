import { NextResponse } from "next/server";
import { recordInvitationView } from "@/lib/db";

export async function POST(req, { params }) {
  const { slug } = await params;
  const code = new URL(req.url).searchParams.get("g");
  await recordInvitationView(slug, code);
  return NextResponse.json({ ok: true });
}
