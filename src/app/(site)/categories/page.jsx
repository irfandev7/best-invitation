import Link from "next/link";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { Reveal } from "@/components/site/Reveal";
import { getCategories, getTemplates } from "@/lib/db";
import { catName, catTagline } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Invitation Cards for Every Event — Shaadi, Mehndi, Birthday & more",
  description: "Choose your event — Nikah, Mehndi, Barat, Walima, birthday, Aqiqah, Eid and more — and pick a beautiful digital invitation card to share on WhatsApp.",
  path: "/categories",
});

export default async function CategoriesPage() {
  const [categories, templates, { t, lang }] = await Promise.all([getCategories(), getTemplates(), getT()]);
  return (
    <div className="relative">
      <div className="absolute inset-0 -z-10 bg-aurora" />
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-32">
        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("Step 1 of 3", "پہلا قدم (3 میں سے)")}</div>
          <h1 className="mt-3 font-display text-4xl text-white md:text-6xl">{t("What are you celebrating?", "آپ کس خوشی کا جشن منا رہے ہیں؟")}</h1>
          <p className="mx-auto mt-4 max-w-xl text-white/55">{t("Select your event to see cards designed especially for it.", "اپنی تقریب منتخب کریں اور اس کے لیے خاص ڈیزائن دیکھیں۔")}</p>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => {
            const count = templates.filter((t) => t.categoryIds.includes(c.id)).length;
            return (
              <Reveal key={c.id} delay={(i % 3) * 0.08}>
                <Link
                  href={`/categories/${c.slug}`}
                  className="group glass relative flex items-center gap-5 overflow-hidden rounded-3xl p-6 transition duration-300 hover:-translate-y-1 hover:border-gold/40"
                >
                  <div className="absolute -start-10 -top-10 h-40 w-40 rounded-full opacity-25 blur-3xl transition group-hover:opacity-50" style={{ background: c.color }} />
                  <div className="perspective">
                    <div
                      className="relative grid h-20 w-20 place-items-center rounded-2xl text-4xl ring-1 ring-white/10 transition-transform duration-700 group-hover:[transform:rotateY(360deg)]"
                      style={{ background: `linear-gradient(135deg, ${c.color}55, ${c.color}15)`, transformStyle: "preserve-3d" }}
                    >
                      <CategoryIcon id={c.id} emoji={c.icon} color={c.color} className="h-12 w-12 drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]" />
                    </div>
                  </div>
                  <div className="relative flex-1">
                    <div className="text-xl font-semibold text-white">{catName(lang, c)}</div>
                    <div className="mt-1 text-sm text-white/55">{catTagline(lang, c)}</div>
                    <div className="mt-3 text-xs font-medium text-gold">{t(`${count} designs →`, `${count} ڈیزائن ←`)}</div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </div>
  );
}
