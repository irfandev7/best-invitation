import "server-only";
import { cleanHtmlRef } from "./htmlTemplate";
import { slugify } from "./adminApi";
import { newId } from "./db";
import { cleanLayout } from "./layout";
import { TEMPLATE_STYLES } from "./types";

export function cleanCategory(b, existing) {
  const s = (v, d = "") => (typeof v === "string" ? v.trim() : d);
  const f = (b.fields ?? {});
  const ef = existing?.fields;
  const name = s(b.name, existing?.name);
  return {
    id: existing?.id ?? (slugify(s(b.slug) || name) || `cat-${Date.now()}`),
    slug: existing?.slug ?? (slugify(s(b.slug) || name) || `cat-${Date.now()}`),
    name,
    tagline: s(b.tagline, existing?.tagline),
    icon: s(b.icon, existing?.icon) || "🎉",
    color: s(b.color, existing?.color) || "#556b2f",
    nameUr: s(b.nameUr, existing?.nameUr ?? ""),
    taglineUr: s(b.taglineUr, existing?.taglineUr ?? ""),
    active: typeof b.active === "boolean" ? b.active : existing?.active ?? true,
    order: Number.isFinite(Number(b.order)) ? Number(b.order) : existing?.order ?? 99,
    fields: {
      name1Label: s(f.name1Label, ef?.name1Label) || "Name",
      name2Label: f.name2Label === null || f.name2Label === "" ? null : s(f.name2Label, ef?.name2Label ?? "") || null,
      defaultTitle: s(f.defaultTitle, ef?.defaultTitle),
      defaultHost: s(f.defaultHost, ef?.defaultHost),
      defaultQuote: s(f.defaultQuote, ef?.defaultQuote),
      defaultMessage: s(f.defaultMessage, ef?.defaultMessage),
      sampleName1: s(f.sampleName1, ef?.sampleName1),
      sampleName2: s(f.sampleName2, ef?.sampleName2),
      mainFunctionName: s(f.mainFunctionName, ef?.mainFunctionName ?? "") || undefined,
      extraFunctions: Array.isArray(f.extraFunctions)
        ? f.extraFunctions.filter((x) => typeof x === "string" && !!x.trim()).map((x) => x.trim().slice(0, 40)).slice(0, 8)
        : ef?.extraFunctions,
    },
  };
}

const STYLES = TEMPLATE_STYLES;
const FONTS = ["script", "serif", "classic", "elegant", "round", "sans"];
/** Max length of an uploaded artwork data URL (~1.1 MB of image). */
export const MAX_ART = 1_500_000;
export const cleanImage = (v, max = MAX_ART) => {
  const s = typeof v === "string" ? v : "";
  if (!s || s.length > max) return "";
  return /^data:image\/(png|jpe?g|webp);base64,/.test(s) || /^https:\/\//.test(s) ? s : "";
};
const hex = (v, d) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : d);

export function cleanTemplate(b, existing) {
  const pal = (b.palette ?? {});
  const ep = existing?.palette ?? { bg: "#1a0f0a", bg2: "#3b2314", primary: "#d4af37", accent: "#f5e6b8", text: "#f8eedb" };
  return {
    id: existing?.id ?? `t${newId()}`,
    name: typeof b.name === "string" && b.name.trim() ? b.name.trim().slice(0, 60) : existing?.name ?? "Untitled",
    categoryIds: Array.isArray(b.categoryIds) ? b.categoryIds.filter((x) => typeof x === "string") : existing?.categoryIds ?? [],
    style: STYLES.includes(b.style) ? b.style : existing?.style ?? "royal",
    headingFont: FONTS.includes(b.headingFont) ? b.headingFont : existing?.headingFont ?? "script",
    palette: {
      bg: hex(pal.bg, ep.bg),
      bg2: hex(pal.bg2, ep.bg2),
      primary: hex(pal.primary, ep.primary),
      accent: hex(pal.accent, ep.accent),
      text: hex(pal.text, ep.text),
    },
    price: Math.max(0, Math.round(Number(b.price ?? existing?.price ?? 0)) || 0),
    featured: typeof b.featured === "boolean" ? b.featured : existing?.featured ?? false,
    active: typeof b.active === "boolean" ? b.active : existing?.active ?? true,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
    // "" clears; undefined keeps the existing value.
    customerId: typeof b.customerId === "string" ? b.customerId.trim() || undefined : existing?.customerId,
    bgImage: typeof b.bgImage === "string" ? cleanImage(b.bgImage) || undefined : existing?.bgImage,
    requestId: existing?.requestId,
    layout: Array.isArray(b.layout) ? (cleanLayout(b.layout).length ? cleanLayout(b.layout) : undefined) : existing?.layout,
    // An uploaded HTML / CSS / JS design. null or "" removes it; undefined keeps the existing one.
    html: b.html === null || b.html === "" ? undefined : b.html !== undefined ? cleanHtmlRef(b.html) : existing?.html,
  };
}

