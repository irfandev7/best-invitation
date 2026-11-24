import { NextResponse } from "next/server";
import { cleanImage } from "@/lib/clean";
import { getCustomer } from "@/lib/customerAuth";
import { newId, submitRequest } from "@/lib/db";
import { str } from "@/lib/validate";

const MAX_REFERENCE_IMAGES = 3;
const MAX_OPEN_REQUESTS = 20;

/**
 * Customer asks the team for a change or help (optionally about one invitation),
 * or — with kind "design" — for a custom card design made just for them.
 */
export async function POST(req) {
  const me = await getCustomer();
  if (!me) return NextResponse.json({ error: "auth" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const message = str(body.message, 1000);
  if (!message) return NextResponse.json({ error: "message" }, { status: 400 });
  const kind = body.kind === "design" ? "design" : "change";
  const images = kind === "design" && Array.isArray(body.images) ? body.images.map((v) => cleanImage(v)).filter(Boolean).slice(0, MAX_REFERENCE_IMAGES) : [];
  try {
    const now = new Date().toISOString();
    const categoryId = kind === "design" ? str(body.categoryId, 60) : "";
    await submitRequest(
      {
        id: newId(),
        customerId: me.id,
        kind,
        invitationSlug: kind === "change" ? str(body.invitationSlug, 20) : "",
        categoryId: categoryId || undefined,
        message,
        status: "open",
        reply: "",
        images: kind === "design" ? images : undefined,
        createdAt: now,
        updatedAt: now,
      },
      MAX_OPEN_REQUESTS,
    );
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
