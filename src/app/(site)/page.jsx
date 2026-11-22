import Link from "next/link";
import { CategoryIcon, FeatureIcon } from "@/components/site/CategoryIcon";
import { HeroCanvas } from "@/components/three/HeroCanvas";
import { Reveal } from "@/components/site/Reveal";
import { FaqList } from "@/components/site/FaqList";
import { ReviewsSection, reviewStats } from "@/components/site/ReviewsSection";
import { ShowcaseCard } from "@/components/site/ShowcaseCard";
import { TemplateTile } from "@/components/site/TemplateTile";
import { getCategories, getContact, getFaqs, getReviews, getSettings, getShowcase, getTemplates } from "@/lib/db";
import { catName, catTagline } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";
import { JsonLd } from "@/components/site/JsonLd";
import { faqLd, organizationLd, pageMeta, SITE_NAME, SITE_TAGLINE, websiteLd } from "@/lib/seo";

export const metadata = pageMeta({ title: `${SITE_NAME} — ${SITE_TAGLINE}`, absoluteTitle: true, path: "/" });

export default async function HomePage() {
  const [categories, templates, settings, faqs, reviews, showcase, contact, { t, lang }] = await Promise.all([
    getCategories(),
    getTemplates(),
    getSettings(),
    getFaqs({ home: true }),
    getReviews(),
    getShowcase(),
    getContact(),
    getT(),
  ]);
  const catById = Object.fromEntries(categories.map((c) => [c.id, c]));
  const featured = templates
    .filter((t) => t.featured && t.categoryIds.some((id) => catById[id]))
    .slice(0, 8);

  return (
    <>
      <JsonLd data={[organizationLd(contact), websiteLd(), ...(faqs.length ? [faqLd(faqs)] : [])]} />
      {/* HERO */}
      <section className="relative h-[100svh] min-h-[640px] overflow-hidden">
        <div className="absolute inset-0 bg-aurora" />
        <div className="absolute inset-0 grid-lines" />
        <div className="absolute inset-x-0 bottom-[38%] top-14 lg:bottom-0 lg:start-[38%] lg:top-0">
          <HeroCanvas />
        </div>
        <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-ink via-ink/40 to-transparent lg:block lg:w-1/2 rtl:bg-gradient-to-l" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-ink via-ink/90 to-transparent lg:h-48 lg:via-transparent" />
        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-14 lg:justify-center lg:pb-0">
          <div className="pointer-events-auto max-w-2xl lg:max-w-[46%]">
            <div className="glass mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-white/80">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              {t(`${templates.length}+ premium templates • Share on WhatsApp`, `${templates.length}+ خوبصورت ڈیزائن • واٹس ایپ پر بھیجیں`)}
            </div>
            <h1 className="font-display text-4xl leading-[1.08] text-white sm:text-6xl md:text-7xl">
              {t("Invitations that feel ", "ہر خوشی کا کارڈ، ")}
              <span className="text-gradient-gold italic">{t("magical", "ایک لنک میں")}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-white/65 md:text-lg">
              {t(
                "Pick your event, choose a stunning card, add your details and send it on WhatsApp in under 2 minutes. Edit anytime — everyone with the link sees the update instantly.",
                "تقریب منتخب کریں، خوبصورت کارڈ چنیں، تفصیلات لکھیں اور دو منٹ میں واٹس ایپ پر بھیج دیں۔ جب چاہیں تبدیلی کریں — لنک والے سب مہمانوں کو فوراً نیا کارڈ نظر آئے گا۔",
              )}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/categories" className="btn-gold rounded-full px-7 py-3.5">
                {t("Create your invitation →", "اپنا دعوت نامہ بنائیں ←")}
              </Link>
              <Link href="/templates" className="btn-ghost rounded-full px-7 py-3.5 text-white">
                {t("Browse templates", "ڈیزائن دیکھیں")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="relative mx-auto max-w-7xl px-5 py-20">
        <Reveal>
          <SectionTitle kicker={t("Every occasion", "ہر موقع کے لیے")} title={t("Choose your event", "اپنی تقریب منتخب کریں")} sub={t("From Nikah to birthdays — beautifully designed cards for every celebration.", "نکاح سے سالگرہ تک — ہر خوشی کے لیے خوبصورت کارڈ۔")} />
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c, i) => (
            <Reveal key={c.id} delay={(i % 5) * 0.06}>
              <Link
                href={`/categories/${c.slug}`}
                className="group glass relative block overflow-hidden rounded-2xl p-5 transition duration-300 hover:-translate-y-1.5 hover:border-gold/40"
              >
                <div
                  className="absolute -end-8 -top-8 h-28 w-28 rounded-full opacity-30 blur-2xl transition group-hover:opacity-60"
                  style={{ background: c.color }}
                />
                <div
                  className="grid h-14 w-14 place-items-center rounded-xl text-4xl ring-1 ring-white/10 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
                  style={{ background: `linear-gradient(135deg, ${c.color}55, ${c.color}15)` }}
                >
                  <CategoryIcon id={c.id} emoji={c.icon} color={c.color} className="h-9 w-9" />
                </div>
                <div className="mt-4 font-semibold text-white">{catName(lang, c)}</div>
                <div className="mt-1 text-xs text-white/50">{catTagline(lang, c)}</div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="relative mx-auto max-w-7xl px-5 py-20">
        <Reveal>
          <SectionTitle kicker={t("Bestsellers", "سب سے زیادہ پسندیدہ")} title={t("Most loved templates", "مقبول ترین ڈیزائن")} sub={t("Hover to feel the 3D — click to make it yours.", "3D اثر دیکھنے کے لیے کارڈ پر ماؤس لائیں — اپنا بنانے کے لیے کلک کریں۔")} />
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((t, i) => (
            <Reveal key={t.id} delay={(i % 4) * 0.08}>
              <TemplateTile template={t} category={catById[t.categoryIds.find((id) => catById[id])]} currency={settings.currency} />
            </Reveal>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link href="/templates" className="btn-ghost inline-block rounded-full px-7 py-3 text-white">
            {t(`View all ${templates.length} templates`, `تمام ${templates.length} ڈیزائن دیکھیں`)}
          </Link>
        </div>
      </section>

      {/* HOW */}
      <section id="how" className="relative mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
        <Reveal>
          <SectionTitle kicker={t("Simple as 1-2-3", "بس تین قدم")} title={t("How it works", "یہ کیسے کام کرتا ہے")} />
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-4">
          {[
            ["🎉", t("Select event", "تقریب منتخب کریں"), t("Wedding, Mehndi, Birthday, Aqiqah and many more.", "شادی، مہندی، سالگرہ، عقیقہ اور بہت کچھ۔")],
            ["🎴", t("Pick a card", "کارڈ چنیں"), t("Choose from dozens of premium 3D-animated designs.", "درجنوں خوبصورت 3D ڈیزائنوں میں سے انتخاب کریں۔")],
            ["✍️", t("Fill details", "تفصیلات لکھیں"), t("Names, date, venue, map — see a live preview as you type.", "نام، تاریخ، جگہ، نقشہ — لکھتے ہی کارڈ پر نظر آئے گا۔")],
            ["📲", t("Send on WhatsApp", "واٹس ایپ پر بھیجیں"), t("Share one link. Edit anytime — guests see changes live.", "ایک لنک بھیجیں۔ جب چاہیں تبدیلی کریں — مہمان فوراً دیکھیں گے۔")],
          ].map(([icon, t, d], i) => (
            <Reveal key={t} delay={i * 0.1}>
              <div className="glass relative h-full rounded-2xl p-6">
                <div className="absolute end-5 top-4 font-display text-5xl text-white/5">0{i + 1}</div>
                <div className="text-3xl">{icon}</div>
                <div className="mt-4 text-lg font-semibold text-white">{t}</div>
                <p className="mt-2 text-sm text-white/55">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* HEADCOUNT SHOWCASE */}
      <section className="relative mx-auto max-w-7xl px-5 py-20">
        <div className={`grid items-center gap-12 ${showcase.visible ? "lg:grid-cols-2" : "max-w-3xl"}`}>
          <Reveal>
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("Shaadi made simple", "شادی کا انتظام آسان")}</div>
            <h2 className="mt-3 font-display text-3xl text-white md:text-5xl">
              {t("Every function in one link — ", "ہر فنکشن ایک لنک میں — ")}
              <span className="text-gradient-gold italic">{t("and the real headcount", "اور مہمانوں کی صحیح تعداد")}</span>
            </h2>
            <p className="mt-5 text-white/60">
              {t(
                "Mayun, Mehndi, Barat and Walima on one beautiful card, each with its own date, venue and dress code. Every family tells you who's coming to which function, so you give your caterer a real number, not a guess.",
                "مایوں، مہندی، بارات اور ولیمہ ایک ہی خوبصورت کارڈ پر، ہر ایک کی اپنی تاریخ، جگہ اور ڈریس کوڈ کے ساتھ۔ ہر خاندان بتاتا ہے کہ کون کس فنکشن میں آ رہا ہے، تاکہ آپ کیٹرر کو اندازہ نہیں بلکہ صحیح تعداد دیں۔",
              )}
            </p>
            <ul className="mt-6 space-y-3 text-sm text-white/75">
              {[
                t("Personal links: “Khalid Sahab & Family” sees their own name and only the functions you invite them to", "ذاتی لنک: ”خالد صاحب و فیملی“ کو اپنا نام اور صرف وہی فنکشن نظر آئیں گے جن میں آپ نے انہیں بلایا ہے"),
                t("Change a time or venue after sending — every guest's link updates instantly", "بھیجنے کے بعد وقت یا جگہ بدلیں — ہر مہمان کا لنک فوراً اپ ڈیٹ ہو جائے گا"),
                t("See who opened, who hasn't replied, and send a polite WhatsApp reminder in one tap", "دیکھیں کس نے کارڈ کھولا اور کس نے جواب نہیں دیا، اور ایک ٹیپ میں واٹس ایپ یاد دہانی بھیجیں"),
                t("Download the full guest list (CSV) for your planner", "مہمانوں کی مکمل فہرست (CSV) ڈاؤن لوڈ کریں"),
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-0.5 text-gold">✦</span>
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/categories/full-wedding" className="btn-gold mt-8 inline-block rounded-full px-7 py-3.5">
              {t("Create a full wedding card →", "مکمل شادی کارڈ بنائیں ←")}
            </Link>
          </Reveal>
          {showcase.visible ? (
            <Reveal delay={0.15}>
              <div className="perspective">
                <ShowcaseCard s={showcase} />
              </div>
            </Reveal>
          ) : null}
        </div>
      </section>

      {/* FEATURES GRID */}
      <section className="relative mx-auto max-w-7xl px-5 py-16">
        <Reveal>
          <SectionTitle kicker={t("All in one place", "سب کچھ ایک جگہ")} title={t("Everything a desi invitation needs", "دیسی دعوت نامے کی ہر ضرورت")} />
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["functions", t("Every function, one link", "ہر فنکشن، ایک لنک"), t("Each function gets its own date, venue, dress code and directions.", "ہر فنکشن کی اپنی تاریخ، جگہ، ڈریس کوڈ اور راستہ۔")],
            ["guests", t("Personal guest links", "مہمانوں کے ذاتی لنک"), t("Each family sees their name and only the functions they're invited to.", "ہر خاندان کو اپنا نام اور صرف اپنے فنکشن نظر آئیں گے۔")],
            ["headcount", t("Headcount per function", "ہر فنکشن کی گنتی"), t("Live totals per function for your caterer and marquee.", "کیٹرر اور مارکی کے لیے ہر فنکشن کی لائیو تعداد۔")],
            ["reminders", t("Reminders in one tap", "ایک ٹیپ میں یاد دہانی"), t("See who opened and who hasn't replied — nudge them on WhatsApp.", "دیکھیں کس نے کھولا اور کس نے جواب نہیں دیا — واٹس ایپ پر یاد دلائیں۔")],
            ["media", t("Music, photos & duas", "موسیقی، تصاویر اور دعائیں"), t("Background music, a photo gallery and guest duas you approve.", "پس منظر موسیقی، تصاویر کی گیلری اور مہمانوں کی دعائیں۔")],
            ["qr", t("QR code", "کیو آر کوڈ"), t("Print the QR on physical cards so guests can scan and RSVP.", "چھپے ہوئے کارڈ پر QR لگائیں تاکہ مہمان اسکین کر کے جواب دیں۔")],
            ["privacy", t("Private by default", "مکمل پرائیویسی"), t("Hidden from Google, optional password or personal-links-only mode.", "گوگل سے پوشیدہ، پاس ورڈ یا صرف ذاتی لنک کا آپشن۔")],
            ["languages", t("Urdu, English & Roman Urdu", "اردو، انگریزی اور رومن اردو"), t("Ready-made card wording in all three, written the way families speak.", "تینوں زبانوں میں تیار عبارت، جیسے خاندان بولتے ہیں۔")],
          ].map(([i, t, d], k) => (
            <Reveal key={t} delay={(k % 4) * 0.07}>
              <div className="glass group h-full rounded-2xl p-6 transition hover:-translate-y-1 hover:border-gold/30">
                <div className="grid h-14 w-14 place-items-center rounded-xl bg-gradient-to-br from-gold/25 to-gold/5 ring-1 ring-white/10 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6">
                  <FeatureIcon name={i} className="h-9 w-9" />
                </div>
                <div className="mt-4 font-semibold text-white">{t}</div>
                <p className="mt-2 text-sm text-white/55">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/wording" className="btn-ghost rounded-full px-6 py-3 text-sm text-white">✍️ {t("Browse card wording", "کارڈ کی عبارت دیکھیں")}</Link>
          <Link href="/greetings" className="btn-ghost rounded-full px-6 py-3 text-sm text-white">🎁 {t("Free greeting cards", "مفت مبارکباد کارڈ")}</Link>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="relative mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
        <Reveal>
          <SectionTitle kicker={t("Pricing", "قیمتیں")} title={t("Simple, one-time pricing", "سادہ، ایک بار کی قیمت")} sub={t("Pay once per invitation. Unlimited edits and unlimited guests.", "ہر کارڈ کی ایک بار ادائیگی۔ لامحدود تبدیلیاں اور لامحدود مہمان۔")} />
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            { name: t("Free", "مفت"), price: t("Rs 0", "0 روپے"), perks: [t("Free templates", "مفت ڈیزائن"), t("WhatsApp sharing & QR", "واٹس ایپ اور QR"), t("Unlimited edits & RSVPs", "لامحدود تبدیلیاں اور جوابات"), t("Small branding", "چھوٹا سا برانڈ نام")], cta: t("Start free", "مفت شروع کریں") },
            { name: t("Premium", "پریمیم"), price: t("Rs 299 – 999", "299 – 999 روپے"), perks: [t("Premium designs, no watermark", "پریمیم ڈیزائن، بغیر واٹر مارک"), t("Personal guest links", "مہمانوں کے ذاتی لنک"), t("Music, gallery & duas", "موسیقی، گیلری اور دعائیں"), t("Headcount & reminders", "گنتی اور یاد دہانی")], cta: t("Go premium", "پریمیم لیں"), hot: true },
            { name: t("Full Wedding", "مکمل شادی"), price: t("Rs 1,299+", "1,299+ روپے"), perks: [t("Mayun to Walima in one link", "مایوں سے ولیمہ تک ایک لنک"), t("Headcount per function", "ہر فنکشن کی گنتی"), t("Luxury royal designs", "شاہی ڈیزائن"), t("Priority support", "فوری مدد")], cta: t("Plan the shaadi", "شادی کی تیاری کریں") },
          ].map((p, i) => (
            <Reveal key={p.name} delay={i * 0.1}>
              <div className={`relative h-full rounded-3xl p-8 ${p.hot ? "bg-gradient-to-b from-gold/20 to-transparent ring-1 ring-gold/50" : "glass"}`}>
                {p.hot ? <span className="btn-gold absolute -top-3 start-8 rounded-full px-3 py-1 text-xs">{t("Most popular", "سب سے مقبول")}</span> : null}
                <div className="text-sm uppercase tracking-widest text-white/60">{p.name}</div>
                <div className="mt-3 font-display text-4xl text-white">{p.price}</div>
                <ul className="mt-6 space-y-3 text-sm text-white/70">
                  {p.perks.map((k) => (
                    <li key={k} className="flex gap-2"><span className="text-gold">✦</span>{k}</li>
                  ))}
                </ul>
                <Link href="/categories" className={`mt-8 block rounded-full py-3 text-center text-sm ${p.hot ? "btn-gold" : "btn-ghost text-white"}`}>
                  {p.cta}
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* REVIEWS — Admin → Reviews */}
      <ReviewsSection reviews={reviews.slice(0, 9)} stats={reviewStats(reviews)} t={t} />

      {/* FAQ — Admin → FAQs */}
      {faqs.length ? (
        <section className="relative mx-auto max-w-3xl px-5 py-16">
          <Reveal>
            <SectionTitle kicker={t("FAQ", "سوالات")} title={t("Questions families ask", "عام پوچھے جانے والے سوالات")} />
          </Reveal>
          <div className="mt-10">
            <FaqList faqs={faqs} lang={lang} />
          </div>
          <div className="mt-8 text-center text-sm text-white/55">
            {t("Still have a question? ", "مزید سوال ہے؟ ")}
            <Link href="/contact" className="text-gold hover:underline">{t("Contact us →", "ہم سے رابطہ کریں ←")}</Link>
          </div>
        </section>
      ) : null}

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 py-16">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet/40 via-ink-3 to-rose/30 p-10 text-center md:p-16">
            <div className="absolute inset-0 grid-lines opacity-60" />
            <h2 className="relative font-display text-3xl text-white md:text-5xl">
              {t("Your celebration deserves the ", "آپ کی خوشی کا حق ہے ")}
              <span className="text-gradient-gold italic">{t("best invitation", "بہترین دعوت نامہ")}</span>
            </h2>
            <Link href="/categories" className="btn-gold relative mt-8 inline-block rounded-full px-8 py-4">
              {t("Create yours now — it's quick ✨", "ابھی اپنا بنائیں — بہت آسان ہے ✨")}
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}

function SectionTitle({ kicker, title, sub }) {
  return (
    <div className="text-center">
      <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{kicker}</div>
      <h2 className="mt-3 font-display text-3xl text-white md:text-5xl">{title}</h2>
      {sub ? <p className="mx-auto mt-4 max-w-xl text-white/55">{sub}</p> : null}
    </div>
  );
}
