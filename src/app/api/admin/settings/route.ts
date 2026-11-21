import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { mutate } from "@/lib/db";

export async function PUT(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  const s = await mutate((db) => {
    if (typeof body.siteName === "string" && body.siteName.trim()) db.settings.siteName = body.siteName.trim();
    if (typeof body.whatsappNumber === "string") db.settings.whatsappNumber = body.whatsappNumber.replace(/\D/g, "");
    if (typeof body.currency === "string" && body.currency.trim()) db.settings.currency = body.currency.trim().slice(0, 6);
    return db.settings;
  });
  return NextResponse.json(s);
}
