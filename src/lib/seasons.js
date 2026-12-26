/**
 * The season calendar: occasions that come round every year (winter, wedding season, Basant,
 * 14 August, Ramadan, Eid ...). While one is running the website wears its effect (snow, kites,
 * flags ...) and the home page hero lists it, followed by the ones coming next.
 *
 * Shared by the DB layer (defaults), the admin API (sanitising), the admin editor and the site.
 * Kept free of other imports: client components load this file.
 */

const str = (v, max = 300) => (typeof v === "string" ? v.slice(0, max).trim() : "");
const int = (v, min, max, d) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d;
};

/** What falls / floats over the pages. Drawn in code by SeasonEffect, no image files. */
export const EFFECTS = {
  none: "No effect",
  snow: "Snow",
  petals: "Rose petals",
  kites: "Kites",
  flags: "Green and white flags",
  stars: "Moon and stars",
  confetti: "Confetti",
};

/** "gregorian" dates are the same every year; "hijri" dates follow the Islamic calendar and move. */
export const CALENDARS = { gregorian: "English date", hijri: "Islamic date" };

export const MONTHS = {
  gregorian: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  hijri: ["Muharram", "Safar", "Rabi ul Awal", "Rabi us Sani", "Jumada al Awal", "Jumada as Sani", "Rajab", "Shaban", "Ramadan", "Shawwal", "Zul Qadah", "Zul Hijjah"],
};

export const MAX_SEASONS = 30;

const season = (id, name, nameUr, calendar, from, to, effect, note, noteUr, href) => ({
  id, name, nameUr, calendar,
  fromMonth: from[0], fromDay: from[1], toMonth: to[0], toDay: to[1],
  effect, note, noteUr, href, active: true,
});

/**
 * The built-in calendar. Order matters: when two overlap, the one higher in the list gives the
 * website its effect, so short occasions sit above the long seasons.
 */
export const DEFAULT_SEASONS = [
  season("independence", "Independence Day", "یومِ آزادی", "gregorian", [8, 1], [8, 14], "flags", "Jashn-e-Azadi cards are ready to send", "جشنِ آزادی کے کارڈ تیار ہیں", "/greetings"),
  season("pakistan-day", "Pakistan Day", "یومِ پاکستان", "gregorian", [3, 21], [3, 23], "flags", "Send a Pakistan Day greeting", "یومِ پاکستان کی مبارکباد بھیجیں", "/greetings"),
  season("new-year", "New Year", "نیا سال", "gregorian", [12, 30], [1, 2], "confetti", "Start the year with a card", "نئے سال کا آغاز ایک کارڈ سے", "/greetings"),
  season("basant", "Basant", "بسنت", "gregorian", [2, 1], [2, 15], "kites", "Bright invitations for Basant", "بسنت کے لیے رنگین دعوت نامے", "/templates"),
  season("eid-ul-fitr", "Eid ul Fitr", "عید الفطر", "hijri", [10, 1], [10, 4], "stars", "Eid Mubarak cards, free to send", "عید مبارک کے کارڈ، مفت بھیجیں", "/greetings"),
  season("eid-ul-adha", "Eid ul Adha", "عید الاضحیٰ", "hijri", [12, 9], [12, 13], "stars", "Eid ul Adha cards, free to send", "عید الاضحیٰ کے کارڈ، مفت بھیجیں", "/greetings"),
  season("eid-milad", "Eid Milad un Nabi", "عید میلاد النبی", "hijri", [3, 10], [3, 12], "stars", "Milad invitations and greetings", "میلاد کے دعوت نامے اور پیغامات", "/greetings"),
  season("ramadan", "Ramadan", "رمضان", "hijri", [9, 1], [9, 30], "stars", "Iftar and Ramadan invitations", "افطار اور رمضان کے دعوت نامے", "/templates"),
  season("wedding", "Wedding season", "شادیوں کا موسم", "gregorian", [11, 1], [12, 14], "petals", "Nikah, Mehndi, Barat and Walima cards", "نکاح، مہندی، بارات اور ولیمہ کے کارڈ", "/categories"),
  season("winter", "Winter season", "سردیوں کا موسم", "gregorian", [12, 15], [1, 31], "snow", "Winter weddings and dinners", "سردیوں کی شادیاں اور دعوتیں", "/categories"),
];

