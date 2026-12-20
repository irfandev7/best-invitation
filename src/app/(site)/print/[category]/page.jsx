import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintCatalog } from "@/components/print/PrintCatalog";
import { HelpBand, HowItWorks, minQtyText } from "@/components/print/PrintSections";
import { WhatsIcon } from "@/components/site/WhatsIcon";
import { getContact, getPrintCategories, getPrintSettings, getSettings, listPrintProducts } from "@/lib/db";
import { pick } from "@/lib/headerFooter";
import { getT } from "@/lib/i18n-server";
import { lowestUnitPrice, money } from "@/lib/print";
import { findCategory } from "@/lib/printCategories";
import { pageMeta } from "@/lib/seo";

async function load(slug) {
  const categories = await getPrintCategories();
  const category = findCategory(categories, slug);
  return { categories, category: category?.slug === slug ? category : null };
}

export async function generateMetadata({ params }) {
  const { category: slug } = await params;
  const { category: c } = await load(slug);
  if (!c) return { title: "Not found", robots: { index: false } };
  return pageMeta({
    title: `${c.name} Printing in Bulk`,
    description: `${c.tagline} Order ${c.name.toLowerCase()} in bulk online — use our designs or send your own, delivered across Pakistan.`,
    path: `/print/${c.slug}`,
  });
}

export default async function PrintCategoryPage({ params }) {
  const { category: slug } = await params;
  const { categories, category: c } = await load(slug);
  if (!c) notFound();
  const [settings, all, site, contact, { lang, t }] = await Promise.all([getPrintSettings(), listPrintProducts(), getSettings(), getContact(), getT()]);
  const products = all.filter((p) => p.kind === c.id);
  const open = settings.enabled && products.length > 0;
  const name = pick(lang, c.name, c.nameUr);
  const fastest = products.length ? Math.min(...products.map((p) => p.deliveryDays)) : 3;
  const minQty = products.length ? Math.min(...products.map((p) => p.minQty)) : 0;
  const from = products.length ? Math.min(...products.map(lowestUnitPrice)) : 0;
  const others = categories.filter((x) => x.id !== c.id);

  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-aurora" />

      <section className="mx-auto max-w-7xl px-5 pb-8 pt-28">
        <nav aria-label={t("Breadcrumb", "راستہ")} className="text-sm text-white/50">
          <Link href="/print" className="hover:text-gold">{t("Printing", "پرنٹنگ")}</Link>
          <span className="mx-2">/</span>
          <span className="text-white/80">{name}</span>
        </nav>
        <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-snow text-2xl shadow-sm ring-1 ring-white/10">{c.icon}</div>
            <h1 className="mt-4 font-display text-4xl leading-tight text-white md:text-5xl">{name}</h1>
            {c.tagline ? <p className="mt-3 text-white/65 md:text-lg">{pick(lang, c.tagline, c.taglineUr)}</p> : null}
          </div>
          {open ? (
            <div className="flex flex-wrap gap-3">
              <Link href={`/print/order?product=${products[0].id}&design=own`} className="btn-ghost rounded-full px-6 py-3 text-sm text-white">{t("Print my own design", "اپنا ڈیزائن چھپوائیں")}</Link>
              <a href="#designs" className="btn-gold rounded-full px-6 py-3 text-sm">{t("Choose a design ↓", "ڈیزائن چنیں ↓")}</a>
            </div>
          ) : null}
        </div>
        {open ? (
          <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              [t("Designs", "ڈیزائن"), products.length],
              [t("Starting price", "ابتدائی قیمت"), `${money(from, site.currency)} / ${t(c.unit || "piece", c.unitUr || "عدد")}`],
              [t("Minimum order", "کم از کم آرڈر"), minQtyText(t, c, minQty)],
              [t("Delivery", "ڈیلیوری"), t(`from ${fastest} days`, `${fastest} دن سے`)],
            ].map(([l, v]) => (
              <div key={l} className="rounded-2xl border border-white/10 bg-snow/80 px-4 py-3 shadow-sm">
                <dt className="text-xs text-white/50">{l}</dt>
                <dd className="mt-0.5 font-semibold text-white">{v}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </section>

      <section id="designs" className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-10">
        {open ? (
          <PrintCatalog products={products} categories={categories} currency={site.currency} />
        ) : (
          <div className="glass mx-auto max-w-xl rounded-3xl p-10 text-center">
            <div className="font-display text-2xl text-white">{t("Designs coming soon", "ڈیزائن جلد آرہے ہیں")}</div>
            <p className="mt-2 text-sm text-white/60">{t(`We print ${c.name.toLowerCase()} — message us on WhatsApp for a quote.`, `ہم ${c.nameUr || c.name} چھاپتے ہیں — قیمت کے لیے واٹس ایپ کریں۔`)}</p>
            {contact.whatsapp ? (
              <a href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(`Salam! I'd like a quote for ${c.name}.`)}`} target="_blank" rel="noreferrer" className="btn-gold mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm">
                <WhatsIcon className="h-4 w-4" /> WhatsApp
              </a>
            ) : null}
          </div>
        )}
      </section>

      <HowItWorks t={t} fastest={fastest} />

      {others.length ? (
        <section className="mx-auto max-w-7xl px-5 py-10">
          <h2 className="mb-5 font-display text-2xl text-white">{t("More printing", "مزید پرنٹنگ")}</h2>
          <div className="flex flex-wrap gap-3">
            {others.map((x) => (
              <Link key={x.id} href={`/print/${x.slug}`} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-snow px-4 py-2.5 text-sm text-white shadow-sm transition hover:border-gold/50 hover:text-gold">
                <span>{x.icon}</span> {pick(lang, x.name, x.nameUr)}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <HelpBand t={t} whatsapp={contact.whatsapp} message={`Salam! I have a question about ${c.name}.`} />
    </div>
  );
}
