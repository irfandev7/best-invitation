import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { createPrintProduct, getPrintCategories, setPrintProductsActive } from "@/lib/db";
import { cleanProduct } from "@/lib/print";

export async function POST(req) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  if (!(await knownCategory(body.kind))) return NextResponse.json({ error: "Choose a category" }, { status: 400 });
  try {
    return NextResponse.json(await createPrintProduct(cleanProduct(body)));
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

const knownCategory = async (kind) => (await getPrintCategories({ includeHidden: true })).some((c) => c.id === kind);

/** Body: { ids: string[], active: boolean } — shows or hides many products at once. */
export async function PUT(req) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  const ids = Array.isArray(body.ids) ? body.ids.filter((x) => typeof x === "string").slice(0, 1000) : [];
  if (typeof body.active !== "boolean" || !ids.length) return NextResponse.json({ error: "Nothing to change" }, { status: 400 });
  return NextResponse.json({ changed: await setPrintProductsActive(ids, body.active) });
}
