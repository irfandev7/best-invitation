import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/customerAuth";
import { mutate, newId } from "@/lib/db";
import { str } from "@/lib/validate";

/** Customer asks the team for a change or help (optionally about one invitation). */
export async function POST(req: Request) {
  const me = await getCustomer();
  if (!me) return NextResponse.json({ error: "auth" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const message = str(body.message, 1000);
  if (!message) return NextResponse.json({ error: "message" }, { status: 400 });
  try {
    await mutate((db) => {
      const slug = str(body.invitationSlug, 20);
      if (slug && !db.invitations.some((i) => i.slug === slug && i.customerId === me.id)) throw new Error("invitation");
      if (db.requests.filter((r) => r.customerId === me.id && r.status === "open").length >= 20) throw new Error("limit");
      const now = new Date().toISOString();
      db.requests.push({ id: newId(), customerId: me.id, invitationSlug: slug, message, status: "open", reply: "", createdAt: now, updatedAt: now });
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
