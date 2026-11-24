import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { cleanTemplate } from "@/lib/clean";
import { createTemplate } from "@/lib/db";

export async function POST(req) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  try {
    // Made for a customer's custom-design request: it is linked and the customer is told.
    const t = await createTemplate(cleanTemplate(body), body.requestId);
    return NextResponse.json(t);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
