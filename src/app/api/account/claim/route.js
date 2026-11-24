import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/customerAuth";
import { claimInvitations } from "@/lib/db";

/**
 * Adds invitations created on this device (before logging in) to the account.
 * Each one must come with its edit token, proving the visitor owns it.
 */
export async function POST(req) {
  const me = await getCustomer();
  if (!me) return NextResponse.json({ error: "auth" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const items = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
  const claimed = await claimInvitations(me.id, items);
  return NextResponse.json({ claimed });
}
