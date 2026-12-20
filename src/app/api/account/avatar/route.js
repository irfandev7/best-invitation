import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/customerAuth";
import { updateCustomer } from "@/lib/db";
import { tooMany } from "@/lib/rateLimit";

// The picture is cropped and shrunk in the browser (256 × 256 JPEG ≈ 20 KB); this leaves room to spare.
const MAX = 120_000;

/** True when the data: URL really holds a JPEG, PNG or WebP picture. */
function isPicture(url) {
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(url);
  if (!m) return false;
  const b = Buffer.from(m[2].slice(0, 24), "base64");
  if (m[1] === "jpeg") return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  if (m[1] === "png") return b.subarray(0, 4).toString("latin1") === "\x89PNG";
  return b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP";
}

/** Sets the customer's own profile picture. Body: { avatar: "data:image/jpeg;base64,…" }. */
export async function PUT(req) {
  const me = await getCustomer();
  if (!me) return NextResponse.json({ error: "auth" }, { status: 401 });
  if (tooMany(req, "avatar")) return NextResponse.json({ error: "Too many changes — please try again later." }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const avatar = typeof body.avatar === "string" ? body.avatar : "";
  if (avatar.length > MAX || !isPicture(avatar)) return NextResponse.json({ error: "picture" }, { status: 400 });
  await updateCustomer(me.id, { avatar });
  return NextResponse.json({ ok: true });
}

/** Removes the picture (the initial letter is shown instead). */
export async function DELETE() {
  const me = await getCustomer();
  if (!me) return NextResponse.json({ error: "auth" }, { status: 401 });
  await updateCustomer(me.id, { avatar: "" });
  return NextResponse.json({ ok: true });
}
