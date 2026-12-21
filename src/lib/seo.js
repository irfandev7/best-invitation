import { siteUrl } from "./utils";

/** Search engine / social sharing helpers. Set NEXT_PUBLIC_SITE_URL to the live domain. */

export const SITE_NAME = "Dastak Dai";
export const SITE_TAGLINE = "Digital Invitation Cards for WhatsApp";
export const DEFAULT_DESCRIPTION =
  "Create beautiful digital invitation cards for Shaadi, Mehndi, Nikah, Walima, birthdays, Aqiqah and more. Customise in minutes, share on WhatsApp, collect RSVPs and update anytime.";
export const KEYWORDS = [
  "digital invitation card",
  "online wedding card",
  "WhatsApp invitation",
  "e-invite Pakistan",
  "shaadi card",
  "mehndi invitation",
  "nikah card",
  "walima invitation",
  "birthday invitation card",
  "aqiqah card",
  "Urdu invitation card",
  "RSVP invitation",
];

/** Absolute URL for a site path. */
export const absUrl = (path = "/") => `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;

/**
 * Metadata for a public, indexable page: title, description, canonical URL,
 * Open Graph and Twitter cards. Pass `image` to override the site's share image.
 */
export function pageMeta({ title, description = DEFAULT_DESCRIPTION, path = "/", image = DEFAULT_OG_IMAGE, absoluteTitle = false }) {
  const ogTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  // A page's openGraph/twitter replace the root layout's, so the shared fields are repeated here.
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { ...OG_BASE, title: ogTitle, description, url: path, images: [image] },
    twitter: { card: "summary_large_image", title: ogTitle, description, images: [image] },
  };
}

/** The generated share image (src/app/opengraph-image.jsx). */
export const DEFAULT_OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME}, digital invitation cards for WhatsApp` };
export const OG_BASE = { type: "website", siteName: SITE_NAME, locale: "en_PK", alternateLocale: ["ur_PK"] };

/** For pages that must never appear in search results (accounts, editors, admin). */
export const NO_INDEX = { robots: { index: false, follow: false, googleBot: { index: false, follow: false } } };

/* ---------- Structured data (schema.org JSON-LD) ---------- */

/** The business itself, with contact details and social profiles from Admin → Contact page. */
export function organizationLd(contact) {
  const sameAs = ["facebook", "instagram", "tiktok", "youtube"].map((k) => contact?.[k]).filter(Boolean);
  const phone = contact?.whatsapp ? `+${contact.whatsapp}` : contact?.phone;
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absUrl("/#organization"),
    name: SITE_NAME,
    url: absUrl("/"),
    logo: absUrl("/apple-icon.png"),
    description: DEFAULT_DESCRIPTION,
    ...(contact?.email ? { email: contact.email } : {}),
    ...(contact?.address ? { address: contact.address } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(phone || contact?.email
      ? {
          contactPoint: [
            {
              "@type": "ContactPoint",
              contactType: "customer support",
              ...(phone ? { telephone: phone } : {}),
              ...(contact?.email ? { email: contact.email } : {}),
              availableLanguage: ["English", "Urdu"],
              areaServed: "PK",
            },
          ],
        }
      : {}),
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absUrl("/#website"),
    name: SITE_NAME,
    url: absUrl("/"),
    inLanguage: ["en", "ur"],
    publisher: { "@id": absUrl("/#organization") },
  };
}

/** FAQ rich result. Uses the English text, which matches what crawlers see. */
export function faqLd(faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

/** `items`: [[name, path], …] from the home page down. */
export function breadcrumbLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absUrl(path) })),
  };
}
