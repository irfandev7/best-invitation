import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { cleanCategory } from "@/lib/clean";
import { createCategory } from "@/lib/db";

export async function POST(req) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  if (!body.name) return NextResponse.json({ error: "Name is required" }, { status: 400 });
  try {
    const cat = await createCategory(cleanCategory(body));
    return NextResponse.json(cat);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
