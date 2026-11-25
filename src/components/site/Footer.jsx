import Link from "next/link";
import { getT } from "@/lib/i18n-server";

export async function Footer({ whatsapp }) {
  const { t } = await getT();
  return (
    <footer className="on-olive relative mt-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-3 lg:grid-cols-5">
        <div className="sm:col-span-3 lg:col-span-2">
          {/* The olive logo sits on a white plate so it shows on the olive footer. */}
          <Link href="/" dir="ltr" aria-label="Dastak — home" className="inline-block rounded-2xl bg-snow px-4 py-3 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/dastak-full.webp" alt="Dastak — Create, Invite, Celebrate" width={660} height={219} className="h-20 w-auto" loading="lazy" />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
            {t(
              "Pakistan's most beautiful digital invitations. Design in minutes, share instantly on WhatsApp, and update details anytime — your guests always see the latest version.",
              "پاکستان کے سب سے خوبصورت ڈیجیٹل دعوت نامے۔ منٹوں میں بنائیں، فوراً واٹس ایپ پر بھیجیں اور جب چاہیں تفصیلات بدلیں — مہمان ہمیشہ تازہ ترین کارڈ دیکھیں گے۔",
            )}
          </p>
        </div>
        <div>
          <div className="mb-3 text-sm font-semibold text-white">{t("Explore", "دیکھیں")}</div>
          <ul className="space-y-2 text-sm text-white/75">
            <li><Link href="/categories" className="hover:text-gold">{t("All Events", "تمام تقریبات")}</Link></li>
            <li><Link href="/templates" className="hover:text-gold">{t("Templates", "ڈیزائن")}</Link></li>
            <li><Link href="/my-invitations" className="hover:text-gold">{t("My Invitations", "میرے دعوت نامے")}</Link></li>
            <li><Link href="/wording" className="hover:text-gold">{t("Card wording", "کارڈ کی عبارت")}</Link></li>
            <li><Link href="/greetings" className="hover:text-gold">{t("Free greeting cards", "مفت مبارکباد کارڈ")}</Link></li>
          </ul>
        </div>
        <div>
          <div className="mb-3 text-sm font-semibold text-white">{t("Support", "مدد")}</div>
          <ul className="space-y-2 text-sm text-white/75">
            {whatsapp ? (
              <li>
                <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-gold">
                  {t("WhatsApp Support", "واٹس ایپ پر رابطہ")}
                </a>
              </li>
            ) : null}
            <li><Link href="/contact" className="hover:text-gold">{t("Contact us", "ہم سے رابطہ")}</Link></li>
            <li><Link href="/contact#faq" className="hover:text-gold">{t("FAQs", "عام سوالات")}</Link></li>
            <li><Link href="/#reviews" className="hover:text-gold">{t("Customer reviews", "صارفین کی رائے")}</Link></li>
            <li><Link href="/#pricing" className="hover:text-gold">{t("Pricing", "قیمتیں")}</Link></li>
            {/* <li><Link href="/admin" className="hover:text-gold">{t("Admin", "ایڈمن")}</Link></li> */}
          </ul>
        </div>
        <div>
          <div className="mb-3 text-sm font-semibold text-white">{t("Legal", "قانونی")}</div>
          <ul className="space-y-2 text-sm text-white/75">
            <li><Link href="/terms" className="hover:text-gold">{t("Terms & Conditions", "شرائط و ضوابط")}</Link></li>
            <li><Link href="/privacy" className="hover:text-gold">{t("Privacy Policy", "پرائیویسی پالیسی")}</Link></li>
            <li><Link href="/privacy#cookies" className="hover:text-gold">{t("Cookies", "کوکیز")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15 py-5 text-center text-xs text-white/65">
        © {new Date().getFullYear()} Dastak. {t("Crafted with love.", "محبت سے تیار کردہ۔")}
      </div>
    </footer>
  );
}
