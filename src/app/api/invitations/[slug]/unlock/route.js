import { NextResponse } from "next/server";
import { getInvitation } from "@/lib/db";
import { hashPassword, unlockCookieName, unlockCookieValue } from "@/lib/owner";
import { clientIp, isLimited, limited, LIMITS } from "@/lib/rateLimit";
import { str } from "@/lib/validate";

export async function POST(req, { params }) {
  const { slug } = await params;
  const body = await req.json().catch(() => ({}));
  // Wrong passwords are limited per IP and per invitation, so a short family password can't be guessed by brute force.
  const keys = [[`unlock-ip:${clientIp(req)}`, LIMITS.unlockIp], [`unlock-inv:${slug}`, LIMITS.unlockInvite]];
  if (keys.some(([k, [max]]) => isLimited(k, max))) return NextResponse.json({ error: "Too many tries" }, { status: 429 });
  const inv = await getInvitation(slug, { children: false });
  if (!inv || !inv.data.passwordHash || hashPassword(slug, str(body.password, 60)) !== inv.data.passwordHash) {
    keys.forEach(([k, limit]) => limited(k, ...limit));
    await new Promise((r) => setTimeout(r, 500));
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(unlockCookieName(slug), unlockCookieValue(slug, inv.data.passwordHash), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    // "/" so the RSVP and wishes API can check it too (the name is per invitation).
    path: "/",
    maxAge: 60 * 60 * 24 * 60,
  });
  return res;
}
