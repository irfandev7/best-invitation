/**
 * Subscription plans (weekly / monthly / yearly). Shared by the server and the browser:
 * no database access here.
 */

export const PERIODS = {
  week: { en: "Weekly", ur: "ہفتہ وار", perEn: "week", perUr: "ہفتہ" },
  month: { en: "Monthly", ur: "ماہانہ", perEn: "month", perUr: "مہینہ" },
  year: { en: "Yearly", ur: "سالانہ", perEn: "year", perUr: "سال" },
};

/** The moment one plan period after `from` (a calendar month / year, so 31 Jan + 1 month = 28/29 Feb). */
export function addPeriod(from, period) {
  const d = new Date(from);
  if (period === "week") d.setUTCDate(d.getUTCDate() + 7);
  else if (period === "year") {
    const day = d.getUTCDate();
    d.setUTCDate(1);
    d.setUTCFullYear(d.getUTCFullYear() + 1);
    d.setUTCDate(Math.min(day, daysIn(d)));
  } else {
    const day = d.getUTCDate();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + 1);
    d.setUTCDate(Math.min(day, daysIn(d)));
  }
  return d.toISOString();
}
const daysIn = (d) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();

/**
 * Where a subscription stands: pending (asked, not yet confirmed) | scheduled (paid, starts later) |
 * active | expired | rejected | cancelled.
 */
export function subscriptionState(s, now = Date.now()) {
  if (s.status !== "active") return s.status;
  if (s.startsAt && new Date(s.startsAt).getTime() > now) return "scheduled";
  if (s.expiresAt && new Date(s.expiresAt).getTime() <= now) return "expired";
  return "active";
}

export const SUB_STATES = {
  pending: { en: "Waiting for confirmation", ur: "تصدیق کا انتظار", tone: "amber" },
  scheduled: { en: "Starts soon", ur: "جلد شروع", tone: "sky" },
  active: { en: "Active", ur: "فعال", tone: "emerald" },
  expired: { en: "Expired", ur: "ختم ہو گیا", tone: "slate" },
  rejected: { en: "Not approved", ur: "منظور نہیں ہوا", tone: "red" },
  cancelled: { en: "Cancelled", ur: "منسوخ", tone: "slate" },
};

/** A date in Pakistan time, the same on the server and in the browser. */
export function planDate(iso, lang = "en", short = false) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString(lang === "ur" ? "ur-PK" : "en-GB", { day: "numeric", month: short ? "short" : "long", year: "numeric", timeZone: "Asia/Karachi" });
}

/** Whole days from now until `iso` (0 on the last day, negative once past). */
export const daysUntil = (iso, now = Date.now()) => Math.ceil((new Date(iso).getTime() - now) / 86_400_000);

const str = (v, max) => (typeof v === "string" ? v.slice(0, max).trim() : "");
const lines = (v) => (Array.isArray(v) ? v : typeof v === "string" ? v.split("\n") : []).map((x) => str(x, 120)).filter(Boolean).slice(0, 10);

/** Validates a plan from the admin form. Returns null when the name is missing. */
export function cleanPlan(b, existing) {
  const p = b && typeof b === "object" ? b : {};
  const name = str(p.name, 60);
  if (!name) return null;
  const price = Math.round(Number(p.price));
  return {
    id: existing?.id,
    name,
    nameUr: str(p.nameUr, 60),
    description: str(p.description, 200),
    descriptionUr: str(p.descriptionUr, 200),
    period: PERIODS[p.period] ? p.period : "month",
    price: Number.isFinite(price) ? Math.min(Math.max(price, 0), 10_000_000) : 0,
    perks: lines(p.perks),
    perksUr: lines(p.perksUr),
    highlight: !!p.highlight,
    active: p.active !== false,
    order: Number.isFinite(Number(p.order)) ? Math.round(Number(p.order)) : 0,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  };
}
