import Link from "next/link";
import { FeatureIcon } from "@/components/site/CategoryIcon";
import { EventHero } from "@/components/site/EventHero";
import { IntroLoader } from "@/components/site/IntroLoader";
import { EventDirectory, eventOverview } from "@/components/site/EventDirectory";
import { FeaturedEvents } from "@/components/site/FeaturedEvents";
import { Reveal } from "@/components/site/Reveal";
import { FaqSection } from "@/components/site/FaqSection";
import { GuestPreview } from "@/components/site/GuestPreview";
import { heroSlides, introSkipScript } from "@/lib/hero";
import { defaultData } from "@/lib/utils";
import { ReviewsSection, reviewStats } from "@/components/site/ReviewsSection";
import { ShowcaseCard } from "@/components/site/ShowcaseCard";
import { TemplateTile } from "@/components/site/TemplateTile";
import { getCategories, getContact, getFaqs, getHero, getReviews, getSeasonState, getSettings, getShowcase, getTemplates } from "@/lib/db";
import { pick } from "@/lib/headerFooter";
import { getT } from "@/lib/i18n-server";
import { JsonLd } from "@/components/site/JsonLd";
import { organizationLd, pageMeta, SITE_NAME, SITE_TAGLINE, websiteLd } from "@/lib/seo";

export const metadata = pageMeta({ title: `${SITE_NAME} | ${SITE_TAGLINE}`, absoluteTitle: true, path: "/" });

