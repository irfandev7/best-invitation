import { ContactForm } from "@/components/site/ContactForm";
import { FaqSection } from "@/components/site/FaqSection";
import { Reveal } from "@/components/site/Reveal";
import { WhatsIcon } from "@/components/site/WhatsIcon";
import { pick } from "@/lib/content";
import { getContact, getFaqs } from "@/lib/db";
import { getT } from "@/lib/i18n-server";
import { JsonLd } from "@/components/site/JsonLd";
import { absUrl, breadcrumbLd, faqLd, organizationLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contact Us",
  description: "Questions about a design, payment or a custom invitation card? Contact Dastak Dai on WhatsApp, email or through our contact form.",
  path: "/contact",
});

const SOCIALS = [
  ["facebook", "Facebook", "M14 8h3V4h-3c-2.8 0-4 1.8-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.7-.6Z"],
  ["instagram", "Instagram", "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5h.01"],
  ["tiktok", "TikTok", "M14 3v11.5a3.5 3.5 0 1 1-3-3.46V7.5A7 7 0 1 0 17.5 14V9.2A7 7 0 0 0 21 10V6.5A4 4 0 0 1 17.5 3H14Z"],
  ["youtube", "YouTube", "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z"],
];

/** Line icons for the contact cards and help list. */
const ICON = {
  phone: "M6.6 3h2.6l1.5 4.2-2 1.4a12 12 0 0 0 6.7 6.7l1.4-2 4.2 1.5v2.6A2.6 2.6 0 0 1 18.4 20 15.4 15.4 0 0 1 4 5.6 2.6 2.6 0 0 1 6.6 3Z",
  email: "M3 7l9 6 9-6M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1z",
  pin: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4.5l3 2",
  palette: "M12 3a9 9 0 0 0 0 18c1.2 0 1.6-.8 1.3-1.7-.4-1.1.3-2.3 1.5-2.3H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10ZM7.5 11h.01M10 7.5h.01M14 7.5h.01M16.5 11h.01",
  card: "M3 7h18v10H3zM3 10h18M7 14h3",
  edit: "M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4",
  users: "M16 19c0-2.2-1.8-4-4-4s-4 1.8-4 4M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM20 18c0-1.7-1-3-2.5-3.6M17 6.2a3 3 0 0 1 0 5.6M4 18c0-1.7 1-3 2.5-3.6M7 6.2a3 3 0 0 0 0 5.6",
};

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICON[name]} />
    </svg>
  );
}

