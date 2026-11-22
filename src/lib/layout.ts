import { FIELD_KEYS, type FieldKey, type HeadingFont, type InvitationData, type Palette, type TextField } from "./types";
import { formatDateParts, formatTime } from "./utils";

/** Admin-facing names for each field type. */
export const FIELD_LABELS: Record<FieldKey, string> = {
  quote: "Quote / Bismillah",
  hostLine: "Host line",
  name1: "Name 1",
  amp: "“&” (only if 2 names)",
  name2: "Name 2",
  names: "Both names on one line",
  title: "Event title",
  date: "Full date",
  weekday: "Weekday",
  day: "Day number",
  month: "Month",
  year: "Year",
  time: "Time",
  dateTime: "Date • time",
  venue: "Venue",
  address: "Address",
  dressCode: "Dress code",
  functions: "Functions list",
  message: "Message",
  photo: "Photo (circle)",
  text: "Fixed text",
};

export const MAX_FIELDS = 30;

let counter = 0;
export const fieldId = () => `f${Date.now().toString(36)}${(counter++).toString(36)}`;

export function newField(key: FieldKey, palette: Palette, y = 50): TextField {
  const big = key === "name1" || key === "name2" || key === "names";
  return {
    id: fieldId(),
    key,
    x: 50,
    y,
    w: key === "photo" ? 24 : 76,
    size: big ? 10 : key === "day" ? 9 : key === "amp" ? 6 : 3.4,
    font: big || key === "amp" ? "script" : "elegant",
    color: big || key === "amp" || key === "venue" ? palette.primary : palette.text,
    align: "center",
    bold: key === "venue",
    italic: key === "message",
    upper: key === "title" || key === "hostLine" || key === "date",
    spacing: key === "title" || key === "date" ? 0.2 : 0,
    text: key === "text" ? "Your text" : undefined,
  };
}

/** A sensible starting layout the admin then drags into place. */
export function defaultLayout(palette: Palette): TextField[] {
  const rows: [FieldKey, number][] = [
    ["quote", 15],
    ["hostLine", 22],
    ["name1", 33],
    ["amp", 40],
    ["name2", 47],
    ["title", 56],
    ["date", 63],
    ["time", 68],
    ["venue", 75],
    ["address", 80],
    ["message", 87],
  ];
  return rows.map(([k, y]) => newField(k, palette, y));
}

/** Text a field shows for this invitation ("" = hide it). */
export function fieldValue(f: TextField, d: InvitationData): string {
  const dp = formatDateParts(d.date);
  switch (f.key) {
    case "quote":
    case "hostLine":
    case "name1":
    case "name2":
    case "title":
    case "venue":
    case "address":
    case "message":
      return d[f.key] || "";
    case "amp":
      return d.name2 ? "&" : "";
    case "names":
      return [d.name1, d.name2].filter(Boolean).join(" & ");
    case "date":
      return dp.full;
    case "weekday":
    case "day":
    case "month":
    case "year":
      return d.date ? dp[f.key] : "";
    case "time":
      return formatTime(d.time);
    case "dateTime":
      return [dp.full, formatTime(d.time)].filter(Boolean).join(" • ");
    case "dressCode":
      return d.dressCode ? `Dress code • ${d.dressCode}` : "";
    case "functions":
      return d.functions?.length ? [d.mainFunctionName || d.title, ...d.functions.map((x) => x.name)].join(" • ") : "";
    case "photo":
      return d.photoUrl || "";
    case "text":
      return f.text ?? "";
  }
}

// ---------- validation (used by the admin API) ----------
const FONTS: HeadingFont[] = ["script", "serif", "classic", "elegant", "round", "sans"];
const num = (v: unknown, min: number, max: number, d: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n * 100) / 100)) : d;
};

export function cleanLayout(v: unknown): TextField[] {
  if (!Array.isArray(v)) return [];
  return v.slice(0, MAX_FIELDS).flatMap((raw, i): TextField[] => {
    const f = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    if (!FIELD_KEYS.includes(f.key as FieldKey)) return [];
    const key = f.key as FieldKey;
    return [
      {
        id: typeof f.id === "string" && /^[a-z0-9]{1,24}$/.test(f.id) ? f.id : `f${i}`,
        key,
        x: num(f.x, 0, 100, 50),
        y: num(f.y, 0, 100, 50),
        w: num(f.w, 5, 100, 76),
        size: num(f.size, 1, 30, 4),
        font: FONTS.includes(f.font as HeadingFont) ? (f.font as HeadingFont) : "elegant",
        color: typeof f.color === "string" && /^#[0-9a-fA-F]{6}$/.test(f.color) ? f.color : "#ffffff",
        align: f.align === "left" || f.align === "right" ? f.align : "center",
        bold: f.bold === true,
        italic: f.italic === true,
        upper: f.upper === true,
        spacing: num(f.spacing, 0, 1, 0),
        ...(key === "text" ? { text: typeof f.text === "string" ? f.text.slice(0, 200) : "" } : {}),
      },
    ];
  });
}