export default async function HomePage() {
  const [categories, templates, settings, faqs, reviews, showcase, contact, heroContent, season, { t, lang }] = await Promise.all([
    getCategories(),
    getTemplates(),
    getSettings(),
    getFaqs({ home: true }),
    getReviews(),
    getShowcase(),
    getContact(),
    getHero(),
    getSeasonState(),
    getT(),
  ]);
  const catById = Object.fromEntries(categories.map((c) => [c.id, c]));
  const events = eventOverview(categories, templates);
  const slides = heroSlides(categories, templates, heroContent.slides);
  // The hero's words in the visitor's language; "{designs}" becomes the size of the catalogue.
  const fill = (en, ur) => pick(lang, en, ur).replaceAll("{designs}", templates.length.toLocaleString("en-US"));
  const hero = {
    kicker: fill(heroContent.kicker, heroContent.kickerUr),
    title: fill(heroContent.title, heroContent.titleUr),
    text: fill(heroContent.text, heroContent.textUr),
    cta1: { label: fill(heroContent.cta1Label, heroContent.cta1LabelUr), href: heroContent.cta1Href },
    cta2: heroContent.cta2Label && heroContent.cta2Href ? { label: fill(heroContent.cta2Label, heroContent.cta2LabelUr), href: heroContent.cta2Href } : null,
    facts: heroContent.facts.map((f) => fill(f.text, f.textUr)),
  };
  // The season calendar for the top of the hero: what is on now, then what comes next (soonest first).
  const dayLabel = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang === "ur" ? "ur-PK" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const seasons = heroContent.showSeasons
    ? [
        ...season.current.map((s) => ({ id: s.id, name: pick(lang, s.name, s.nameUr), note: pick(lang, s.note, s.noteUr), href: s.href, now: true, when: t("on now", "جاری ہے") })),
        // Only what is near: an occasion that has just passed comes back in a year, and is not "upcoming" yet.
        ...season.upcoming.filter((s) => s.inDays <= 180).map((s) => ({ id: s.id, name: pick(lang, s.name, s.nameUr), note: pick(lang, s.note, s.noteUr), href: s.href, now: false, when: dayLabel(s.starts) })),
      ].slice(0, 5)
    : [];
  // "What your guests see": a real invitation on a soft, light card (blush first), as a sample wedding.
  const wedding = catById["full-wedding"] ?? catById.wedding ?? categories[0];
  const light = (t) => !t.bgImage && !t.layout?.length && parseInt(t.palette.bg.slice(1, 3), 16) > 220;
  const demoTemplate =
    templates.find((t) => light(t) && /blush|rose|pearl/i.test(t.name)) ?? templates.find((t) => light(t) && t.featured) ?? templates.find(light) ?? templates[0];
  const demoData = wedding
    ? {
        ...defaultData(wedding),
        name1: "Eman",
        name2: "Saad",
        music: "g-sitar-romantic",
        mainFunctionName: "Mehndi",
        venue: "Gulberg Lawn",
        address: "Gulberg III, Lahore",
        time: "20:00",
        dressCode: "Yellow & green",
        functions: [
          ["Barat", "Grand Marquee", "Main Boulevard, Lahore", "19:30", "Red & gold"],
          ["Walima", "Royal Palm", "Canal Road, Lahore", "20:30", "Pastels"],
        ].map(([name, venue, address, time, dressCode], i) => ({ id: `f${i + 1}`, name, date: shiftDays(defaultData(wedding).date, i + 1), time, venue, address, mapUrl: "", dressCode })),
      }
    : null;
  const featured = templates
    .filter((t) => t.featured && t.categoryIds.some((id) => catById[id]))
    .slice(0, 8);

  return (
    <>
      {/* FAQ structured data lives on /contact only (Google wants one marked-up copy). */}
      <JsonLd data={[organizationLd(contact), websiteLd()]} />
      {/* HERO: the opening curtain, then one event per slide (lib/hero.js picks them). */}
      <IntroLoader name={SITE_NAME} />
      <EventHero slides={slides} hero={hero} seasons={seasons} />
      <script dangerouslySetInnerHTML={{ __html: introSkipScript() }} />

      {/* CATEGORIES */}
      {/* TWO SERVICES: digital cards and printing are different things with different steps */}
      <section className="relative mx-auto max-w-7xl px-5 pt-20">
        <Reveal>
          <SectionTitle
            kicker={t("Two services", "دو خدمات")}
            title={t("Digital cards and printing", "ڈیجیٹل کارڈ اور پرنٹنگ")}
            sub={t("A digital card is a link you share on WhatsApp. Printing is a physical product we deliver. Each has its own steps.", "ڈیجیٹل کارڈ ایک لنک ہے جو آپ واٹس ایپ پر بھیجتے ہیں۔ پرنٹنگ ایک چھپی ہوئی چیز ہے جو ہم پہنچاتے ہیں۔ دونوں کا طریقہ الگ ہے۔")}
          />
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {[
            {
              kicker: t("Digital", "ڈیجیٹل"),
              title: t("Digital invitation cards", "ڈیجیٹل دعوت نامے"),
              text: t("Made on your phone, opened by your guests on theirs. Nothing is printed.", "اپنے فون پر بنائیں، مہمان اپنے فون پر کھولیں۔ کچھ چھپتا نہیں۔"),
              steps: [t("Choose a design for your event", "اپنی تقریب کا ڈیزائن چنیں"), t("Add names, date and venue", "نام، تاریخ اور مقام لکھیں"), t("Get your own link and share it on WhatsApp", "اپنا لنک لیں اور واٹس ایپ پر بھیجیں")],
              cta: t("Create a digital card", "ڈیجیٹل کارڈ بنائیں"),
              href: "/categories",
              main: true,
            },
            {
              kicker: t("Printing", "پرنٹنگ"),
              title: t("Printed cards and products", "چھپے ہوئے کارڈ اور مصنوعات"),
              text: t("Wedding cards, boxes, banners and more, printed by our team and delivered to you.", "شادی کارڈ، ڈبے، بینر اور بہت کچھ، ہماری ٹیم چھاپ کر آپ تک پہنچاتی ہے۔"),
              steps: [t("Choose a product, size and quantity", "پروڈکٹ، سائز اور تعداد چنیں"), t("Use our design or send your own file", "ہمارا ڈیزائن لیں یا اپنی فائل بھیجیں"), t("Approve the proof, we print and deliver", "پروف منظور کریں، ہم چھاپ کر پہنچائیں گے")],
              cta: t("See printing products", "پرنٹنگ مصنوعات دیکھیں"),
              href: "/print",
            },
          ].map((s, i) => (
            <Reveal key={s.href} delay={i * 0.1}>
              <div className="glass flex h-full flex-col rounded-3xl p-8">
                <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{s.kicker}</div>
                <h3 className="mt-3 font-display text-2xl text-white md:text-3xl">{s.title}</h3>
                <p className="mt-3 text-white/60">{s.text}</p>
                <ol className="mt-6 space-y-3 text-sm text-white/70">
                  {s.steps.map((step, k) => (
                    <li key={step} className="flex gap-3">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold/10 text-xs font-semibold text-gold">{k + 1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
                <div className="mt-auto pt-8">
                  <Link href={s.href} className={`inline-block rounded-full px-7 py-3 text-sm ${s.main ? "btn-gold" : "btn-ghost text-white"}`}>
                    {s.cta}
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-5 py-20">
        <Reveal>
          <SectionTitle kicker={t("Every occasion", "ہر موقع کے لیے")} title={t("Choose your event", "اپنی تقریب منتخب کریں")} sub={t("From Nikah to birthdays, beautifully designed cards for every celebration.", "نکاح سے سالگرہ تک، ہر خوشی کے لیے خوبصورت کارڈ۔")} />
        </Reveal>
        <Reveal className="mt-12">
          <FeaturedEvents items={events.featured} />
        </Reveal>
        <Reveal className="mt-14">
          <EventDirectory categories={categories} counts={events.counts} lang={lang} t={t} />
        </Reveal>
        <div className="mt-10 text-center">
          <Link href="/categories" className="btn-ghost inline-block rounded-full px-6 py-2.5 text-sm text-white">
            {t("See all events →", "تمام تقریبات دیکھیں ←")}
          </Link>
        </div>
      </section>

      {/* FEATURED */}
      <section className="relative mx-auto max-w-7xl px-5 py-20">
        <Reveal>
          <SectionTitle kicker={t("Bestsellers", "سب سے زیادہ پسندیدہ")} title={t("Most loved templates", "مقبول ترین ڈیزائن")} sub={t("Hover to feel the 3D, click to make it yours.", "3D اثر دیکھنے کے لیے کارڈ پر ماؤس لائیں، اپنا بنانے کے لیے کلک کریں۔")} />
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
      <div className="band-img band-jaali">
      <section id="how" className="relative mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
        <Reveal>
          <SectionTitle kicker={t("Ready in 2 minutes", "دو منٹ میں تیار")} title={t("How it works", "یہ کیسے کام کرتا ہے")} />
        </Reveal>
        <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-8">
          {/* The thread joining the steps: across on desktop, down the side on mobile. */}
          <span aria-hidden="true" className="absolute start-7 top-2 bottom-2 w-px bg-gradient-to-b from-gold/40 via-gold/25 to-transparent md:start-[12.5%] md:end-[12.5%] md:top-7 md:bottom-auto md:h-px md:w-auto md:bg-gradient-to-r rtl:md:bg-gradient-to-l" />
          {[
            [t("Select your event", "تقریب منتخب کریں"), t("Wedding, Nikah, Mehndi, Birthday, Aqiqah and many more.", "شادی، نکاح، مہندی، سالگرہ، عقیقہ اور بہت کچھ۔")],
            [t("Pick a card", "کارڈ چنیں"), t(`Choose from ${templates.length}+ designs made for Pakistani celebrations.`, `پاکستانی تقریبات کے لیے بنے ${templates.length}+ ڈیزائنوں میں سے انتخاب کریں۔`)],
            [t("Add your details", "تفصیلات لکھیں"), t("Names, dates, venues and map, the card updates as you type.", "نام، تاریخیں، جگہ اور نقشہ، لکھتے ہی کارڈ پر نظر آئے گا۔")],
            [t("Send on WhatsApp", "واٹس ایپ پر بھیجیں"), t("Share one link. Edit anytime, guests always see the latest card.", "ایک لنک بھیجیں۔ جب چاہیں تبدیلی کریں، مہمان ہمیشہ تازہ کارڈ دیکھیں گے۔")],
          ].map(([title, text], i) => (
            <li key={title} className="relative flex gap-5 md:flex-col md:items-center md:gap-0 md:text-center">
              <Reveal delay={i * 0.1} className="shrink-0">
                <span className="relative z-10 grid h-14 w-14 place-items-center rounded-full border border-gold/40 bg-ink font-display text-2xl text-gold shadow-[0_0_0_6px_var(--color-ink)]">
                  {i + 1}
                </span>
              </Reveal>
              <div className="pt-2 md:mt-6 md:pt-0">
                <div className="font-display text-xl text-white">{title}</div>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/55 md:mx-auto">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-12 text-center">
          <Link href="/categories" className="btn-gold inline-block rounded-full px-7 py-3.5">
            {t("Start with your event →", "اپنی تقریب سے شروع کریں ←")}
          </Link>
        </div>
      </section>
      </div>

      {/* WHAT YOUR GUESTS SEE: a live invitation on a phone */}
      {demoTemplate && demoData ? (
        <section className="relative mx-auto max-w-7xl px-5 py-20">
          <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-20">
            <Reveal>
              <GuestPreview template={{ id: demoTemplate.id, name: demoTemplate.name, style: demoTemplate.style, headingFont: demoTemplate.headingFont, palette: demoTemplate.palette }} data={demoData} />
            </Reveal>
            <Reveal delay={0.1}>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-gold" />
                </span>
                {t("Live demo · try it", "لائیو ڈیمو · آزما کر دیکھیں")}
              </div>
              <h2 className="mt-3 font-display text-3xl leading-tight text-white md:text-5xl">
                {t("What your guests see: ", "آپ کے مہمان کیا دیکھتے ہیں: ")}
                <span className="text-gradient-gold">{t("the moment they tap your link", "جیسے ہی وہ لنک کھولیں")}</span>
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/65 md:text-lg">
                {t(
                  "The phone shows a real invitation, made with our designer. Tap the envelope, scratch the gold to find the date, send an RSVP. Your guests get exactly this: one WhatsApp link, no app to install.",
                  "فون پر ہمارے ڈیزائنر سے بنا ایک اصلی دعوت نامہ ہے۔ لفافہ کھولیں، سنہری پرت کھرچ کر تاریخ دیکھیں، جواب بھیجیں۔ آپ کے مہمانوں کو بالکل یہی ملتا ہے: واٹس ایپ پر ایک لنک، کوئی ایپ انسٹال نہیں کرنی۔",
                )}
              </p>

              <div className="mt-9 grid gap-3 sm:grid-cols-2">
                {[
                  ["envelope", t("Opens like a real card", "اصلی کارڈ کی طرح کھلتا ہے"), t("Envelope, wax seal and your music. 510 openings to choose from.", "لفافہ، مہر اور آپ کی موسیقی۔ 510 انداز میں سے چنیں۔")],
                  ["sparkle", t("Scratch to see the date", "کھرچ کر تاریخ دیکھیں"), t("A little surprise guests love, with 100+ reveal styles.", "مہمانوں کا پسندیدہ چھوٹا سا سرپرائز، 100 سے زیادہ انداز۔")],
                  ["calendar", t("Every function in one link", "ہر فنکشن ایک لنک میں"), t("Mayun to Walima, each with its date, venue, map and dress code.", "مایوں سے ولیمہ تک، ہر ایک کی تاریخ، جگہ، نقشہ اور ڈریس کوڈ۔")],
                  ["user", t("Personal guest links", "مہمانوں کے ذاتی لنک"), t("“Khalid Sahab & Family” sees their own name and only their functions.", "”خالد صاحب و فیملی“ کو اپنا نام اور صرف اپنے فنکشن نظر آتے ہیں۔")],
                  ["check", t("One-tap RSVP", "ایک ٹیپ میں جواب"), t("Families say who is coming to which function: a real headcount.", "خاندان بتاتے ہیں کون کس فنکشن میں آ رہا ہے: صحیح تعداد۔")],
                  ["refresh", t("Change it any time", "جب چاہیں بدلیں"), t("Move a time or venue after sending; every link updates at once.", "بھیجنے کے بعد وقت یا جگہ بدلیں؛ ہر لنک فوراً اپ ڈیٹ۔")],
                ].map(([icon, title, text]) => (
                  <div key={title} className="group flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:-translate-y-0.5 hover:border-gold/40 hover:bg-gold/5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold/10 text-gold transition group-hover:bg-gold group-hover:text-snow">
                      <DemoIcon name={icon} />
                    </span>
                    <div>
                      <div className="font-semibold text-white">{title}</div>
                      <p className="mt-1 text-[13px] leading-relaxed text-white/55">{text}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link href="/design" className="btn-gold rounded-full px-7 py-3.5">
                  {t("✨ Design your own card", "✨ اپنا کارڈ خود ڈیزائن کریں")}
                </Link>
                <Link href="/templates" className="btn-ghost rounded-full px-7 py-3.5 text-white">
                  {t("Browse templates", "ڈیزائن دیکھیں")}
                </Link>
              </div>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/50">
                {[t("No app needed", "کوئی ایپ نہیں چاہیے"), t("Works on every phone", "ہر فون پر چلتا ہے"), t("English & اردو", "اردو اور English")].map((x) => (
                  <span key={x} className="flex items-center gap-1.5">
                    <span className="text-gold">✓</span> {x}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* HEADCOUNT SHOWCASE */}
      <div className="band-img band-marigold">
      <section className="relative mx-auto max-w-7xl px-5 py-20">
        <div className={`grid items-center gap-12 ${showcase.visible ? "lg:grid-cols-2" : "max-w-3xl"}`}>
          <Reveal>
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("Shaadi made simple", "شادی کا انتظام آسان")}</div>
            <h2 className="mt-3 font-display text-3xl leading-tight text-white md:text-5xl">
              {t("Every function in one link: ", "ہر فنکشن ایک لنک میں: ")}
              <span className="text-gradient-gold">{t("and the real headcount", "اور مہمانوں کی صحیح تعداد")}</span>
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
                t("Change a time or venue after sending, every guest's link updates instantly", "بھیجنے کے بعد وقت یا جگہ بدلیں، ہر مہمان کا لنک فوراً اپ ڈیٹ ہو جائے گا"),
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
      </div>

      {/* FEATURES GRID */}
      <section id="features" className="relative mx-auto max-w-7xl scroll-mt-20 px-5 py-16">
        <Reveal>
          <SectionTitle kicker={t("All in one place", "سب کچھ ایک جگہ")} title={t("Everything a desi invitation needs", "دیسی دعوت نامے کی ہر ضرورت")} />
        </Reveal>
        {/* One panel split by hairlines (the 1px gaps show the border colour) instead of separate boxes. */}
        <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["functions", t("Every function, one link", "ہر فنکشن، ایک لنک"), t("Each function gets its own date, venue, dress code and directions.", "ہر فنکشن کی اپنی تاریخ، جگہ، ڈریس کوڈ اور راستہ۔")],
            ["guests", t("Personal guest links", "مہمانوں کے ذاتی لنک"), t("Each family sees their name and only the functions they're invited to.", "ہر خاندان کو اپنا نام اور صرف اپنے فنکشن نظر آئیں گے۔")],
            ["headcount", t("Headcount per function", "ہر فنکشن کی گنتی"), t("Live totals per function for your caterer and marquee.", "کیٹرر اور مارکی کے لیے ہر فنکشن کی لائیو تعداد۔")],
            ["reminders", t("Reminders in one tap", "ایک ٹیپ میں یاد دہانی"), t("See who opened and who hasn't replied, nudge them on WhatsApp.", "دیکھیں کس نے کھولا اور کس نے جواب نہیں دیا، واٹس ایپ پر یاد دلائیں۔")],
            ["media", t("Music, photos & duas", "موسیقی، تصاویر اور دعائیں"), t("Background music, a photo gallery and guest duas you approve.", "پس منظر موسیقی، تصاویر کی گیلری اور مہمانوں کی دعائیں۔")],
            ["qr", t("QR code", "کیو آر کوڈ"), t("Print the QR on physical cards so guests can scan and RSVP.", "چھپے ہوئے کارڈ پر QR لگائیں تاکہ مہمان اسکین کر کے جواب دیں۔")],
            ["privacy", t("Private by default", "مکمل پرائیویسی"), t("Hidden from Google, optional password or personal-links-only mode.", "گوگل سے پوشیدہ، پاس ورڈ یا صرف ذاتی لنک کا آپشن۔")],
            ["languages", t("Urdu, English & Roman Urdu", "اردو، انگریزی اور رومن اردو"), t("Ready-made card wording in all three, written the way families speak.", "تینوں زبانوں میں تیار عبارت، جیسے خاندان بولتے ہیں۔")],
          ].map(([i, t, d]) => (
            <div key={t} className="group flex gap-4 bg-ink p-5 transition-colors duration-300 hover:bg-ink-2 sm:block sm:p-7">
              <FeatureIcon name={i} className="h-9 w-9 shrink-0 transition-transform duration-500 group-hover:-translate-y-0.5 sm:h-10 sm:w-10" />
              <div>
                <div className="font-semibold text-white sm:mt-5">{t}</div>
                <p className="mt-1.5 text-sm leading-relaxed text-white/55 sm:mt-2">{d}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link href="/wording" className="btn-gold group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm">
            {t("Browse card wording", "کارڈ کی عبارت دیکھیں")}
            <span className="inline-block transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1">{lang === "ur" ? "←" : "→"}</span>
          </Link>
          <Link href="/greetings" className="btn-ghost group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white">
            {t("Free greeting cards", "مفت مبارکباد کارڈ")}
            <span className="inline-block transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1">{lang === "ur" ? "←" : "→"}</span>
          </Link>
        </div>
      </section>

      {/* PRICING */}
      <div className="band-img band-mandala">
      <section id="pricing" className="relative mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
        <Reveal>
          <SectionTitle kicker={t("Pricing", "قیمتیں")} title={t("Simple, one-time pricing", "سادہ، ایک بار کی قیمت")} sub={t("Pay once per invitation. Unlimited edits and unlimited guests.", "ہر کارڈ کی ایک بار ادائیگی۔ لامحدود تبدیلیاں اور لامحدود مہمان۔")} />
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            { name: t("Free", "مفت"), price: t("Rs 0", "0 روپے"), perks: [t("Free templates", "مفت ڈیزائن"), t("WhatsApp sharing & QR", "واٹس ایپ اور QR"), t("Unlimited edits & RSVPs", "لامحدود تبدیلیاں اور جوابات"), t("Small branding", "چھوٹا سا برانڈ نام")], cta: t("Start free", "مفت شروع کریں") },
            { name: t("Premium", "پریمیم"), price: t("Rs 299 - 999", "299 - 999 روپے"), perks: [t("Premium designs, no watermark", "پریمیم ڈیزائن، بغیر واٹر مارک"), t("Personal guest links", "مہمانوں کے ذاتی لنک"), t("Music, gallery & duas", "موسیقی، گیلری اور دعائیں"), t("Headcount & reminders", "گنتی اور یاد دہانی")], cta: t("Go premium", "پریمیم لیں"), hot: true },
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
      </div>

      {/* REVIEWS — Admin → Reviews */}
      <ReviewsSection reviews={reviews.slice(0, 9)} stats={reviewStats(reviews)} t={t} />

      {/* FAQ — Admin → FAQs */}
      <FaqSection faqs={faqs} lang={lang} t={t} />

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 py-16">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet/40 via-ink-3 to-rose/30 p-10 text-center md:p-16">
            <div className="absolute inset-0 grid-lines opacity-60" />
            <h2 className="relative font-display text-3xl leading-tight text-white md:text-5xl">
              {t("Your celebration deserves the ", "آپ کی خوشی کا حق ہے ")}
              <span className="text-gradient-gold">{t("best invitation", "بہترین دعوت نامہ")}</span>
            </h2>
            <Link href="/categories" className="btn-gold relative mt-8 inline-block rounded-full px-8 py-4">
              {t("Create yours now, it's quick ✨", "ابھی اپنا بنائیں، بہت آسان ہے ✨")}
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
      <h2 className="mt-3 font-display text-3xl leading-tight text-white md:text-5xl">{title}</h2>
      {sub ? <p className="mx-auto mt-4 max-w-xl text-white/55">{sub}</p> : null}
    </div>
  );
}

/** ISO date `days` after `iso`. */
function shiftDays(iso, days) {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Line icons for the "What your guests see" points. */
function DemoIcon({ name }) {
  const d = {
    envelope: "M3 7l9 6 9-6M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1z",
    sparkle: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z",
    calendar: "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1zM8 12h3v3H8z",
    user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5",
    check: "M9 12l2 2 4-4M12 21a9 9 0 100-18 9 9 0 000 18z",
    refresh: "M20 11a8 8 0 00-14.6-4.5M4 4v4h4M4 13a8 8 0 0014.6 4.5M20 20v-4h-4",
  }[name];
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
