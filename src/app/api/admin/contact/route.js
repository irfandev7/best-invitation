import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { cleanContact } from "@/lib/content";
import { mutate } from "@/lib/db";

export async function PUT(req) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  const contact = await mutate((db) => (db.contact = cleanContact(body)));
  return NextResponse.json(contact);
}
