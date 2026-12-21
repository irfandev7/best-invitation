import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { deletePlan, getPlan, savePlan } from "@/lib/db";
import { cleanPlan } from "@/lib/plans";

export async function PUT(req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const existing = await getPlan(id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const p = cleanPlan(await req.json().catch(() => ({})), existing);
  if (!p) return NextResponse.json({ error: "Please give the plan a name." }, { status: 400 });
  await savePlan(p);
  return NextResponse.json({ ok: true, plan: p });
}

export async function DELETE(_req, { params }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  await deletePlan(id);
  return NextResponse.json({ ok: true });
}
