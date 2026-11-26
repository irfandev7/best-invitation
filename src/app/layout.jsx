import {
  Amiri,
  Cinzel,
  Cormorant_Garamond,
  Fredoka,
  Great_Vibes,
  Noto_Nastaliq_Urdu,
  Playfair_Display,
  Poppins,
} from "next/font/google";
import { LangProvider } from "@/components/i18n/LangProvider";
import { getLang } from "@/lib/i18n-server";
import { DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE, KEYWORDS, OG_BASE, SITE_NAME, SITE_TAGLINE } from "@/lib/seo";
import { siteUrl } from "@/lib/utils";
import { extraFontVars } from "./fonts";
import "./globals.css";

const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-script" });
const serif = Playfair_Display({ subsets: ["latin"], variable: "--font-serif" });
const classic = Cinzel({ subsets: ["latin"], variable: "--font-classic" });
const elegant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"], variable: "--font-elegant" });
const round = Fredoka({ subsets: ["latin"], variable: "--font-round" });
const sans = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700", "800"], variable: "--font-sans" });
// No generated fallback face: it would cover Latin text. The font itself only covers Urdu letters,
// so it can safely sit first in every font stack.
const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-urdu", adjustFontFallback: false });
const arabic = Amiri({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-arabic" });

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${SITE_NAME} — ${SITE_TAGLINE}`, template: `%s | ${SITE_NAME}` },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: KEYWORDS,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "events",
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: { ...OG_BASE, title: `${SITE_NAME} — ${SITE_TAGLINE}`, description: DEFAULT_DESCRIPTION, images: [DEFAULT_OG_IMAGE] },
  twitter: { card: "summary_large_image", title: `${SITE_NAME} — ${SITE_TAGLINE}`, description: DEFAULT_DESCRIPTION, images: [DEFAULT_OG_IMAGE] },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  // Search Console / Bing Webmaster ownership codes (optional, from .env.local).
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
};

export const viewport = {
  themeColor: "#556b2f",
  colorScheme: "dark",
};

export default async function RootLayout({ children }) {
  const lang = await getLang();
  return (
    <html
      lang={lang}
      dir={lang === "ur" ? "rtl" : "ltr"}
      className={`${script.variable} ${serif.variable} ${classic.variable} ${elegant.variable} ${round.variable} ${sans.variable} ${arabic.variable} ${urdu.variable} ${extraFontVars}`}
    >
      <body>
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
