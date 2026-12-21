import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { newId, savePlan } from "@/lib/db";
import { cleanPlan } from "@/lib/plans";

export async function POST(req) {
  const denied = await guard();
  if (denied) return denied;
  const p = cleanPlan(await req.json().catch(() => ({})));
  if (!p) return NextResponse.json({ error: "Please give the plan a name." }, { status: 400 });
  p.id = newId();
  await savePlan(p);
  return NextResponse.json({ ok: true, plan: p });
}
