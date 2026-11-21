import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/customerAuth";
import { mutate } from "@/lib/db";

/**
 * Adds invitations created on this device (before logging in) to the account.
 * Each one must come with its edit token, proving the visitor owns it.
 */
export async function POST(req: Request) {
  const me = await getCustomer();
  if (!me) return NextResponse.json({ error: "auth" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const items: { slug?: unknown; token?: unknown }[] = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
  const claimed = await mutate((db) => {
    let n = 0;
    for (const it of items) {
      const inv = db.invitations.find((i) => i.slug === it.slug && i.editToken === it.token);
      if (inv && !inv.customerId) {
        inv.customerId = me.id;
        n++;
      }
    }
    return n;
  });
  return NextResponse.json({ claimed });
}
