import { NextResponse } from "next/server";
import { customAlphabet } from "nanoid";
import { newId } from "@/lib/db";
import { asOwner, OwnerError } from "@/lib/owner";
import { MAIN_FN } from "@/lib/types";
import { str } from "@/lib/validate";

const newCode = customAlphabet("abcdefghjkmnpqrstuvwxyz23456789", 7);
const MAX_GUESTS = 1000;

function validFunctionIds(inv, ids) {
  const all = [MAIN_FN, ...inv.data.functions.map((f) => f.id)];
  if (!Array.isArray(ids)) return all;
  const picked = ids.filter((x) => typeof x === "string" && all.includes(x));
  return picked.length ? picked : all;
}

function makeGuest(inv, g) {
  const name = str(g.name, 80);
  if (!name) throw new OwnerError("Guest name is required");
  let code = newCode();
  while (inv.guests.some((x) => x.code === code)) code = newCode();
  return {
    id: newId(),
    code,
    name,
    phone: str(g.phone, 30),
    functionIds: validFunctionIds(inv, g.functionIds),
    maxPeople: Math.max(0, Math.min(50, Number(g.maxPeople) || 0)),
    openedAt: null,
    createdAt: new Date().toISOString(),
  };
}

/** Add one guest ({guest}) or many ({guests: [...]}) */
export async function POST(req, { params }) {
  const { slug } = await params;
  const body = await req.json().catch(() => ({}));
  const r = await asOwner(slug, body.token, (inv) => {
    const list = Array.isArray(body.guests) ? body.guests : [body.guest ?? {}];
    if (inv.guests.length + list.length > MAX_GUESTS) throw new OwnerError(`You can add up to ${MAX_GUESTS} guests`);
    const added = list.map((g) => makeGuest(inv, g));
    inv.guests.push(...added);
    return inv.guests;
  });
  return r.ok ? NextResponse.json({ guests: r.result }) : r.response;
}

export async function PUT(req, { params }) {
  const { slug } = await params;
  const body = await req.json().catch(() => ({}));
  const r = await asOwner(slug, body.token, (inv) => {
    const g = body.guest ?? {};
    const guest = inv.guests.find((x) => x.id === g.id);
    if (!guest) throw new OwnerError("Guest not found");
    guest.name = str(g.name, 80) || guest.name;
    guest.phone = str(g.phone, 30);
    guest.functionIds = validFunctionIds(inv, g.functionIds);
    guest.maxPeople = Math.max(0, Math.min(50, Number(g.maxPeople) || 0));
    return inv.guests;
  });
  return r.ok ? NextResponse.json({ guests: r.result }) : r.response;
}

export async function DELETE(req, { params }) {
  const { slug } = await params;
  const body = await req.json().catch(() => ({}));
  const r = await asOwner(slug, body.token, (inv) => {
    inv.guests = inv.guests.filter((x) => x.id !== body.id);
    return inv.guests;
  });
  return r.ok ? NextResponse.json({ guests: r.result }) : r.response;
}
