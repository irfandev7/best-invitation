import { WordingLibrary } from "@/components/site/WordingLibrary";
import { getCategories } from "@/lib/db";
import { catName } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Invitation Card Wording — Urdu, English & Roman Urdu",
  description: "Free ready-made wording for wedding, Nikah, Mehndi, Walima, birthday and Aqiqah cards in Urdu, English and Roman Urdu. Copy it or use it in our card editor.",
  path: "/wording",
});

export default async function WordingPage() {
  const [categories, { t, lang }] = await Promise.all([getCategories(), getT()]);
  return (
    <div className="relative">
      <div className="absolute inset-0 -z-10 bg-aurora" />
      <div className="mx-auto max-w-6xl px-5 pb-10 pt-32">
        <div className="text-center">
          <div className="font-[family-name:var(--font-urdu)] text-2xl text-gold">کارڈ کی عبارت</div>
          <h1 className="mt-2 font-display text-4xl text-white md:text-6xl">{t("Card wording for every occasion", "ہر موقع کے لیے کارڈ کی عبارت")}</h1>
          <p className="mx-auto mt-4 max-w-xl text-white/55">
            {t(
              "Free ready-made text in English, Urdu and Roman Urdu. Copy it, or pick it inside the card editor in one tap.",
              "انگریزی، اردو اور رومن اردو میں مفت تیار عبارت۔ کاپی کریں یا کارڈ ایڈیٹر میں ایک ٹیپ سے لگائیں۔",
            )}
          </p>
        </div>
        <WordingLibrary categories={categories.map((c) => ({ id: c.id, name: catName(lang, c), icon: c.icon, color: c.color }))} />
      </div>
    </div>
  );
}
