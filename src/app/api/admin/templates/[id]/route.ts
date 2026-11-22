import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { mutate } from "@/lib/db";
import { cleanTemplate } from "@/lib/clean";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    const t = await mutate((db) => {
      const i = db.templates.findIndex((x) => x.id === id);
      if (i < 0) throw new Error("Not found");
      const tpl = cleanTemplate(body, db.templates[i]);
      if (tpl.customerId && !db.customers.some((c) => c.id === tpl.customerId)) throw new Error("Customer not found");
      db.templates[i] = tpl;
      return tpl;
    });
    return NextResponse.json(t);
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
      if (db.invitations.some((i) => i.templateId === id))
        throw new Error("Invitations use this template. Deactivate it instead of deleting.");
      db.templates = db.templates.filter((t) => t.id !== id);
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
