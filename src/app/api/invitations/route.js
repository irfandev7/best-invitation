import { NextResponse } from "next/server";
import { identifyVisitor } from "@/lib/analytics";
import { getCustomer } from "@/lib/customerAuth";
import { createInvitation, getCategory, getTemplate, newId, newToken, visibleTo } from "@/lib/db";
import { hashPassword } from "@/lib/owner";
import { tooMany } from "@/lib/rateLimit";
import { cleanData, str } from "@/lib/validate";

export async function POST(req) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const ownerName = str(body.ownerName, 80);
  const ownerPhone = str(body.ownerPhone, 30);
  const password = str(body.password, 60);
  const probe = cleanData(body.data);
  if (!probe.name1 || !probe.date || !probe.venue) return NextResponse.json({ error: "Name, date and venue are required" }, { status: 400 });
  if (!ownerName || ownerPhone.replace(/\D/g, "").length < 10)
    return NextResponse.json({ error: "Your name and WhatsApp number are required" }, { status: 400 });

  if (tooMany(req, "createInvitation")) return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  const me = await getCustomer();
  try {
    const template = typeof body.templateId === "string" ? await getTemplate(body.templateId) : null;
    const category = typeof body.categoryId === "string" ? await getCategory(body.categoryId) : null;
    if (!template?.active || !category?.active || category.id !== body.categoryId || !template.categoryIds.includes(category.id) || !visibleTo(template, me?.id))
      throw new Error("Template not available");
    const inv = await createInvitation((slug) => {
      const now = new Date().toISOString();
      return {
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
    });
    await identifyVisitor(body.vid, { name: ownerName, phone: ownerPhone, slug: inv.slug });
    return NextResponse.json({ slug: inv.slug, editToken: inv.editToken });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
