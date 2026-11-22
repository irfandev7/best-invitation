import Link from "next/link";
import { ChipScroller } from "@/components/site/ChipScroller";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/site/Reveal";
import { TemplateTile } from "@/components/site/TemplateTile";
import { getCategories, getCategory, getSettings, getTemplates } from "@/lib/db";
import { catName, catTagline } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbLd, NO_INDEX, pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const c = await getCategory((await params).slug);
  const { t, lang } = await getT();
  if (!c || !c.active) return { title: t("Invitations", "دعوت نامے"), ...NO_INDEX };
  return pageMeta({
    title: t(`${c.name} Invitation Cards`, `${catName(lang, c)} کے دعوت نامے`),
    description: `${c.tagline ? `${c.tagline}. ` : ""}Beautiful digital ${c.name.toLowerCase()} invitation cards — customise online in minutes, share on WhatsApp and collect RSVPs.`,
    path: `/categories/${c.slug}`,
  });
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category || !category.active) notFound();
  const [templates, categories, settings, { t, lang }] = await Promise.all([getTemplates({ categoryId: category.id }), getCategories(), getSettings(), getT()]);

  return (
    <div className="relative">
      <JsonLd data={breadcrumbLd([["Home", "/"], ["Events", "/categories"], [category.name, `/categories/${category.slug}`]])} />
      <div className="absolute inset-0 -z-10 h-[500px]" style={{ background: `radial-gradient(60% 60% at 50% 0%, ${category.color}40, transparent 70%)` }} />
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-32">
        <ChipScroller className="mb-10">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/categories/${c.slug}`}
              data-active={c.id === category.id}
              aria-current={c.id === category.id ? "page" : undefined}
              className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm transition ${c.id === category.id ? "btn-gold" : "btn-ghost text-white/75 hover:text-white"}`}
            >
              <CategoryIcon id={c.id} emoji={c.icon} color={c.color} className="h-5 w-5" /> {catName(lang, c)}
            </Link>
          ))}
        </ChipScroller>
        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("Step 2 of 3 • Pick a card", "دوسرا قدم • کارڈ منتخب کریں")}</div>
          <h1 className="mt-3 font-display text-4xl text-white md:text-6xl">
            <CategoryIcon id={category.id} emoji={category.icon} color={category.color} className="me-2 inline-block h-[1em] w-[1em] align-[-0.12em]" />
            {t(`${category.name} Invitations`, `${catName(lang, category)} کے دعوت نامے`)}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-white/55">{catTagline(lang, category)}{lang === "ur" ? "۔ " : ". "}{t(`${templates.length} designs available.`, `${templates.length} ڈیزائن دستیاب ہیں۔`)}</p>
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
