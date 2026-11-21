import { NextResponse } from "next/server";
import { getInvitation } from "@/lib/db";
import { hashPassword, unlockCookieName, unlockCookieValue } from "@/lib/owner";
import { str } from "@/lib/validate";

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const body = await req.json().catch(() => ({}));
  const inv = await getInvitation(slug);
  if (!inv || !inv.data.passwordHash || hashPassword(slug, str(body.password, 60)) !== inv.data.passwordHash) {
    await new Promise((r) => setTimeout(r, 500));
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(unlockCookieName(slug), unlockCookieValue(slug, inv.data.passwordHash), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: `/i/${slug}`,
    maxAge: 60 * 60 * 24 * 60,
  });
  return res;
}
