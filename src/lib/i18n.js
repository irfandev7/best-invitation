
export const LANG_COOKIE = "bi_lang";
export const isLang = (v) => v === "en" || v === "ur";
export const makeT = (lang) => (en, ur) => (lang === "ur" ? ur : en);

/** Urdu for field labels / words that come from data (category fields, functions…). */
const WORDS = {
  "Bride Name": "دلہن کا نام",
  "Groom Name": "دولہا کا نام",
  "Birthday Star": "سالگرہ والے کا نام",
  "Mom-to-be": "ہونے والی ماں",
  "Dad-to-be": "ہونے والے والد",
  "Baby Name": "بچے کا نام",
  Parents: "والدین",
  "Partner One": "پہلا ساتھی",
  "Partner Two": "دوسرا ساتھی",
  Host: "میزبان",
  "Hosted by": "میزبان",
  "Company / Host": "کمپنی / میزبان",
  "Event Name": "تقریب کا نام",
  Graduate: "گریجویٹ",
  Family: "خاندان",
  "Child's Name": "بچے کا نام",
  "Bride-to-be": "ہونے والی دلہن",
  "Pilgrim(s)": "حاجی صاحبان",
  Name: "نام",
  Mayun: "مایوں",
  Mehndi: "مہندی",
  Barat: "بارات",
  Walima: "ولیمہ",
  Nikah: "نکاح",
  Dholki: "ڈھولکی",
  Rukhsati: "رخصتی",
  Reception: "استقبالیہ",
  "Qawwali Night": "قوالی نائٹ",
  "Bridal Shower": "برائیڈل شاور",
  royal: "شاہی",
  floral: "پھولدار",
  arch: "محراب",
  minimal: "سادہ",
  celestial: "ستاروں بھرا",
  playful: "رنگین",
  modern: "جدید",
  botanical: "سبز پتے",
  deco: "آرٹ ڈیکو",
  mandala: "منڈلا",
  watercolor: "واٹر کلر",
  garland: "گیندے کے ہار",
  jaali: "جالی",
  bunting: "جھنڈیاں",
  winter: "سرمائی",
  fireworks: "آتش بازی",
  hydrangea: "نیلے پھول",
  palace: "محل",
  goldrose: "سنہری گلاب",
  portrait: "تصویر والا",
  couple: "دولہا دلہن",
  pressed: "خشک پھول",
};

/** Translate a known data word to Urdu (falls back to the original). */
export const word = (lang, s) => (lang === "ur" ? WORDS[s] ?? s : s);

/** Full date in the chosen language, e.g. "ہفتہ، 21 دسمبر 2026". */
export function longDate(date, lang) {
  if (!date) return "";
  const d = new Date(date + "T00:00:00");
  if (isNaN(d.getTime())) return date;
  return d.toLocaleDateString(lang === "ur" ? "ur-PK" : "en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function price(lang, amount, currency = "Rs") {
  if (amount === 0) return lang === "ur" ? "مفت" : "Free";
  const label = lang === "ur" && /^(rs\.?|pkr)$/i.test(currency.trim()) ? "روپے" : currency;
  return `${label} ${amount.toLocaleString("en-US")}`;
}

/** Event name / tagline in the chosen language. */
export const catName = (lang, c) => (lang === "ur" && c.nameUr ? c.nameUr : c.name);
export const catTagline = (lang, c) => (lang === "ur" && c.taglineUr ? c.taglineUr : c.tagline);
