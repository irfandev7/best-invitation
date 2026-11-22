import { NextResponse } from "next/server";
import { identifyVisitor } from "@/lib/analytics";
import { getCustomer } from "@/lib/customerAuth";
import { mutate, newId, newSlug, newToken, visibleTo } from "@/lib/db";
import { hashPassword } from "@/lib/owner";
import type { Invitation } from "@/lib/types";
import { cleanData, str } from "@/lib/validate";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const ownerName = str(body.ownerName, 80);
  const ownerPhone = str(body.ownerPhone, 30);
  const password = str(body.password, 60);
  const probe = cleanData(body.data);
  if (!probe.name1 || !probe.date || !probe.venue) return NextResponse.json({ error: "Name, date and venue are required" }, { status: 400 });
  if (!ownerName || ownerPhone.replace(/\D/g, "").length < 10)
    return NextResponse.json({ error: "Your name and WhatsApp number are required" }, { status: 400 });

  const me = await getCustomer();
  try {
    const inv = await mutate((db) => {
      const template = db.templates.find((t) => t.id === body.templateId && t.active);
      const category = db.categories.find((c) => c.id === body.categoryId && c.active);
      if (!template || !category || !template.categoryIds.includes(category.id) || !visibleTo(template, me?.id)) throw new Error("Template not available");
      let slug = newSlug();
      while (db.invitations.some((i) => i.slug === slug)) slug = newSlug();
      const now = new Date().toISOString();
      const invitation: Invitation = {
        id: newId(),
        slug,
        editToken: newToken(),
        templateId: template.id,
        categoryId: category.id,
        data: cleanData(body.data, password ? hashPassword(slug, password) : ""),
        ownerName,
        ownerPhone,
        price: template.price,
        paid: template.price === 0,
        status: "active",
        views: 0,
        rsvps: [],
        guests: [],
        wishes: [],
        createdAt: now,
        updatedAt: now,
        customerId: me?.id,
      };
      db.invitations.push(invitation);
      return invitation;
    });
    await identifyVisitor(body.vid, { name: ownerName, phone: ownerPhone, slug: inv.slug });
    return NextResponse.json({ slug: inv.slug, editToken: inv.editToken });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
