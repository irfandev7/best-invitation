import { isCoverId } from "./covers";
import { cleanDesign } from "./design";
import { isMusicId } from "./music";

const str = (v, max = 300) => (typeof v === "string" ? v.slice(0, max).trim() : "");
const date = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(str(v, 10)) ? str(v, 10) : "");
const time = (v) => (/^\d{2}:\d{2}$/.test(str(v, 5)) ? str(v, 5) : "");
const url = (v) => {
  const u = str(v, 600);
  return u && /^https?:\/\//.test(u) ? u : "";
};
const image = (v, max = 600_000) => {
  const s = typeof v === "string" ? v : "";
  if (!s || s.length > max) return "";
  return s.startsWith("data:image/") || s.startsWith("https://") ? s : "";
};

export const MAX_FUNCTIONS = 8;
export const MAX_GALLERY = 8;
export const MUSIC_TRACKS = ["none", "musicbox", "chimes", "sitar"];

function cleanFunction(v, i) {
  const f = (v && typeof v === "object" ? v : {});
  const name = str(f.name, 60);
  if (!name) return null;
  const id = /^[a-z0-9]{1,12}$/.test(str(f.id, 12)) && str(f.id, 12) !== "main" ? str(f.id, 12) : `f${i + 1}`;
  return {
    id,
    name,
    date: date(f.date),
    time: time(f.time),
    venue: str(f.venue, 120),
    address: str(f.address, 200),
    mapUrl: url(f.mapUrl),
    dressCode: str(f.dressCode, 80),
  };
}

/**
 * Sanitises client-sent invitation data. `passwordHash` is never taken from the
 * client — callers pass the existing hash (or a freshly computed one).
 */
export function cleanData(input, passwordHash = "") {
  const d = (input && typeof input === "object" ? input : {});
  const seen = new Set();
  const functions = (Array.isArray(d.functions) ? d.functions : [])
    .slice(0, MAX_FUNCTIONS)
    .map(cleanFunction)
    .filter((f) => !!f)
    .map((f, i) => {
      if (seen.has(f.id)) f.id = `f${i + 1}x`;
      seen.add(f.id);
      return f;
    });
  const music = str(d.music, 600);
  return {
    quote: str(d.quote, 120),
    hostLine: str(d.hostLine, 200),
    name1: str(d.name1, 80),
    name2: str(d.name2, 80),
    title: str(d.title, 80),
    date: date(d.date),
    time: time(d.time),
    venue: str(d.venue, 120),
    address: str(d.address, 200),
    mapUrl: url(d.mapUrl),
    message: str(d.message, 800),
    contactName: str(d.contactName, 80),
    contactPhone: str(d.contactPhone, 30),
    photoUrl: image(d.photoUrl),
    rsvpEnabled: d.rsvpEnabled !== false,
    mainFunctionName: str(d.mainFunctionName, 60),
    dressCode: str(d.dressCode, 80),
    functions,
    music: isMusicId(music) ? music : url(music) || "none",
    gallery: (Array.isArray(d.gallery) ? d.gallery : [])
      .slice(0, MAX_GALLERY)
      .map((g) => image(g, 400_000))
      .filter(Boolean),
    privacy: d.privacy === "personal" ? "personal" : "public",
    passwordHash,
    wishesEnabled: d.wishesEnabled !== false,
    uiLang: d.uiLang === "ur" ? "ur" : "en",
    cover: isCoverId(d.cover) ? d.cover : "",
    coverSound: d.coverSound !== false,
    galleryTitle: str(d.galleryTitle, 60),
    showMap: d.showMap !== false,
    // The customer's own design from "Design your own card" (undefined = the template as it is).
    design: cleanDesign(d.design),
  };
}

export { str };
