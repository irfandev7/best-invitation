import "server-only";

/**
 * Small in-memory rate limiter (per server process): at most `max` hits per `windowMs` for a key.
 * Keys combine an action with the visitor's IP, an email, an invitation… so one abuser can't
 * brute-force a password or flood a form.
 */

const g = globalThis;
const hits = (g.__biRate ??= new Map());

/** Counts a hit; returns true when the key is over its limit. */
export function limited(key, max, windowMs) {
  const now = Date.now();
  let h = hits.get(key);
  if (!h || now > h.reset) {
    h = { n: 0, reset: now + windowMs };
    hits.set(key, h);
  }
  h.n++;
  if (hits.size > 20_000) for (const [k, v] of hits) if (now > v.reset) hits.delete(k);
  return h.n > max;
}

/** True while the key is over its limit, without counting a new hit. */
export function isLimited(key, max) {
  const h = hits.get(key);
  return !!h && Date.now() <= h.reset && h.n >= max;
}

export function resetLimit(key) {
  hits.delete(key);
}

/**
 * The visitor's IP as reported by the hosting proxy (nginx / Vercel set these headers).
 * The last X-Forwarded-For entry is the one the proxy added; earlier ones come from the client.
 */
export function clientIp(req) {
  const real = req.headers.get("x-real-ip");
  if (real) return real.trim();
  const fwd = req.headers.get("x-forwarded-for");
  return fwd ? fwd.split(",").at(-1).trim() : "direct";
}

const MINUTE = 60_000;

/** Limits for public forms: [max, window]. */
export const LIMITS = {
  login: [8, 15 * MINUTE], // failed logins per IP / per account
  adminLogin: [5, 15 * MINUTE],
  unlockIp: [10, 10 * MINUTE], // wrong invitation passwords per IP
  unlockInvite: [60, 10 * MINUTE], // …and per invitation, whatever the IP
  register: [5, 60 * MINUTE],
  createInvitation: [20, 60 * MINUTE],
  contact: [5, 10 * MINUTE],
  review: [3, 10 * MINUTE],
  rsvp: [20, 10 * MINUTE],
  wish: [10, 10 * MINUTE],
  printOrder: [10, 60 * MINUTE],
  printPayment: [10, 60 * MINUTE],
  avatar: [10, 10 * MINUTE],
  subscribe: [6, 60 * MINUTE],
};

/** Counts a hit for `action` from this request's IP; returns true when over the limit. */
export const tooMany = (req, action, extra = "") => limited(`${action}:${clientIp(req)}${extra}`, ...LIMITS[action]);
