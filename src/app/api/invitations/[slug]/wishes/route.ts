import { NextResponse } from "next/server";
import { mutate, newId } from "@/lib/db";
import { asOwner } from "@/lib/owner";
import { str } from "@/lib/validate";

/** Guest leaves a dua/wish — hidden until the host approves it. */
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const body = await req.json().catch(() => ({}));
  const name = str(body.name, 60);
  const text = str(body.text, 400);
  if (!name || !text) return NextResponse.json({ error: "Please write your name and a message" }, { status: 400 });
  try {
    await mutate((db) => {
      const inv = db.invitations.find((i) => i.slug === slug && i.status === "active");
      if (!inv || !inv.data.wishesEnabled) throw new Error("Wishes are closed");
      if (inv.wishes.length >= 1000) throw new Error("Wishes limit reached");
      inv.wishes.push({ id: newId(), name, text, approved: false, at: new Date().toISOString() });
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}

/** Host approves / hides a wish. */
export async function PATCH(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const body = await req.json().catch(() => ({}));
  const r = await asOwner(slug, body.token, (inv) => {
    const w = inv.wishes.find((x) => x.id === body.id);
    if (w) w.approved = !!body.approved;
    return inv.wishes;
  });
  return r.ok ? NextResponse.json({ wishes: r.result }) : r.response;
}

export async function DELETE(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const body = await req.json().catch(() => ({}));
  const r = await asOwner(slug, body.token, (inv) => {
    inv.wishes = inv.wishes.filter((x) => x.id !== body.id);
    return inv.wishes;
  });
  return r.ok ? NextResponse.json({ wishes: r.result }) : r.response;
}
