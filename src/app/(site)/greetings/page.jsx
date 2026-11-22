import { GreetingStudio } from "@/components/greetings/GreetingStudio";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "500+ Free Greeting Cards — Eid, Jumma, Birthday & more",
  description: "Free greeting cards for Eid, Ramadan, Jumma, 14 August, birthdays, weddings and more. Add your name, download in HD and share on WhatsApp.",
  path: "/greetings",
});

export default async function GreetingsPage() {
  const { t } = await getT();
  return (
    <div className="relative">
      <div className="absolute inset-0 -z-10 bg-aurora" />
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-32">
        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("100% free", "بالکل مفت")}</div>
          <h1 className="mt-3 font-display text-4xl text-white md:text-6xl">{t("Greeting cards to download", "مبارکباد کارڈ ڈاؤن لوڈ کریں")}</h1>
          <p className="mx-auto mt-4 max-w-xl text-white/55">
            {t(
              "500+ free cards for Eid, Ramadan, Jumma, 14 August, birthdays, weddings, babies and more. Add your name, download in HD and share on WhatsApp.",
              "عید، رمضان، جمعہ، 14 اگست، سالگرہ، شادی، بچوں اور بہت سے مواقع کے 500 سے زیادہ مفت کارڈ۔ اپنا نام لکھیں، HD میں ڈاؤن لوڈ کریں اور واٹس ایپ پر بھیجیں۔",
            )}
          </p>
        </div>
        <GreetingStudio />
      </div>
    </div>
  );
}
