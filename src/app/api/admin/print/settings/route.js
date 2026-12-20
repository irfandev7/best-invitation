import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { updateSiteContent } from "@/lib/db";
import { cleanPrintSettings } from "@/lib/print";

export async function PUT(req) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  return NextResponse.json(await updateSiteContent("print", () => cleanPrintSettings(body)));
}
