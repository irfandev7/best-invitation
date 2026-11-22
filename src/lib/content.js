import { str } from "./validate";

/**
 * Admin-editable site content: Contact page details, FAQs and customer reviews.
 * Shared by the DB layer (defaults + migration) and the API routes (sanitising).
 */

export const DEFAULT_CONTACT = {
  heading: "We'd love to hear from you",
  headingUr: "ہم آپ کی بات سننے کے منتظر ہیں",
  intro: "Questions about a design, payment or a custom card? Message us on WhatsApp or send the form — we usually reply within an hour.",
  introUr: "ڈیزائن، ادائیگی یا اپنی پسند کے کارڈ کے بارے میں سوال ہے؟ واٹس ایپ کریں یا فارم بھیجیں — ہم عموماً ایک گھنٹے میں جواب دیتے ہیں۔",
  email: "hello@bestinvitation.com",
  phone: "",
  whatsapp: "",
  address: "",
  addressUr: "",
  hours: "Mon – Sat, 10am – 10pm",
  hoursUr: "پیر تا ہفتہ، صبح 10 سے رات 10 بجے",
  mapEmbedUrl: "",
  facebook: "",
  instagram: "",
  tiktok: "",
  youtube: "",
  formEnabled: true,
};

/** The FAQs that used to be hard-coded on the home page. */
export const DEFAULT_FAQS = [
  ["Do I have to pay to try a design?", "کیا ڈیزائن آزمانے کے لیے پیسے دینے ہوں گے؟", "No. Every design can be customised and previewed for free. Free templates stay free; premium ones show a small preview mark until you pay.", "نہیں۔ ہر ڈیزائن مفت میں بنا کر دیکھ سکتے ہیں۔ مفت ڈیزائن ہمیشہ مفت ہیں؛ پریمیم پر ادائیگی تک چھوٹا سا نشان رہتا ہے۔"],
  ["How do guests open the invitation?", "مہمان کارڈ کیسے کھولیں گے؟", "They tap the link on WhatsApp — no app or sign-up needed. The card opens with an envelope animation, music (if you added it) and all the details.", "واٹس ایپ پر لنک دبائیں — کوئی ایپ یا اکاؤنٹ نہیں چاہیے۔ کارڈ لفافے کی اینیمیشن، موسیقی اور تمام تفصیلات کے ساتھ کھلتا ہے۔"],
  ["Can I invite some families to Barat and Walima but not Mehndi?", "کیا کچھ خاندانوں کو صرف بارات اور ولیمہ میں بلا سکتے ہیں؟", "Yes. Add them to your guest list and tick only the functions they're invited to. Their personal link shows only those functions.", "جی ہاں۔ مہمانوں کی فہرست میں شامل کریں اور صرف وہ فنکشن منتخب کریں۔ ان کے ذاتی لنک پر صرف وہی فنکشن نظر آئیں گے۔"],
  ["How does the headcount work?", "گنتی کیسے ہوتی ہے؟", "Each family chooses how many people are coming to each function. Your dashboard adds it up live, and you can download the full list as a CSV.", "ہر خاندان بتاتا ہے کہ ہر فنکشن میں کتنے لوگ آئیں گے۔ ڈیش بورڈ خود جمع کرتا ہے اور آپ پوری فہرست CSV میں ڈاؤن لوڈ کر سکتے ہیں۔"],
  ["Can I change details after sending?", "کیا بھیجنے کے بعد تفصیلات بدل سکتے ہیں؟", "Yes — edit anytime. Everyone's link shows the updated time, venue or design instantly.", "جی ہاں — جب چاہیں۔ سب کے لنک پر نیا وقت، جگہ یا ڈیزائن فوراً نظر آئے گا۔"],
  ["How do I pay?", "ادائیگی کیسے کریں؟", "JazzCash, Easypaisa or bank transfer. Tap “Pay & activate on WhatsApp” on your invitation and we activate it within minutes.", "جاز کیش، ایزی پیسہ یا بینک ٹرانسفر۔ اپنے کارڈ پر ”واٹس ایپ پر ادائیگی“ دبائیں، ہم چند منٹوں میں فعال کر دیں گے۔"],
].map(([question, questionUr, answer, answerUr], i) => ({
  id: `faq${i + 1}`,
  question,
  questionUr,
  answer,
  answerUr,
  active: true,
  showOnHome: true,
  order: i + 1,
}));

/** Picks the Urdu text when the visitor reads in Urdu and one was written. */
export const pick = (lang, en, ur) => (lang === "ur" && ur ? ur : en);

const https = (v) => {
  const u = str(v, 400);
  return /^https:\/\//.test(u) ? u : "";
};

