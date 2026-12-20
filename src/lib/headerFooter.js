
/**
 * Admin-editable website header (navbar) and footer.
 * Shared by the DB layer (defaults), the API route (sanitising), the admin editor and the site.
 */

// Kept free of other imports: the navbar (a client component) loads this file.
const str = (v, max = 300) => (typeof v === "string" ? v.slice(0, max).trim() : "");

/** Picks the Urdu text when the visitor reads in Urdu and one was written. */
export const pick = (lang, en, ur) => (lang === "ur" && ur ? ur : en);

export const MAX_HEADER_LINKS = 12;
export const MAX_FOOTER_COLUMNS = 4;
export const MAX_COLUMN_LINKS = 10;

/** Link value that points at the WhatsApp number from the Contact page / Settings. */
export const WHATSAPP_HREF = "whatsapp";

const link = (label, labelUr, href) => ({ label, labelUr, href, visible: true });

export const DEFAULT_HEADER = {
  logo: "",
  links: [
    link("Events", "تقریبات", "/categories"),
    link("Templates", "ڈیزائن", "/templates"),
    link("Design your own", "اپنا ڈیزائن بنائیں", "/design"),
    link("Card wording", "کارڈ کی عبارت", "/wording"),
    link("Free cards", "مفت کارڈ", "/greetings"),
    link("Printing", "پرنٹنگ", "/print"),
    link("Pricing", "قیمتیں", "/#pricing"),
    link("My Invitations", "میرے دعوت نامے", "/my-invitations"),
    link("Contact", "رابطہ", "/contact"),
  ],
  showLangToggle: true,
  showLogin: true,
  ctaVisible: true,
  ctaLabel: "Create Invitation",
  ctaLabelUr: "دعوت نامہ بنائیں",
  ctaHref: "/categories",
};

export const DEFAULT_FOOTER = {
  logo: "",
  about:
    "Pakistan's most beautiful digital invitations. Design in minutes, share instantly on WhatsApp, and update details anytime — your guests always see the latest version.",
  aboutUr:
    "پاکستان کے سب سے خوبصورت ڈیجیٹل دعوت نامے۔ منٹوں میں بنائیں، فوراً واٹس ایپ پر بھیجیں اور جب چاہیں تفصیلات بدلیں — مہمان ہمیشہ تازہ ترین کارڈ دیکھیں گے۔",
  columns: [
    {
      title: "Explore",
      titleUr: "دیکھیں",
      links: [
        link("All Events", "تمام تقریبات", "/categories"),
        link("Templates", "ڈیزائن", "/templates"),
        link("My Invitations", "میرے دعوت نامے", "/my-invitations"),
        link("Card wording", "کارڈ کی عبارت", "/wording"),
        link("Free greeting cards", "مفت مبارکباد کارڈ", "/greetings"),
        link("Printing services", "پرنٹنگ سروسز", "/print"),
      ],
    },
    {
      title: "Support",
      titleUr: "مدد",
      links: [
        link("WhatsApp Support", "واٹس ایپ پر رابطہ", WHATSAPP_HREF),
        link("Contact us", "ہم سے رابطہ", "/contact"),
        link("FAQs", "عام سوالات", "/contact#faq"),
        link("Customer reviews", "صارفین کی رائے", "/#reviews"),
        link("Pricing", "قیمتیں", "/#pricing"),
      ],
    },
    {
      title: "Legal",
      titleUr: "قانونی",
      links: [
        link("Terms & Conditions", "شرائط و ضوابط", "/terms"),
        link("Privacy Policy", "پرائیویسی پالیسی", "/privacy"),
        link("Cookies", "کوکیز", "/privacy#cookies"),
      ],
    },
  ],
  showSocial: true,
  copyright: "© {year} Dastak. Crafted with love.",
  copyrightUr: "© {year} Dastak. محبت سے تیار کردہ۔",
};

// ---------- sanitising (admin API) ----------

/** Site paths, #anchors, http(s), mailto:, tel: and the WhatsApp shortcut. Anything else (e.g. javascript:) is dropped. */
export function cleanHref(v) {
  const s = str(v, 400);
  if (!s) return "";
  if (s === WHATSAPP_HREF) return s;
  if (/^\/(?!\/)/.test(s) || s.startsWith("#")) return s;
  if (/^https?:\/\/[^\s]+$/i.test(s)) return s;
  if (/^(mailto|tel):[^\s]+$/i.test(s)) return s;
  return "";
}

/** A logo is a site path (e.g. /logo/new.webp) or an https:// image URL; blank = the built-in Dastak logo. */
const cleanLogo = (v) => {
  const s = str(v, 400);
  return /^\/(?!\/)[^\s]*$/.test(s) || /^https:\/\/[^\s]+$/.test(s) ? s : "";
};

const bool = (v, d = true) => (typeof v === "boolean" ? v : d);

function cleanLinks(list, max) {
  return (Array.isArray(list) ? list : [])
    .slice(0, max)
    .map((l) => ({
      label: str(l?.label, 60),
      labelUr: str(l?.labelUr, 60),
      href: cleanHref(l?.href),
      visible: bool(l?.visible),
    }))
    .filter((l) => l.label && l.href);
}

export function cleanHeader(b) {
  const h = b && typeof b === "object" ? b : {};
  return {
    logo: cleanLogo(h.logo),
    links: cleanLinks(h.links, MAX_HEADER_LINKS),
    showLangToggle: bool(h.showLangToggle),
    showLogin: bool(h.showLogin),
    ctaVisible: bool(h.ctaVisible),
    ctaLabel: str(h.ctaLabel, 40) || DEFAULT_HEADER.ctaLabel,
    ctaLabelUr: str(h.ctaLabelUr, 40),
    ctaHref: cleanHref(h.ctaHref) || DEFAULT_HEADER.ctaHref,
  };
}

export function cleanFooter(b) {
  const f = b && typeof b === "object" ? b : {};
  return {
    logo: cleanLogo(f.logo),
    about: str(f.about, 600),
    aboutUr: str(f.aboutUr, 600),
    columns: (Array.isArray(f.columns) ? f.columns : [])
      .slice(0, MAX_FOOTER_COLUMNS)
      .map((c) => ({ title: str(c?.title, 40), titleUr: str(c?.titleUr, 40), links: cleanLinks(c?.links, MAX_COLUMN_LINKS) }))
      .filter((c) => c.title || c.links.length),
    showSocial: bool(f.showSocial),
    copyright: str(f.copyright, 200),
    copyrightUr: str(f.copyrightUr, 200),
  };
}

// ---------- rendering helpers ----------

/** Resolves the WhatsApp shortcut; returns "" when it can't be resolved (the link is then hidden). */
export function resolveHref(href, whatsapp) {
  if (href === WHATSAPP_HREF) return whatsapp ? `https://wa.me/${whatsapp}` : "";
  return href;
}

export const isExternal = (href) => /^https?:\/\//i.test(href);