export default async function ContactPage() {
  const [c, faqs, { t, lang }] = await Promise.all([getContact(), getFaqs(), getT()]);
  const address = pick(lang, c.address, c.addressUr);
  const hours = pick(lang, c.hours, c.hoursUr);
  const socials = SOCIALS.filter(([k]) => c[k]);
  const wa = c.whatsapp ? `https://wa.me/${c.whatsapp}` : "";
  const arrow = lang === "ur" ? "←" : "→";

  const cards = [
    c.whatsapp && {
      icon: <WhatsIcon className="h-6 w-6" />,
      label: t("WhatsApp", "واٹس ایپ"),
      value: `+${c.whatsapp}`,
      href: wa,
      cta: t("Chat now", "ابھی بات کریں"),
      tone: "bg-[#25D366]/12 text-[#128C4A]",
    },
    c.phone && {
      icon: <Icon name="phone" className="h-6 w-6" />,
      label: t("Phone", "فون"),
      value: c.phone,
      href: `tel:${c.phone.replace(/[^\d+]/g, "")}`,
      cta: t("Call us", "کال کریں"),
      tone: "bg-sky-500/10 text-sky-700",
    },
    c.email && {
      icon: <Icon name="email" className="h-6 w-6" />,
      label: t("Email", "ای میل"),
      value: c.email,
      href: `mailto:${c.email}`,
      cta: t("Write to us", "ای میل کریں"),
      tone: "bg-gold/10 text-gold",
    },
    address && {
      icon: <Icon name="pin" className="h-6 w-6" />,
      label: t("Address", "پتہ"),
      value: address,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address || address)}`,
      cta: t("Get directions", "راستہ دیکھیں"),
      tone: "bg-rose-500/10 text-rose-700",
    },
    hours && {
      icon: <Icon name="clock" className="h-6 w-6" />,
      label: t("Working hours", "اوقاتِ کار"),
      value: hours,
      tone: "bg-amber-500/10 text-amber-700",
    },
  ].filter(Boolean);

  const help = [
    ["palette", t("Custom designs", "اپنی پسند کا ڈیزائن"), t("Share your theme or a photo of your card; we design it for you.", "اپنی تھیم یا کارڈ کی تصویر بھیجیں؛ ہم ڈیزائن بنا دیں گے۔")],
    ["card", t("Payment & activation", "ادائیگی اور فعال کرنا"), t("JazzCash, EasyPaisa or bank transfer, activated within minutes.", "جاز کیش، ایزی پیسہ یا بینک ٹرانسفر، چند منٹوں میں فعال۔")],
    ["edit", t("Changes to your card", "کارڈ میں تبدیلی"), t("Stuck editing a date, venue or guest list? We'll help.", "تاریخ، جگہ یا مہمانوں کی فہرست بدلنے میں مشکل؟ ہم مدد کریں گے۔")],
    ["users", t("Big events & companies", "بڑی تقریبات اور کمپنیاں"), t("Corporate events, bulk invitations and special requests.", "کارپوریٹ تقریبات، زیادہ دعوت نامے اور خاص فرمائشیں۔")],
  ];

  return (
    <div className="relative">
      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "ContactPage", name: "Contact Dastak Dai", url: absUrl("/contact"), about: organizationLd(c) },
          breadcrumbLd([["Home", "/"], ["Contact", "/contact"]]),
          ...(faqs.length ? [faqLd(faqs)] : []),
        ]}
      />

      {/* ---------------- HERO ---------------- */}
      <div className="band-img band-jaali">
        <section className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-32 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("Contact us", "ہم سے رابطہ")}</div>
            <h1 className="mt-3 font-display text-4xl leading-tight text-white md:text-6xl">{pick(lang, c.heading, c.headingUr)}</h1>
            {c.intro ? <p className="mt-5 max-w-xl whitespace-pre-line text-lg leading-relaxed text-white/60">{pick(lang, c.intro, c.introUr)}</p> : null}

            <div className="mt-8 flex flex-wrap gap-3">
              {wa ? (
                <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-snow shadow-[0_12px_28px_-12px_rgba(37,211,102,0.7)] transition hover:-translate-y-0.5 hover:brightness-105">
                  <WhatsIcon className="h-5 w-5" /> {t("Chat on WhatsApp", "واٹس ایپ پر بات کریں")}
                </a>
              ) : null}
              <a href="#message" className="btn-ghost inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium text-white">
                <Icon name="email" /> {t("Send a message", "پیغام بھیجیں")}
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/60">
              {[t("Replies within an hour", "ایک گھنٹے میں جواب"), t("Help in Urdu & English", "اردو اور انگریزی میں مدد"), t("Free design advice", "مفت ڈیزائن مشورہ")].map((x) => (
                <span key={x} className="flex items-center gap-2">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-gold/15 text-[11px] text-gold">✓</span> {x}
                </span>
              ))}
            </div>
          </Reveal>

          {/* a WhatsApp-style chat, to show how easy it is */}
          <Reveal delay={0.15}>
            <div className="relative mx-auto w-full max-w-sm">
              <div className="overflow-hidden rounded-3xl border border-white/10 bg-snow shadow-[0_40px_80px_-40px_rgba(30,36,23,0.55)]">
                <div className="flex items-center gap-3 bg-[#3b4a1f] px-5 py-4 text-snow">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo/dastakdai-mark.webp" alt="" className="h-10 w-10 rounded-full bg-snow object-contain p-1" />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">Dastak Dai</div>
                    <div className="flex items-center gap-1.5 text-xs text-snow/75">
                      <span className="h-2 w-2 rounded-full bg-[#25D366]" /> {t("online · usually replies in minutes", "آن لائن · عموماً چند منٹ میں جواب")}
                    </div>
                  </div>
                </div>
                <div className="space-y-3 bg-[#efeae2] p-5 text-sm" style={{ backgroundImage: "radial-gradient(rgba(85,107,47,0.08) 1px, transparent 1px)", backgroundSize: "14px 14px" }}>
                  <div className="ms-auto max-w-[82%] rounded-2xl rounded-se-sm bg-[#d9fdd3] px-4 py-2.5 text-[#1e2417] shadow-sm">
                    {t("Assalam o Alaikum! Can you make a custom Barat card in maroon & gold?", "السلام علیکم! کیا آپ میرون اور گولڈ میں بارات کا کارڈ بنا سکتے ہیں؟")}
                    <div className="mt-1 text-end text-[10px] text-[#1e2417]/45">10:02 ✓✓</div>
                  </div>
                  <div className="max-w-[82%] rounded-2xl rounded-ss-sm bg-snow px-4 py-2.5 text-[#1e2417] shadow-sm">
                    {t("Walaikum Assalam! Of course 😊 Send us your names and functions, and we'll share the first design today.", "وعلیکم السلام! بالکل 😊 نام اور فنکشنز بھیج دیں، ہم آج ہی پہلا ڈیزائن بھیج دیں گے۔")}
                    <div className="mt-1 text-end text-[10px] text-[#1e2417]/45">10:04</div>
                  </div>
                  <div className="ms-auto max-w-[60%] rounded-2xl rounded-se-sm bg-[#d9fdd3] px-4 py-2.5 text-[#1e2417] shadow-sm">
                    {t("JazakAllah! 🤲", "جزاک اللہ! 🤲")}
                    <div className="mt-1 text-end text-[10px] text-[#1e2417]/45">10:05 ✓✓</div>
                  </div>
                </div>
              </div>
              {hours ? (
                <div className="absolute -bottom-5 start-3 flex items-center gap-2 sm:-start-4 rounded-2xl border border-white/10 bg-snow px-4 py-3 text-sm shadow-[0_18px_40px_-20px_rgba(30,36,23,0.45)]">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-gold/10 text-gold">
                    <Icon name="clock" className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-white/45">{t("Open", "اوقات")}</div>
                    <div className="font-semibold text-white">{hours}</div>
                  </div>
                </div>
              ) : null}
            </div>
          </Reveal>
        </section>
      </div>

      {/* ---------------- WAYS TO REACH US + FORM ---------------- */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <Reveal>
          <div className="text-center">
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("Get in touch", "رابطہ کریں")}</div>
            <h2 className="mt-3 font-display text-3xl leading-tight text-white md:text-5xl">{t("Pick the way that suits you", "جو طریقہ آسان لگے")}</h2>
          </div>
        </Reveal>

        {cards.length ? (
          <div className={`mt-12 grid gap-4 sm:grid-cols-2 ${cards.length >= 5 ? "lg:grid-cols-5" : cards.length === 4 ? "lg:grid-cols-4" : cards.length === 3 ? "lg:grid-cols-3" : ""}`}>
            {cards.map((k, i) => {
              const body = (
                <>
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${k.tone}`}>{k.icon}</span>
                  <span className="mt-5 text-xs font-semibold uppercase tracking-widest text-white/45">{k.label}</span>
                  <span dir="auto" className="mt-1 whitespace-pre-line break-words font-semibold text-white">{k.value}</span>
                  {k.cta ? (
                    <span className="mt-auto pt-5 text-sm font-medium text-gold">
                      {k.cta} <span className="inline-block transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1">{arrow}</span>
                    </span>
                  ) : null}
                </>
              );
              const cls = "group flex flex-col rounded-3xl border border-white/10 bg-snow p-6 shadow-[0_18px_40px_-34px_rgba(30,36,23,0.55)] transition duration-300";
              return (
                <Reveal key={k.label} delay={i * 0.06} className="h-full">
                  {k.href ? (
                    <a href={k.href} target={k.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={`${cls} h-full hover:-translate-y-1 hover:border-gold/40 hover:shadow-[0_26px_50px_-30px_rgba(59,74,31,0.6)]`}>
                      {body}
                    </a>
                  ) : (
                    <div className={`${cls} h-full`}>{body}</div>
                  )}
                </Reveal>
              );
            })}
          </div>
        ) : null}

        <div id="message" className="mt-16 grid scroll-mt-24 gap-8 lg:grid-cols-[1fr_380px]">
          {c.formEnabled ? (
            <Reveal>
              <ContactForm />
            </Reveal>
          ) : null}

          <Reveal delay={0.1}>
            <div className="space-y-6">
              <div className="rounded-3xl bg-gradient-to-br from-[#3b4a1f] to-[#556b2f] p-7 text-snow shadow-[0_30px_60px_-35px_rgba(30,36,23,0.8)]">
                <div className="text-xs font-semibold uppercase tracking-[0.3em] text-[#e6d9a8]">{t("We can help with", "ہم مدد کر سکتے ہیں")}</div>
                <ul className="mt-5 space-y-5">
                  {help.map(([icon, title, text]) => (
                    <li key={title} className="flex gap-3.5">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-snow/10 text-[#e6d9a8]">
                        <Icon name={icon} />
                      </span>
                      <div>
                        <div className="font-semibold">{title}</div>
                        <div className="mt-0.5 text-sm leading-relaxed text-snow/70">{text}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {socials.length ? (
                <div className="rounded-3xl border border-white/10 bg-snow p-6">
                  <div className="font-semibold text-white">{t("Follow us", "ہمیں فالو کریں")}</div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {socials.map(([k, label, d]) => (
                      <a key={k} href={c[k]} target="_blank" rel="noreferrer" aria-label={label} className="grid h-11 w-11 place-items-center rounded-full bg-gold/10 text-gold transition hover:-translate-y-0.5 hover:bg-gold hover:text-snow">
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill={k === "instagram" ? "none" : "currentColor"} stroke={k === "instagram" ? "currentColor" : "none"} strokeWidth="1.8" strokeLinecap="round">
                          <path d={d} />
                        </svg>
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}

              {c.mapEmbedUrl ? (
                <div className="overflow-hidden rounded-3xl border border-white/10 bg-snow p-2">
                  <iframe
                    src={c.mapEmbedUrl}
                    title={t("Our location on Google Maps", "گوگل میپ پر ہمارا پتہ")}
                    className="h-64 w-full rounded-2xl"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              ) : null}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- FAQ (same as the home page) ---------------- */}
      <FaqSection
        id="faq"
        faqs={faqs}
        lang={lang}
        t={t}
        help={wa ? { href: wa, label: t("Chat now", "ابھی بات کریں"), external: true } : { href: "#message", label: t("Ask us", "پوچھیں") }}
      />
    </div>
  );
}
