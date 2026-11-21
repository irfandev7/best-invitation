import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { googleConfigured, setSession } from "@/lib/customerAuth";
import { mutate, newId } from "@/lib/db";
import { siteUrl } from "@/lib/utils";

/** Step 2 of Google login: Google sends the user back here with a one-time code. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const fail = (reason: string) => NextResponse.redirect(`${siteUrl()}/login?error=${reason}`);
  if (!googleConfigured()) return fail("google_not_configured");

  const store = await cookies();
  const state = store.get("bi_oauth_state")?.value;
  const next = store.get("bi_oauth_next")?.value || "/account";
  if (url.searchParams.get("error")) return fail("google_cancelled");
  if (!state || state !== url.searchParams.get("state")) return fail("google_state");
  const code = url.searchParams.get("code");
  if (!code) return fail("google_failed");

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${siteUrl()}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });
    const token = await tokenRes.json();
    if (!tokenRes.ok || !token.access_token) return fail("google_failed");

    const infoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${token.access_token}` } });
    const info = (await infoRes.json()) as { sub?: string; email?: string; email_verified?: boolean; name?: string; picture?: string };
    if (!infoRes.ok || !info.sub) return fail("google_failed");
    const email = (info.email ?? "").toLowerCase();

    const customer = await mutate((db) => {
      const now = new Date().toISOString();
      // Same Google account, or an existing account with the same verified email.
      let c = db.customers.find((x) => x.googleId === info.sub) ?? (info.email_verified ? db.customers.find((x) => x.email === email) : undefined);
      if (c) {
        c.googleId = info.sub!;
        c.avatar = info.picture ?? c.avatar;
        c.lastLoginAt = now;
        if (!c.name) c.name = info.name ?? "";
      } else {
        c = { id: newId(), name: info.name ?? email.split("@")[0], email, phone: "", passwordHash: "", googleId: info.sub!, avatar: info.picture ?? "", createdAt: now, lastLoginAt: now };
        db.customers.push(c);
      }
      return c;
    });

    const res = NextResponse.redirect(`${siteUrl()}${next}`);
    setSession(res, customer.id);
    res.cookies.set("bi_oauth_state", "", { path: "/", maxAge: 0 });
    res.cookies.set("bi_oauth_next", "", { path: "/", maxAge: 0 });
    return res;
  } catch {
    return fail("google_failed");
  }
}
