import crypto from "crypto";
import { NextResponse } from "next/server";
import { googleConfigured } from "@/lib/customerAuth";
import { siteUrl } from "@/lib/utils";

/** Step 1 of Google login: send the user to Google's consent screen. */
export async function GET(req: Request) {
  const next = new URL(req.url).searchParams.get("next") || "/account";
  if (!googleConfigured()) return NextResponse.redirect(`${siteUrl()}/login?error=google_not_configured`);

  const state = crypto.randomBytes(16).toString("hex");
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: `${siteUrl()}/api/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  const res = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
  const cookie = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: 600 };
  res.cookies.set("bi_oauth_state", state, cookie);
  res.cookies.set("bi_oauth_next", next.startsWith("/") && !next.startsWith("//") ? next : "/account", cookie);
  return res;
}
