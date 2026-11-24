import { EventDirectory, eventOverview } from "@/components/site/EventDirectory";
import { FeaturedEvents } from "@/components/site/FeaturedEvents";
import { getCategories, getTemplates } from "@/lib/db";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Invitation Cards for Every Event — Shaadi, Mehndi, Birthday & more",
  description: "Choose your event — Nikah, Mehndi, Barat, Walima, birthday, Aqiqah, Eid and more — and pick a beautiful digital invitation card to share on WhatsApp.",
  path: "/categories",
});

export default async function CategoriesPage() {
  const [categories, templates, { t, lang }] = await Promise.all([getCategories(), getTemplates(), getT()]);
  const events = eventOverview(categories, templates);
  return (
    <div className="relative">
      <div className="absolute inset-0 -z-10 bg-aurora" />
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-32">
        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("Step 1 of 3", "پہلا قدم (3 میں سے)")}</div>
          <h1 className="mt-3 font-display text-4xl text-white md:text-6xl">{t("What are you celebrating?", "آپ کس خوشی کا جشن منا رہے ہیں؟")}</h1>
          <p className="mx-auto mt-4 max-w-xl text-white/55">{t("Select your event to see cards designed especially for it.", "اپنی تقریب منتخب کریں اور اس کے لیے خاص ڈیزائن دیکھیں۔")}</p>
        </div>
        <div className="mt-14">
          <FeaturedEvents items={events.featured} />
        </div>
        <div className="mt-16">
          <EventDirectory categories={categories} counts={events.counts} lang={lang} t={t} detailed />
        </div>
      </div>
    </div>
  );
}
