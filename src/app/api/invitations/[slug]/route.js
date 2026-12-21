import { NextResponse } from "next/server";
import { visibleTo } from "@/lib/db";
import { asOwner, hashPassword, OwnerError } from "@/lib/owner";
import { MAIN_FN } from "@/lib/types";
import { cleanData, str } from "@/lib/validate";

export async function PUT(req, { params }) {
  const { slug } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const r = await asOwner(slug, body.token, async (inv, { getTemplate }) => {
    const password = str(body.password, 60);
    const hash = body.clearPassword ? "" : password ? hashPassword(slug, password) : inv.data.passwordHash;
    const data = cleanData(body.data, hash);
    if (!data.name1 || !data.date || !data.venue) throw new OwnerError("Name, date and venue are required");

    if (body.templateId && body.templateId !== inv.templateId) {
      const t = typeof body.templateId === "string" ? await getTemplate(body.templateId) : null;
      if (!t || !t.active || !t.categoryIds.includes(inv.categoryId) || !visibleTo(t, inv.customerId)) throw new OwnerError("Template not available");
      inv.templateId = t.id;
      // Until paid, the price follows the chosen design (a free one needs no payment).
      // After paying, only a pricier design asks for the higher price.
      if (!inv.paid || t.price > inv.price) {
        inv.price = t.price;
        inv.paid = t.price === 0;
        inv.paidAt = null; // the next payment gets its own date
      }
    }
    inv.data = data;
    // Drop removed functions from guest invites and RSVP headcounts. A guest left with
    // nothing is invited to the main event rather than (as an empty list means) everything.
    const valid = new Set([MAIN_FN, ...data.functions.map((f) => f.id)]);
    inv.guests.forEach((g) => {
      g.functionIds = g.functionIds.filter((id) => valid.has(id));
      if (!g.functionIds.length) g.functionIds = [MAIN_FN];
    });
    inv.rsvps.forEach((r) => {
      if (r.perFunction) r.perFunction = Object.fromEntries(Object.entries(r.perFunction).filter(([id]) => valid.has(id)));
    });
    inv.updatedAt = new Date().toISOString();
  });
  return r.ok ? NextResponse.json({ ok: true }) : r.response;
}
