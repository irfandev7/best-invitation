import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { listPrintProducts, updateSiteContent } from "@/lib/db";
import { cleanCategories, isBuiltInCategory, mergeCategories } from "@/lib/printCategories";

/** Body: { categories: [...] } — the whole list, in order. Returns the merged list. */
export async function PUT(req) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  const next = cleanCategories(body.categories);
  // Built-in categories can be hidden but not removed; a custom one can only go once it has no products.
  const products = await listPrintProducts({ includeHidden: true });
  const kept = new Set(next.map((c) => c.id));
  const removedInUse = [...new Set(products.map((p) => p.kind))].find((k) => !kept.has(k) && !isBuiltInCategory(k));
  if (removedInUse) return NextResponse.json({ error: "That category still has products. Move or delete them first." }, { status: 400 });
  const slugs = mergeCategories(next).map((c) => c.slug);
  if (new Set(slugs).size !== slugs.length) return NextResponse.json({ error: "Two categories have the same page address." }, { status: 400 });
  const saved = await updateSiteContent("printCategories", () => next);
  return NextResponse.json({ categories: mergeCategories(saved) });
}
