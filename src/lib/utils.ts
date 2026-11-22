import { MAIN_FN, type Category, type EventFunction, type InvitationData } from "./types";

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function formatPrice(price: number, currency = "Rs") {
  return price === 0 ? "Free" : `${currency} ${price.toLocaleString("en-US")}`;
}

export function formatDateParts(date: string) {
  if (!date) return { weekday: "Day", day: "--", month: "Month", year: "Year", full: "" };
  const d = new Date(date + "T00:00:00");
  if (isNaN(d.getTime())) return { weekday: "", day: date, month: "", year: "", full: date };
  return {
    weekday: d.toLocaleDateString("en-US", { weekday: "long" }),
    day: String(d.getDate()).padStart(2, "0"),
    month: d.toLocaleDateString("en-US", { month: "long" }),
    year: String(d.getFullYear()),
    full: d.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
  };
}

export function formatTime(time: string) {
  if (!time) return "";
  const [h, m] = time.split(":").map(Number);
  if (isNaN(h)) return time;
  const ampm = h >= 12 ? "PM" : "AM";
  const hh = h % 12 || 12;
  return `${hh}:${String(m || 0).padStart(2, "0")} ${ampm}`;
}

export function defaultData(category: Category): InvitationData {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  const f = category.fields;
  const iso = (offset: number) => {
    const x = new Date(d);
    x.setDate(x.getDate() + offset);
    return x.toISOString().slice(0, 10);
  };
  return {
    ...EMPTY_V2,
    quote: f.defaultQuote,
    hostLine: f.defaultHost,
    name1: f.sampleName1,
    name2: f.name2Label ? f.sampleName2 : "",
    title: f.defaultTitle,
    date: iso(0),
    time: "19:30",
    venue: "Grand Marquee",
    address: "Main Boulevard, Lahore",
    mapUrl: "",
    message: f.defaultMessage,
    contactName: "",
    contactPhone: "",
    photoUrl: "",
    rsvpEnabled: true,
    mainFunctionName: f.mainFunctionName ?? "",
    functions: (f.extraFunctions ?? []).map((name, i) => ({
      id: `f${i + 1}`,
      name,
      date: iso(i + 1),
      time: "19:30",
      venue: "Grand Marquee",
      address: "Main Boulevard, Lahore",
      mapUrl: "",
      dressCode: "",
    })),
  };
}

/** Defaults for fields added in v2 — also used to upgrade older saved invitations. */
export const EMPTY_V2: Pick<
  InvitationData,
  "mainFunctionName" | "dressCode" | "functions" | "music" | "gallery" | "privacy" | "passwordHash" | "wishesEnabled" | "uiLang" | "cover" | "coverSound" | "galleryTitle" | "showMap"
> = {
  mainFunctionName: "",
  dressCode: "",
  functions: [],
  music: "none",
  gallery: [],
  privacy: "public",
  passwordHash: "",
  wishesEnabled: true,
  uiLang: "en",
  cover: "",
  coverSound: true,
  galleryTitle: "",
  showMap: true,
};

/** All functions of an invitation, main first, in a uniform shape. */
export function allFunctions(d: InvitationData): EventFunction[] {
  return [
    {
      id: MAIN_FN,
      name: d.mainFunctionName || d.title,
      date: d.date,
      time: d.time,
      venue: d.venue,
      address: d.address,
      mapUrl: d.mapUrl,
      dressCode: d.dressCode,
    },
    ...(d.functions ?? []),
  ];
}

export function mapsUrl(fn: Pick<EventFunction, "mapUrl" | "venue" | "address">) {
  return fn.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([fn.venue, fn.address].filter(Boolean).join(", "))}`;
}

export const hasUrdu = (s: string) => /[؀-ۿ]/.test(s);

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3100").replace(/\/$/, "");
}

export function whatsappShareUrl(text: string, phone?: string) {
  const base = phone ? `https://wa.me/${phone.replace(/\D/g, "")}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function inviteShareText(data: InvitationData, link: string) {
  const names = [data.name1, data.name2].filter(Boolean).join(" & ");
  const dp = formatDateParts(data.date);
  return `✨ You're Invited! ✨\n\n${data.title}${names ? `\n${names}` : ""}\n📅 ${dp.full}${data.time ? ` • ${formatTime(data.time)}` : ""}\n📍 ${data.venue}\n\nOpen your invitation 👇\n${link}`;
}

/** Deterministic pseudo random — keeps SSR & client decorations identical. */
export function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
