import Link from "next/link";
import { CategoryTile, Customise, HelpBand, HowItWorks, PrintTeam, SectionHead, WhyUs } from "@/components/print/PrintSections";
import { WhatsIcon } from "@/components/site/WhatsIcon";
import { pick } from "@/lib/headerFooter";
import { getContact, getPrintCategories, getPrintSettings, getSettings, listPrintProducts } from "@/lib/db";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Printing Services: Wedding Cards, Boxes, Banners & Visiting Cards",
  description:
    "Bulk printing across Pakistan: wedding cards, mithai boxes, panaflex banners, visiting cards, flyers, stickers, letterheads and shagun envelopes. Use our designs or send your own.",
  path: "/print",
});

export default async function PrintHub() {
  const [settings, categories, products, site, contact, { lang, t }] = await Promise.all([
    getPrintSettings(),
    getPrintCategories(),
    listPrintProducts(),
    getSettings(),
    getContact(),
    getT(),
  ]);
  const open = settings.enabled;
  const fastest = products.length ? Math.min(...products.map((p) => p.deliveryDays)) : 3;
  const byKind = (id) => products.filter((p) => p.kind === id);

  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 -z-10 h-[680px] bg-aurora" />

      <section className="mx-auto max-w-7xl px-5 pb-10 pt-32 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-snow/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" /> {t("Printing services · delivered across Pakistan", "پرنٹنگ سروسز · پورے پاکستان میں ڈیلیوری")}
        </div>
        <h1 className="mx-auto mt-5 max-w-4xl font-display text-4xl leading-tight text-white md:text-6xl">{pick(lang, settings.heading, settings.headingUr)}</h1>
        {settings.intro ? <p className="mx-auto mt-5 max-w-2xl text-white/65 md:text-lg">{pick(lang, settings.intro, settings.introUr)}</p> : null}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="#categories" className="btn-gold rounded-full px-7 py-3.5 text-sm">{t("Browse products", "مصنوعات دیکھیں")}</a>
          {contact.whatsapp ? (
            <a href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent("Salam! I'd like a printing quote.")}`} target="_blank" rel="noreferrer" className="btn-ghost inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm text-white">
              <WhatsIcon className="h-4 w-4 text-emerald-500" /> {t("Get a quote", "قیمت معلوم کریں")}
            </a>
          ) : null}
        </div>
        <dl className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            [products.length.toLocaleString("en-US"), t("ready designs", "تیار ڈیزائن")],
            [categories.length, t("product types", "اقسام")],
            [t(`${fastest} days`, `${fastest} دن`), t("fastest delivery", "تیز ترین ڈیلیوری")],
            [t("Bulk", "تھوک"), t("prices that drop", "کم ہوتی قیمتیں")],
          ].map(([v, l]) => (
            <div key={l} className="rounded-2xl border border-white/10 bg-snow/80 px-4 py-3 shadow-sm">
              <dt className="font-display text-2xl text-gold">{v}</dt>
              <dd className="text-xs text-white/55">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="categories" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-14">
        <SectionHead
          kicker={t("What we print", "ہم کیا چھاپتے ہیں")}
          title={t("Choose what you need printed", "منتخب کریں کیا چھپوانا ہے")}
          text={open ? t("Each category has its own designs, sizes and bulk prices.", "ہر قسم کے اپنے ڈیزائن، سائز اور تھوک قیمتیں ہیں۔") : t("Online ordering opens soon, message us for a quote meanwhile.", "آن لائن آرڈر جلد شروع ہوں گے، تب تک قیمت کے لیے پیغام بھیجیں۔")}
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c, i) => (
            <CategoryTile key={c.id} category={c} index={i} products={byKind(c.id)} currency={site.currency} lang={lang} t={t} />
          ))}
        </div>
      </section>

      <Customise t={t} />
      <HowItWorks t={t} fastest={fastest} />
      <WhyUs t={t} />
      <PrintTeam team={settings.team} lang={lang} t={t} />

      {open && products.length ? (
        <section className="mx-auto max-w-7xl px-5 pb-6 text-center">
          <Link href="/print/order" className="btn-gold rounded-full px-7 py-3.5 text-sm">{t("Start a bulk order →", "تھوک آرڈر شروع کریں ←")}</Link>
        </section>
      ) : null}
      <HelpBand t={t} whatsapp={contact.whatsapp} message="Salam! I'd like a quote for a custom print order." />
    </div>
  );
}
