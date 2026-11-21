import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { cleanCategory } from "@/lib/clean";
import { mutate } from "@/lib/db";

export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  if (!body.name) return NextResponse.json({ error: "Name is required" }, { status: 400 });
  try {
    const cat = await mutate((db) => {
      const c = cleanCategory(body);
      if (db.categories.some((x) => x.id === c.id)) throw new Error("A category with this slug already exists");
      db.categories.push(c);
      return c;
    });
    return NextResponse.json(cat);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
