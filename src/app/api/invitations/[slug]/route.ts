import { NextResponse } from "next/server";
import { visibleTo } from "@/lib/db";
import { asOwner, hashPassword, OwnerError } from "@/lib/owner";
import { MAIN_FN } from "@/lib/types";
import { cleanData, str } from "@/lib/validate";

export async function PUT(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const r = await asOwner(slug, body.token, (inv, db) => {
    const password = str(body.password, 60);
    const hash = body.clearPassword ? "" : password ? hashPassword(slug, password) : inv.data.passwordHash;
    const data = cleanData(body.data, hash);
    if (!data.name1 || !data.date || !data.venue) throw new OwnerError("Name, date and venue are required");

    if (body.templateId && body.templateId !== inv.templateId) {
      const t = db.templates.find((x) => x.id === body.templateId && x.active && x.categoryIds.includes(inv.categoryId) && visibleTo(x, inv.customerId));
      if (!t) throw new OwnerError("Template not available");
      inv.templateId = t.id;
      // Switching to a pricier design requires (re)payment of the higher price.
      if (t.price > inv.price) {
        inv.price = t.price;
        inv.paid = false;
      }
    }
    inv.data = data;
    // Drop removed functions from guest invites.
    const valid = new Set([MAIN_FN, ...data.functions.map((f) => f.id)]);
    inv.guests.forEach((g) => (g.functionIds = g.functionIds.filter((id) => valid.has(id))));
    inv.updatedAt = new Date().toISOString();
  });
  return r.ok ? NextResponse.json({ ok: true }) : r.response;
}
