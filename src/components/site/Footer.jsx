import Link from "next/link";
import { getT } from "@/lib/i18n-server";
import { Logo } from "./Navbar";

export async function Footer({ whatsapp }) {
  const { t } = await getT();
  return (
    <footer className="relative mt-24 border-t border-white/5 bg-ink-2/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/55">
            {t(
              "Pakistan's most beautiful digital invitations. Design in minutes, share instantly on WhatsApp, and update details anytime — your guests always see the latest version.",
              "پاکستان کے سب سے خوبصورت ڈیجیٹل دعوت نامے۔ منٹوں میں بنائیں، فوراً واٹس ایپ پر بھیجیں اور جب چاہیں تفصیلات بدلیں — مہمان ہمیشہ تازہ ترین کارڈ دیکھیں گے۔",
            )}
          </p>
        </div>
        <div>
          <div className="mb-3 text-sm font-semibold text-white">{t("Explore", "دیکھیں")}</div>
          <ul className="space-y-2 text-sm text-white/55">
            <li><Link href="/categories" className="hover:text-gold">{t("All Events", "تمام تقریبات")}</Link></li>
            <li><Link href="/templates" className="hover:text-gold">{t("Templates", "ڈیزائن")}</Link></li>
            <li><Link href="/my-invitations" className="hover:text-gold">{t("My Invitations", "میرے دعوت نامے")}</Link></li>
            <li><Link href="/wording" className="hover:text-gold">{t("Card wording", "کارڈ کی عبارت")}</Link></li>
            <li><Link href="/greetings" className="hover:text-gold">{t("Free greeting cards", "مفت مبارکباد کارڈ")}</Link></li>
          </ul>
        </div>
        <div>
          <div className="mb-3 text-sm font-semibold text-white">{t("Support", "مدد")}</div>
          <ul className="space-y-2 text-sm text-white/55">
            <li>
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-gold">
                {t("WhatsApp Support", "واٹس ایپ پر رابطہ")}
              </a>
            </li>
            <li><Link href="/contact" className="hover:text-gold">{t("Contact us", "ہم سے رابطہ")}</Link></li>
            <li><Link href="/contact#faq" className="hover:text-gold">{t("FAQs", "عام سوالات")}</Link></li>
            <li><Link href="/#reviews" className="hover:text-gold">{t("Customer reviews", "صارفین کی رائے")}</Link></li>
            <li><Link href="/#pricing" className="hover:text-gold">{t("Pricing", "قیمتیں")}</Link></li>
            <li><Link href="/admin" className="hover:text-gold">{t("Admin", "ایڈمن")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 py-5 text-center text-xs text-white/40">
        © {new Date().getFullYear()} Best Invitation. {t("Crafted with love.", "محبت سے تیار کردہ۔")}
      </div>
    </footer>
  );
}
