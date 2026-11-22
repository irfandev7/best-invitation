import { NextResponse } from "next/server";
import { cleanImage } from "@/lib/clean";
import { getCustomer } from "@/lib/customerAuth";
import { mutate, newId } from "@/lib/db";
import { str } from "@/lib/validate";

const MAX_REFERENCE_IMAGES = 3;

/**
 * Customer asks the team for a change or help (optionally about one invitation),
 * or — with kind "design" — for a custom card design made just for them.
 */
export async function POST(req: Request) {
  const me = await getCustomer();
  if (!me) return NextResponse.json({ error: "auth" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const message = str(body.message, 1000);
  if (!message) return NextResponse.json({ error: "message" }, { status: 400 });
  const kind = body.kind === "design" ? "design" : "change";
  const images = kind === "design" && Array.isArray(body.images) ? body.images.map((v: unknown) => cleanImage(v)).filter(Boolean).slice(0, MAX_REFERENCE_IMAGES) : [];
  try {
    await mutate((db) => {
      const slug = kind === "change" ? str(body.invitationSlug, 20) : "";
      if (slug && !db.invitations.some((i) => i.slug === slug && i.customerId === me.id)) throw new Error("invitation");
      const categoryId = kind === "design" ? str(body.categoryId, 60) : "";
      if (categoryId && !db.categories.some((c) => c.id === categoryId)) throw new Error("category");
      if (db.requests.filter((r) => r.customerId === me.id && r.status === "open").length >= 20) throw new Error("limit");
      const now = new Date().toISOString();
      db.requests.push({
        id: newId(),
        customerId: me.id,
        invitationSlug: slug,
        message,
        status: "open",
        reply: "",
        createdAt: now,
        updatedAt: now,
        ...(kind === "design" ? { kind, categoryId: categoryId || undefined, images } : {}),
      });
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
