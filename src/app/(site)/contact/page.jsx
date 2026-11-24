import { ContactForm } from "@/components/site/ContactForm";
import { FaqList } from "@/components/site/FaqList";
import { WhatsIcon } from "@/components/site/WhatsIcon";
import { pick } from "@/lib/content";
import { getContact, getFaqs } from "@/lib/db";
import { getT } from "@/lib/i18n-server";
import { JsonLd } from "@/components/site/JsonLd";
import { absUrl, breadcrumbLd, faqLd, organizationLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contact Us",
  description: "Questions about a design, payment or a custom invitation card? Contact Dastak on WhatsApp, email or through our contact form.",
  path: "/contact",
});

const SOCIALS = [
  ["facebook", "Facebook", "M14 8h3V4h-3c-2.8 0-4 1.8-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.7-.6Z"],
  ["instagram", "Instagram", "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5h.01"],
  ["tiktok", "TikTok", "M14 3v11.5a3.5 3.5 0 1 1-3-3.46V7.5A7 7 0 1 0 17.5 14V9.2A7 7 0 0 0 21 10V6.5A4 4 0 0 1 17.5 3H14Z"],
  ["youtube", "YouTube", "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z"],
];

export default async function ContactPage() {
  const [c, faqs, { t, lang }] = await Promise.all([getContact(), getFaqs(), getT()]);
  const address = pick(lang, c.address, c.addressUr);
  const hours = pick(lang, c.hours, c.hoursUr);
  const socials = SOCIALS.filter(([k]) => c[k]);

  const cards = [
    c.whatsapp && {
      icon: <WhatsIcon className="h-6 w-6" />,
      label: t("WhatsApp", "واٹس ایپ"),
      value: `+${c.whatsapp}`,
      href: `https://wa.me/${c.whatsapp}`,
      cta: t("Chat now", "ابھی بات کریں"),
      accent: "from-emerald-500/30 to-emerald-500/5 text-emerald-300",
    },
    c.phone && {
      icon: "☎",
      label: t("Phone", "فون"),
      value: c.phone,
      href: `tel:${c.phone.replace(/[^\d+]/g, "")}`,
      cta: t("Call us", "کال کریں"),
      accent: "from-sky-500/30 to-sky-500/5 text-sky-300",
    },
    c.email && {
      icon: "✉",
      label: t("Email", "ای میل"),
      value: c.email,
      href: `mailto:${c.email}`,
      cta: t("Write to us", "ای میل کریں"),
      accent: "from-gold/30 to-gold/5 text-gold",
    },
    address && {
      icon: "📍",
      label: t("Address", "پتہ"),
      value: address,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address || address)}`,
      cta: t("Get directions", "راستہ دیکھیں"),
      accent: "from-rose/30 to-rose/5 text-rose-300",
    },
  ].filter(Boolean);

  return (
    <div className="relative">
      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "ContactPage", name: "Contact Dastak", url: absUrl("/contact"), about: organizationLd(c) },
          breadcrumbLd([["Home", "/"], ["Contact", "/contact"]]),
          ...(faqs.length ? [faqLd(faqs)] : []),
        ]}
      />
      <div className="absolute inset-0 -z-10 h-[520px] bg-aurora" />
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-32">
        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("Contact us", "ہم سے رابطہ")}</div>
          <h1 className="mx-auto mt-3 max-w-3xl font-display text-4xl text-white md:text-6xl">{pick(lang, c.heading, c.headingUr)}</h1>
          {c.intro ? <p className="mx-auto mt-5 max-w-2xl whitespace-pre-line text-white/60">{pick(lang, c.intro, c.introUr)}</p> : null}
          {hours ? (
            <div className="glass mt-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-white/75">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> {hours}
            </div>
          ) : null}
        </div>

        {cards.length ? (
          <div className={`mt-14 grid gap-4 sm:grid-cols-2 ${cards.length >= 4 ? "lg:grid-cols-4" : cards.length === 3 ? "lg:grid-cols-3" : ""}`}>
            {cards.map((k) => (
              <a key={k.label} href={k.href} target={k.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="glass group flex flex-col rounded-2xl p-6 transition hover:-translate-y-1 hover:border-gold/30">
                <span className={`grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br text-xl ring-1 ring-white/10 ${k.accent}`}>{k.icon}</span>
                <span className="mt-4 text-xs uppercase tracking-widest text-white/45">{k.label}</span>
                <span dir="auto" className="mt-1 whitespace-pre-line break-words font-semibold text-white">{k.value}</span>
                <span className="mt-auto pt-4 text-sm text-gold transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1">{k.cta} {lang === "ur" ? "←" : "→"}</span>
              </a>
            ))}
          </div>
        ) : null}

        <div className={`mt-10 grid gap-6 ${c.formEnabled && c.mapEmbedUrl ? "lg:grid-cols-2" : ""}`}>
          {c.formEnabled ? <ContactForm /> : null}
          {c.mapEmbedUrl ? (
            <div className="glass min-h-[360px] overflow-hidden rounded-3xl p-2">
              <iframe
                src={c.mapEmbedUrl}
                title={t("Our location on Google Maps", "گوگل میپ پر ہمارا پتہ")}
                className="h-full min-h-[360px] w-full rounded-2xl"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          ) : null}
        </div>

        {socials.length ? (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <span className="text-sm text-white/50">{t("Follow us", "ہمیں فالو کریں")}</span>
            {socials.map(([k, label, d]) => (
              <a key={k} href={c[k]} target="_blank" rel="noreferrer" aria-label={label} className="glass grid h-11 w-11 place-items-center rounded-full text-white/75 transition hover:-translate-y-0.5 hover:text-gold">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill={k === "instagram" ? "none" : "currentColor"} stroke={k === "instagram" ? "currentColor" : "none"} strokeWidth="1.8" strokeLinecap="round">
                  <path d={d} />
                </svg>
              </a>
            ))}
          </div>
        ) : null}

        {faqs.length ? (
          <section id="faq" className="mx-auto mt-24 max-w-3xl scroll-mt-24">
            <div className="text-center">
              <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("FAQ", "سوالات")}</div>
              <h2 className="mt-3 font-display text-3xl text-white md:text-5xl">{t("Frequently asked questions", "عام پوچھے جانے والے سوالات")}</h2>
            </div>
            <div className="mt-10">
              <FaqList faqs={faqs} lang={lang} />
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
