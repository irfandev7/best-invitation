import "server-only";
import crypto from "crypto";
import { NextResponse } from "next/server";
import { mutate } from "./db";

const secret = () => process.env.ADMIN_SECRET || "dev-secret-change-me";

export function hashPassword(slug, password) {
  return crypto.createHash("sha256").update(`${slug}:${password}:${secret()}`).digest("hex");
}

export const unlockCookieName = (slug) => `bi_unlock_${slug}`;
export const unlockCookieValue = (slug, passwordHash) =>
  crypto.createHmac("sha256", secret()).update(`${slug}:${passwordHash}`).digest("hex");

/** Runs `fn` inside a DB transaction after checking the invitation's edit token. */
export async function asOwner(slug, token, fn) {
  try {
    const result = await mutate((db) => {
      const inv = db.invitations.find((i) => i.slug === slug);
      if (!inv || typeof token !== "string" || inv.editToken !== token) throw new OwnerError("Not authorised to edit this invitation", 403);
      return fn(inv, db);
    });
    return { ok: true, result };
  } catch (e) {
    const status = e instanceof OwnerError ? e.status : 400;
    return { ok: false, response: NextResponse.json({ error: e.message }, { status }) };
  }
}

export class OwnerError extends Error {
  status;
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}