const cleanHref = (v) => {
  const s = str(v, 300);
  return /^\/(?!\/)[^\s]*$/.test(s) || /^https?:\/\/[^\s]+$/i.test(s) ? s : "";
};

export function cleanSeasons(list) {
  const seen = new Set();
  return (Array.isArray(list) ? list : [])
    .slice(0, MAX_SEASONS)
    .map((s, i) => {
      const calendar = s?.calendar in CALENDARS ? s.calendar : "gregorian";
      let id = str(s?.id, 40).toLowerCase().replace(/[^a-z0-9-]/g, "") || `season-${i + 1}`;
      while (seen.has(id)) id += "-2";
      seen.add(id);
      return {
        id,
        name: str(s?.name, 60),
        nameUr: str(s?.nameUr, 60),
        calendar,
        fromMonth: int(s?.fromMonth, 1, 12, 1),
        fromDay: int(s?.fromDay, 1, calendar === "hijri" ? 30 : 31, 1),
        toMonth: int(s?.toMonth, 1, 12, 1),
        toDay: int(s?.toDay, 1, calendar === "hijri" ? 30 : 31, 1),
        effect: s?.effect in EFFECTS ? s.effect : "none",
        note: str(s?.note, 120),
        noteUr: str(s?.noteUr, 120),
        href: cleanHref(s?.href),
        active: s?.active !== false,
      };
    })
    .filter((s) => s.name);
}

// ---------- which season is it? ----------

const DAY = 86_400_000;
const ZONE = "Asia/Karachi";
const parts = (fmt, date) => Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));

let gregFmt, hijriFmt;
/** { greg: [month, day], hijri: [month, day], iso } for a moment, as the date reads in Pakistan. */
function dayOf(date) {
  gregFmt ??= new Intl.DateTimeFormat("en-US", { timeZone: ZONE, year: "numeric", month: "numeric", day: "numeric" });
  // Calculated calendar: the moon-sighting date in Pakistan can be a day later.
  hijriFmt ??= new Intl.DateTimeFormat("en-US-u-ca-islamic-umalqura-nu-latn", { timeZone: ZONE, month: "numeric", day: "numeric" });
  const g = parts(gregFmt, date);
  const h = parts(hijriFmt, date);
  const pad = (n) => String(n).padStart(2, "0");
  return { greg: [+g.month, +g.day], hijri: [+h.month, +h.day], iso: `${g.year}-${pad(g.month)}-${pad(g.day)}` };
}

/** Is `day` inside the season? A season may run over the end of the year (December to January). */
function covers(s, day) {
  const [m, d] = s.calendar === "hijri" ? day.hijri : day.greg;
  const at = m * 100 + d;
  const from = s.fromMonth * 100 + s.fromDay;
  const to = s.toMonth * 100 + s.toDay;
  return from <= to ? at >= from && at <= to : at >= from || at <= to;
}

let memo = { key: "", value: null };

/**
 * Today's picture of the calendar:
 *   effect   what the website wears now ("none" when nothing is running)
 *   current  seasons running today, in list order: [{ ...season, until }]
 *   upcoming the ones coming next, soonest first: [{ ...season, starts, inDays }]
 * A season that has passed drops out by itself and returns when its next turn is within a year.
 */
export function seasonState(seasons, now = new Date()) {
  const list = (seasons ?? []).filter((s) => s.active);
  const today = dayOf(now);
  const key = today.iso + JSON.stringify(list);
  if (memo.key === key) return memo.value;

  const days = Array.from({ length: 372 }, (_, i) => dayOf(new Date(now.getTime() + i * DAY)));
  const current = [];
  const upcoming = [];
  for (const s of list) {
    if (covers(s, days[0])) {
      let end = 0;
      while (end + 1 < days.length && covers(s, days[end + 1])) end++;
      current.push({ ...s, until: days[end].iso });
    } else {
      const start = days.findIndex((d) => covers(s, d));
      if (start > 0) upcoming.push({ ...s, starts: days[start].iso, inDays: start });
    }
  }
  upcoming.sort((a, b) => a.inDays - b.inDays);
  const value = { effect: current.find((s) => s.effect !== "none")?.effect ?? "none", current, upcoming };
  memo = { key, value };
  return value;
}
