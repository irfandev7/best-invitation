import "server-only";
import crypto from "crypto";
import { NextResponse } from "next/server";
import { appSecret } from "./auth";
import { getTemplate, withInvitation } from "./db";

const secret = () => appSecret();

export function hashPassword(slug, password) {
  return crypto.createHash("sha256").update(`${slug}:${password}:${secret()}`).digest("hex");
}

export const unlockCookieName = (slug) => `bi_unlock_${slug}`;
export const unlockCookieValue = (slug, passwordHash) =>
  crypto.createHmac("sha256", secret()).update(`${slug}:${passwordHash}`).digest("hex");

/**
 * A guest may RSVP or send a wish only if they could open the invitation: personal-links-only
 * invitations need a valid guest code, password-protected ones the unlock cookie (or a guest code,
 * since personal links skip the password). Returns the guest for a valid code. Throws otherwise.
 */
export function guestAccess(inv, guestCode, unlockCookie) {
  const guest = typeof guestCode === "string" ? inv.guests.find((g) => g.code === guestCode) : undefined;
  if (inv.data.privacy === "personal" && !guest) throw new Error("Please use your personal invitation link");
  if (inv.data.passwordHash && !guest && unlockCookie !== unlockCookieValue(inv.slug, inv.data.passwordHash))
    throw new Error("Please open the invitation with its password first");
  return guest;
}

/**
 * Runs `fn(inv, { getTemplate })` inside a DB transaction after checking the invitation's edit token.
 * Changes `fn` makes to the invitation (and its guests / RSVPs / wishes) are saved.
 */
export async function asOwner(slug, token, fn) {
  try {
    const result = await withInvitation(slug, (inv) => {
      if (!inv || typeof token !== "string" || inv.editToken !== token) throw new OwnerError("Not authorised to edit this invitation", 403);
      return fn(inv, { getTemplate });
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
