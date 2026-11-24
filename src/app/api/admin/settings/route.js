import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { updateSiteContent } from "@/lib/db";

export async function PUT(req) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  const s = await updateSiteContent("settings", (settings) => {
    if (typeof body.siteName === "string" && body.siteName.trim()) settings.siteName = body.siteName.trim();
    if (typeof body.whatsappNumber === "string") settings.whatsappNumber = body.whatsappNumber.replace(/\D/g, "");
    if (typeof body.currency === "string" && body.currency.trim()) settings.currency = body.currency.trim().slice(0, 6);
    return settings;
  });
  return NextResponse.json(s);
}
