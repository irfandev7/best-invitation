import { TemplateBrowser } from "@/components/site/TemplateBrowser";
import { getCategories, getSettings, getTemplates } from "@/lib/db";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "All Invitation Card Templates",
  description: "Browse hundreds of premium and free digital invitation card designs — royal, floral, minimal, Islamic and more. Customise online and share on WhatsApp.",
  path: "/templates",
});

export default async function TemplatesPage() {
  const [templates, categories, settings, { t }] = await Promise.all([getTemplates(), getCategories(), getSettings(), getT()]);
  return (
    <div className="relative">
      <div className="absolute inset-0 -z-10 bg-aurora" />
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-32">
        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("The collection", "مکمل کلیکشن")}</div>
          <h1 className="mt-3 font-display text-4xl text-white md:text-6xl">{t("All invitation templates", "تمام دعوت نامہ ڈیزائن")}</h1>
        </div>
        <TemplateBrowser templates={templates} categories={categories} currency={settings.currency} />
      </div>
    </div>
  );
}
