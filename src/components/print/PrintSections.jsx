import Link from "next/link";
import { WhatsIcon } from "@/components/site/WhatsIcon";
import { pick } from "@/lib/headerFooter";
import { lowestUnitPrice, money } from "@/lib/print";
import { unitPlural } from "@/lib/printCategories";
import { ProductArt } from "./ProductArt";

/** Sections shared by the printing hub and the category pages (server components). */

const Icon = ({ d, className = "h-6 w-6" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d={d} />
  </svg>
);

const STEP_ICONS = [
  "M4 7h16l-1.5 11a2 2 0 0 1-2 1.7H7.5a2 2 0 0 1-2-1.7zM9 7V5.5a3 3 0 0 1 6 0V7",
  "M12 3.5l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z",
  "M3.5 7h17v11h-17zM3.5 10.5h17M7 15h3",
  "M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17.5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
];

export function HowItWorks({ t, fastest }) {
  const steps = [
    [t("Choose & order", "منتخب کریں اور آرڈر دیں"), t("Pick a product and the quantity you need, bulk prices drop as you order more.", "پروڈکٹ اور مطلوبہ تعداد چنیں، زیادہ آرڈر پر قیمت کم۔")],
    [t("Share your design", "اپنا ڈیزائن دیں"), t("Use our design with your text, or upload your own artwork or file link.", "ہمارا ڈیزائن اپنی عبارت کے ساتھ لیں، یا اپنا ڈیزائن اپ لوڈ کریں۔")],
    [t("Pay securely", "ادائیگی کریں"), t("JazzCash, Easypaisa or bank transfer, upload the receipt with your order.", "جاز کیش، ایزی پیسہ یا بینک ٹرانسفر، آرڈر کے ساتھ رسید لگائیں۔")],
    [t("We print & deliver", "ہم چھاپ کر پہنچائیں گے"), t(`Proof on WhatsApp, then delivery in as little as ${fastest} days.`, `واٹس ایپ پر پروف، پھر کم از کم ${fastest} دن میں ڈیلیوری۔`)],
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 py-14">
      <SectionHead kicker={t("How it works", "طریقہ کار")} title={t("From order to doorstep in four steps", "آرڈر سے دروازے تک، چار مراحل")} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(([title, text], i) => (
          <div key={i} className="glass relative overflow-hidden rounded-3xl p-6">
            <span className="absolute end-5 top-2 font-display text-6xl leading-none text-gold/[0.08]">{i + 1}</span>
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/10 text-gold"><Icon d={STEP_ICONS[i]} /></div>
            <div className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-gold/80">{t(`Step ${i + 1}`, `مرحلہ ${i + 1}`)}</div>
            <div className="mt-1 font-semibold text-white">{title}</div>
            <p className="mt-1.5 text-sm leading-relaxed text-white/60">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function WhyUs({ t }) {
  const items = [
    ["M4 5h16v14H4zM4 9h16M9 13h6", t("Premium stock & finishes", "اعلیٰ کاغذ اور فنشنگ"), t("Thick card, foil, spot UV, lamination and weatherproof panaflex.", "موٹا کارڈ، فوائل، اسپاٹ یو وی، لیمینیشن اور موسم سے محفوظ فلیکس۔")],
    ["M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z", t("Your design or ours", "آپ کا ڈیزائن یا ہمارا"), t("Hundreds of ready designs, or print your own file exactly as sent.", "سینکڑوں تیار ڈیزائن، یا اپنی فائل بالکل ویسی ہی چھپوائیں۔")],
    ["M4 17l5-5 4 4 7-7M14 9h6v6", t("Bulk pricing", "تھوک قیمت"), t("Clear prices per piece that get lower as your quantity grows.", "فی عدد واضح قیمت جو تعداد بڑھنے پر کم ہوتی ہے۔")],
    ["M5 12l4 4L19 6", t("Proof before print", "چھپائی سے پہلے پروف"), t("We send a proof on WhatsApp and print only after you approve it.", "واٹس ایپ پر پروف بھیجتے ہیں اور آپ کی منظوری کے بعد ہی چھاپتے ہیں۔")],
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 py-14">
      <SectionHead kicker={t("Why Dastak Dai print", "دستک دے پرنٹ کیوں")} title={t("Print quality you can hand out with pride", "ایسا معیار جو آپ فخر سے پیش کریں")} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([d, title, text]) => (
          <div key={title} className="rounded-3xl border border-white/10 bg-snow p-6 card-shadow">
            <div className="grid h-11 w-11 place-items-center rounded-full bg-gold text-snow"><Icon d={d} className="h-5 w-5" /></div>
            <div className="mt-4 font-semibold text-white">{title}</div>
            <p className="mt-1.5 text-sm leading-relaxed text-white/60">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/** What a customer can decide about a printed product. Words only, in the same tiles as the rest of the page. */
export function Customise({ t }) {
  const items = [
    [t("Size", "سائز"), t("Standard sizes for every product, and custom sizes on request.", "ہر پروڈکٹ کے معیاری سائز، اور فرمائش پر اپنا سائز۔")],
    [t("Paper and finish", "کاغذ اور فنشنگ"), t("Card thickness, matte or gloss lamination, foil and spot UV where the product allows it.", "کارڈ کی موٹائی، میٹ یا گلوس لیمینیشن، اور جہاں ممکن ہو فوائل اور اسپاٹ یو وی۔")],
    [t("Quantity", "تعداد"), t("Order the number you need; the price per piece drops as the quantity grows.", "جتنی ضرورت ہو اتنا آرڈر کریں؛ تعداد بڑھنے پر فی عدد قیمت کم ہوتی ہے۔")],
    [t("Your wording", "آپ کی عبارت"), t("Names, dates, venue and any text, in English or Urdu.", "نام، تاریخ، مقام اور کوئی بھی عبارت، انگریزی یا اردو میں۔")],
    [t("Your own design", "آپ کا اپنا ڈیزائن"), t("Send your own file and we print it as it is, or start from one of our designs.", "اپنی فائل بھیجیں، ہم ویسے ہی چھاپیں گے، یا ہمارے کسی ڈیزائن سے شروع کریں۔")],
    [t("Proof and delivery", "پروف اور ڈیلیوری"), t("You approve a proof on WhatsApp first, then we print and deliver to your address.", "پہلے واٹس ایپ پر پروف منظور کریں، پھر ہم چھاپ کر آپ کے پتے پر پہنچاتے ہیں۔")],
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 py-14">
      <SectionHead
        kicker={t("Customisation", "اپنی مرضی کے مطابق")}
        title={t("What you can choose on every order", "ہر آرڈر پر آپ کیا چن سکتے ہیں")}
        text={t("Each product page lists its exact sizes, options and prices.", "ہر پروڈکٹ کے صفحے پر اس کے سائز، آپشن اور قیمتیں درج ہیں۔")}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([title, text]) => (
          <div key={title} className="rounded-3xl border border-white/10 bg-snow p-6 card-shadow">
            <div className="font-semibold text-white">{title}</div>
            <p className="mt-1.5 text-sm leading-relaxed text-white/60">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/** The people who design and print the orders (Admin > Print orders > Settings). Hidden until someone is added. */
export function PrintTeam({ team, lang, t }) {
  if (!team?.length) return null;
  const pick = (en, ur) => (lang === "ur" && ur ? ur : en);
  return (
    <section className="mx-auto max-w-7xl px-5 py-14">
      <SectionHead
        kicker={t("Our team", "ہماری ٹیم")}
        title={t("The people who design and print your order", "آپ کا آرڈر ڈیزائن اور پرنٹ کرنے والے")}
        text={t("Printing is done by our own team, so you always know who is working on your order.", "پرنٹنگ ہماری اپنی ٹیم کرتی ہے، اس لیے آپ جانتے ہیں کہ آپ کے آرڈر پر کون کام کر رہا ہے۔")}
      />
      <div className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {team.map((m, i) => (
          <div key={i} className="glass rounded-3xl p-6">
            <div className="font-display text-xl text-white">{m.name}</div>
            {m.role ? <div className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-gold/80">{pick(m.role, m.roleUr)}</div> : null}
            {m.about ? <p className="mt-3 text-sm leading-relaxed text-white/60">{pick(m.about, m.aboutUr)}</p> : null}
            {m.phone ? <div className="mt-3 text-sm text-white/70" dir="ltr">{m.phone}</div> : null}
          </div>
        ))}
      </div>
    </section>
  );
}

export function SectionHead({ kicker, title, text }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <div className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">{kicker}</div>
      <h2 className="mt-2 font-display text-3xl text-white md:text-4xl">{title}</h2>
      {text ? <p className="mt-3 text-white/60">{text}</p> : null}
    </div>
  );
}

export function HelpBand({ t, whatsapp, message }) {
  if (!whatsapp) return null;
  return (
    <section className="mx-auto max-w-7xl px-5 pb-20 pt-6">
      <div className="on-olive relative overflow-hidden rounded-[2rem] bg-gold px-6 py-10 text-center sm:px-12 sm:text-start">
        <div className="absolute -end-16 -top-16 h-56 w-56 rounded-full bg-snow/10" />
        <div className="absolute -bottom-20 end-32 h-48 w-48 rounded-full bg-snow/5" />
        <div className="relative flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div>
            <div className="font-display text-2xl text-snow md:text-3xl">{t("Need a custom size, finish or a big-event quote?", "خاص سائز، فنشنگ یا بڑی تقریب کی قیمت چاہیے؟")}</div>
            <p className="mt-2 text-snow/75">{t("Send us your requirements on WhatsApp, we reply with a quote quickly.", "اپنی ضرورت واٹس ایپ پر بھیجیں، ہم جلد قیمت بتائیں گے۔")}</p>
          </div>
          <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-snow px-6 py-3 text-sm font-semibold text-gold shadow-lg transition hover:-translate-y-0.5">
            <WhatsIcon className="h-4 w-4" /> {t("Get a quote", "قیمت معلوم کریں")}
          </a>
        </div>
      </div>
    </section>
  );
}

/** A category tile for the hub: a sample design, name, tagline and starting price. */
export function CategoryTile({ category: c, index = 0, products, currency, lang, t }) {
  // A different colour on each tile, so the grid doesn't show one colour everywhere.
  const sample = products.length ? products[(index * 5 + 2) % products.length] : { kind: c.id, name: c.name };
  const from = products.length ? Math.min(...products.map(lowestUnitPrice)) : null;
  return (
    <Link href={`/print/${c.slug}`} className="glass group flex flex-col overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(30,36,23,0.35)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-2">
        <ProductArt product={sample} compact className="transition duration-500 group-hover:scale-105" />
        <span className="absolute start-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-snow/90 text-lg shadow-sm backdrop-blur">{c.icon}</span>
        {products.length ? (
          <span className="absolute end-3 top-3 rounded-full bg-snow/90 px-3 py-1 text-[11px] font-semibold text-gold shadow-sm backdrop-blur">{t(`${products.length} designs`, `${products.length} ڈیزائن`)}</span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl text-white">{pick(lang, c.name, c.nameUr)}</h3>
        {c.tagline ? <p className="mt-1.5 text-sm leading-relaxed text-white/60">{pick(lang, c.tagline, c.taglineUr)}</p> : null}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm">
          <span className="min-w-0 text-white/55">
            {from !== null ? (
              <>
                {t("From", "صرف")} <b className="text-white">{money(from, currency)}</b> / {t(c.unit || "piece", c.unitUr || "عدد")}
              </>
            ) : (
              t("Price on request", "قیمت رابطے پر")
            )}
          </span>
          <span className="shrink-0 whitespace-nowrap font-semibold text-gold transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1">{t("Explore →", "دیکھیں ←")}</span>
        </div>
      </div>
    </Link>
  );
}

export const minQtyText = (t, c, n) => t(`${n.toLocaleString("en-US")} ${unitPlural(c.unit || "piece", n)}`, `${n.toLocaleString("en-US")} ${c.unitUr || "عدد"}`);
