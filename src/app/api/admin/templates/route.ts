import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { cleanTemplate } from "@/lib/clean";
import { mutate } from "@/lib/db";

export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  try {
    const t = await mutate((db) => {
      const tpl = cleanTemplate(body);
      if (tpl.customerId && !db.customers.some((c) => c.id === tpl.customerId)) throw new Error("Customer not found");
      // Made for a customer's custom-design request: link it and let them know.
      const request = typeof body.requestId === "string" ? db.requests.find((r) => r.id === body.requestId) : undefined;
      if (request) {
        tpl.customerId ??= request.customerId;
        tpl.requestId = request.id;
        request.templateId = tpl.id;
        request.status = "done";
        request.reply ||= `Your custom design "${tpl.name}" is ready! Open "Custom designs" in your account to use it.`;
        request.updatedAt = new Date().toISOString();
      }
      db.templates.unshift(tpl);
      return tpl;
    });
    return NextResponse.json(t);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
