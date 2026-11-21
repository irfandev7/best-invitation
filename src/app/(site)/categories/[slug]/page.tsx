import Link from "next/link";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/site/Reveal";
import { TemplateTile } from "@/components/site/TemplateTile";
import { getCategories, getCategory, getSettings, getTemplates } from "@/lib/db";
import { catName, catTagline } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const c = await getCategory((await params).slug);
  const { t, lang } = await getT();
  return { title: c ? t(`${c.name} Invitations`, `${catName(lang, c)} کے دعوت نامے`) : t("Invitations", "دعوت نامے") };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category || !category.active) notFound();
  const [templates, categories, settings, { t, lang }] = await Promise.all([getTemplates({ categoryId: category.id }), getCategories(), getSettings(), getT()]);

  return (
    <div className="relative">
      <div className="absolute inset-0 -z-10 h-[500px]" style={{ background: `radial-gradient(60% 60% at 50% 0%, ${category.color}40, transparent 70%)` }} />
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-32">
        <div className="scrollbar-thin -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 pb-2">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/categories/${c.slug}`}
              className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${c.id === category.id ? "btn-gold" : "btn-ghost text-white/75"}`}
            >
              {c.icon} {catName(lang, c)}
            </Link>
          ))}
        </div>
        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("Step 2 of 3 • Pick a card", "دوسرا قدم • کارڈ منتخب کریں")}</div>
          <h1 className="mt-3 font-display text-4xl text-white md:text-6xl">
            {category.icon} {t(`${category.name} Invitations`, `${catName(lang, category)} کے دعوت نامے`)}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-white/55">{catTagline(lang, category)}۔ {t(`${templates.length} designs available.`, `${templates.length} ڈیزائن دستیاب ہیں۔`)}</p>
        </div>
        {templates.length === 0 ? (
          <p className="mt-16 text-center text-white/50">{t("New designs coming soon for this event.", "اس تقریب کے نئے ڈیزائن جلد آ رہے ہیں۔")}</p>
        ) : (
          <div className="mt-14 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
            {templates.map((t, i) => (
              <Reveal key={t.id} delay={(i % 4) * 0.07}>
                <TemplateTile template={t} category={category} currency={settings.currency} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
