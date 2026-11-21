import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { cleanTemplate } from "@/lib/clean";
import { mutate } from "@/lib/db";

export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  const t = await mutate((db) => {
    const tpl = cleanTemplate(body);
    db.templates.unshift(tpl);
    return tpl;
  });
  return NextResponse.json(t);
}
