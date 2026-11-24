import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { cleanFaq } from "@/lib/content";
import { createFaq, newId } from "@/lib/db";

export async function POST(req) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  try {
    const faq = await createFaq({ ...cleanFaq(body), id: newId() });
    return NextResponse.json(faq);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
