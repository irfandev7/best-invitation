import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { cleanShowcase } from "@/lib/content";
import { mutate } from "@/lib/db";

export async function PUT(req) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  const showcase = await mutate((db) => (db.showcase = cleanShowcase(body)));
  return NextResponse.json(showcase);
}
