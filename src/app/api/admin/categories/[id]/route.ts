import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { mutate } from "@/lib/db";
import { cleanCategory } from "@/lib/clean";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    const c = await mutate((db) => {
      const i = db.categories.findIndex((x) => x.id === id);
      if (i < 0) throw new Error("Not found");
      db.categories[i] = cleanCategory(body, db.categories[i]);
      return db.categories[i];
    });
    return NextResponse.json(c);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  try {
    await mutate((db) => {
      if (db.invitations.some((i) => i.categoryId === id))
        throw new Error("This category has invitations. Deactivate it instead of deleting.");
      db.categories = db.categories.filter((c) => c.id !== id);
      db.templates.forEach((t) => (t.categoryIds = t.categoryIds.filter((c) => c !== id)));
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
