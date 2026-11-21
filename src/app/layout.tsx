import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: { default: "Best Invitation — Stunning 3D Digital Invitations", template: "%s | Best Invitation" },
  description:
    "Create beautiful digital invitation cards for weddings, mehndi, birthdays, aqiqah and more. Customise in minutes, share on WhatsApp and update anytime.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html
      lang={lang}
      dir={lang === "ur" ? "rtl" : "ltr"}
      className={`${script.variable} ${serif.variable} ${classic.variable} ${elegant.variable} ${round.variable} ${sans.variable} ${arabic.variable} ${urdu.variable}`}
    >
      <body>
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