/** Accepts a Google Maps embed URL, or the whole `<iframe …>` code copied from Google Maps. */
export function cleanMapEmbed(v) {
  let s = typeof v === "string" ? v.trim() : "";
  const m = s.match(/src=["']([^"']+)["']/);
  if (m) s = m[1];
  s = s.replace(/&amp;/g, "&").slice(0, 1500);
  return /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed\?/.test(s) ? s : "";
}

export function cleanContact(b) {
  const c = b && typeof b === "object" ? b : {};
  return {
    heading: str(c.heading, 120) || DEFAULT_CONTACT.heading,
    headingUr: str(c.headingUr, 120),
    intro: str(c.intro, 600),
    introUr: str(c.introUr, 600),
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str(c.email, 120)) ? str(c.email, 120) : "",
    phone: str(c.phone, 30),
    whatsapp: str(c.whatsapp, 20).replace(/\D/g, ""),
    address: str(c.address, 300),
    addressUr: str(c.addressUr, 300),
    hours: str(c.hours, 120),
    hoursUr: str(c.hoursUr, 120),
    mapEmbedUrl: cleanMapEmbed(c.mapEmbedUrl),
    facebook: https(c.facebook),
    instagram: https(c.instagram),
    tiktok: https(c.tiktok),
    youtube: https(c.youtube),
    formEnabled: c.formEnabled !== false,
  };
}

export function cleanFaq(b, existing) {
  const f = b && typeof b === "object" ? b : {};
  const question = str(f.question, 200);
  const answer = str(f.answer, 1500);
  if (!question || !answer) throw new Error("Question and answer are required");
  return {
    id: existing?.id ?? "",
    question,
    questionUr: str(f.questionUr, 200),
    answer,
    answerUr: str(f.answerUr, 1500),
    active: f.active !== false,
    showOnHome: f.showOnHome !== false,
    order: Number.isFinite(Number(f.order)) ? Number(f.order) : 99,
  };
}

const rating = (v) => Math.min(5, Math.max(1, Math.round(Number(v) || 5)));

/** Fields a visitor may send when writing a review. */
export function cleanReviewInput(b) {
  const r = b && typeof b === "object" ? b : {};
  const name = str(r.name, 60);
  const text = str(r.text, 800);
  if (!name) throw new Error("name");
  if (text.length < 10) throw new Error("text");
  return { name, city: str(r.city, 60), event: str(r.event, 60), rating: rating(r.rating), text };
}

/** Readable message for the admin panel. */
export const reviewError = (code) =>
  code === "text" ? "Review text must be at least 10 characters" : code === "name" ? "Name is required" : code;

/** Admin edit: everything a visitor sends plus moderation fields. */
export function cleanReviewAdmin(b, existing) {
  const r = b && typeof b === "object" ? b : {};
  return {
    ...existing,
    ...cleanReviewInput(r),
    approved: r.approved === true,
    featured: r.featured === true,
    reply: str(r.reply, 600),
  };
}

/** The sample "Guest dashboard" card in the home page's headcount section. */
export const DEFAULT_SHOWCASE = {
  visible: true,
  names: "Hira & Usman",
  live: true,
  familiesReplied: 128,
  functions: [
    { name: "Mayun", guests: 76, color: "#f9a825" },
    { name: "Mehndi", guests: 214, color: "#2e7d32" },
    { name: "Barat", guests: 298, color: "#a4161a" },
    { name: "Walima", guests: 251, color: "#d4af37" },
  ],
  invited: 164,
  opened: 151,
  toRemind: 36,
};

export const MAX_SHOWCASE_FUNCTIONS = 6;
const count = (v) => Math.min(99999, Math.max(0, Math.round(Number(v) || 0)));
const hex = (v, fallback) => (/^#[0-9a-f]{6}$/i.test(str(v, 7)) ? str(v, 7) : fallback);

export function cleanShowcase(b) {
  const s = b && typeof b === "object" ? b : {};
  return {
    visible: s.visible !== false,
    names: str(s.names, 40) || DEFAULT_SHOWCASE.names,
    live: s.live !== false,
    familiesReplied: count(s.familiesReplied),
    functions: (Array.isArray(s.functions) ? s.functions : [])
      .slice(0, MAX_SHOWCASE_FUNCTIONS)
      .map((f) => ({ name: str(f?.name, 30), guests: count(f?.guests), color: hex(f?.color, "#d4af37") }))
      .filter((f) => f.name),
    invited: count(s.invited),
    opened: count(s.opened),
    toRemind: count(s.toRemind),
  };
}
