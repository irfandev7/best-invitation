import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { deleteMedia, deletePrintProduct, getPrintCategories, getPrintProduct, updatePrintProduct } from "@/lib/db";
import { cleanProduct } from "@/lib/print";
import { mediaIds } from "@/lib/printMedia";

export async function PUT(req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const before = await getPrintProduct(id);
  if (body.kind !== undefined && !(await getPrintCategories({ includeHidden: true })).some((c) => c.id === body.kind))
    return NextResponse.json({ error: "Choose a category" }, { status: 400 });
  try {
    // A plain { active } toggles visibility without resending the whole product.
    const saved = await updatePrintProduct(id, (cur) =>
      Object.keys(body).length === 1 && typeof body.active === "boolean" ? { ...cur, active: body.active } : cleanProduct(body, cur),
    );
    if (!saved) return NextResponse.json({ error: "Not found" }, { status: 404 });
    // Files the product no longer uses (a replaced or removed design).
    if (before) await deleteMedia(mediaIds(before.media).filter((m) => !mediaIds(saved.media).includes(m)));
    return NextResponse.json(saved);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

/** Past orders keep the product's name, so a product can be deleted safely. */
export async function DELETE(_req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const product = await getPrintProduct(id);
  await deletePrintProduct(id);
  if (product) await deleteMedia(mediaIds(product.media));
  return NextResponse.json({ ok: true });
}
