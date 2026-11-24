import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { newId, withInvitation } from "@/lib/db";
import { guestAccess, unlockCookieName } from "@/lib/owner";
import { tooMany } from "@/lib/rateLimit";
import { MAIN_FN } from "@/lib/types";
import { str } from "@/lib/validate";

export async function POST(req, { params }) {
  const { slug } = await params;
  const body = await req.json().catch(() => null);
  const name = str(body?.name, 80);
  if (!name) return NextResponse.json({ error: "Please enter your name" }, { status: 400 });
  if (tooMany(req, "rsvp", slug)) return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  const unlock = (await cookies()).get(unlockCookieName(slug))?.value;

  try {
    await withInvitation(slug, (inv) => {
      if (!inv || inv.status !== "active" || !inv.data.rsvpEnabled) throw new Error("RSVP is closed");

      const guest = guestAccess(inv, body.guestCode, unlock);
      const allowed = guest ? guest.functionIds : [MAIN_FN, ...inv.data.functions.map((f) => f.id)];
      const cap = guest?.maxPeople || 20;

      // Per-function headcount (older clients send a single attending/guests pair).
      const perFunction = {};
      const raw = body.perFunction && typeof body.perFunction === "object" ? body.perFunction : null;
      for (const id of allowed) {
        const n = raw ? Number(raw[id]) || 0 : body.attending === false ? 0 : Number(body.guests) || 1;
        perFunction[id] = Math.max(0, Math.min(cap, Math.round(n)));
      }
      const max = Math.max(0, ...Object.values(perFunction));

      const rsvp = {
        id: newId(),
        name: guest?.name ?? name,
        guests: max,
        attending: max > 0,
        message: str(body.message, 300),
        at: new Date().toISOString(),
        perFunction,
        guestId: guest?.id,
      };
      if (guest) {
        // One response per family — replace their earlier answer.
        inv.rsvps = inv.rsvps.filter((r) => r.guestId !== guest.id);
      } else if (inv.rsvps.length >= 3000) {
        throw new Error("RSVP limit reached");
      }
      inv.rsvps.push(rsvp);
      // A message with the RSVP is also offered as a wish (host approves it).
      if (rsvp.message && inv.data.wishesEnabled) {
        inv.wishes.push({ id: newId(), name: rsvp.name, text: rsvp.message, approved: false, at: rsvp.at });
      }
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
