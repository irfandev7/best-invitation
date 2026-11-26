import Link from "next/link";
import { FaqList } from "./FaqList";
import { Reveal } from "./Reveal";

/**
 * The FAQ block used on the home and contact pages: a full-width picture band, the section
 * heading, the numbered questions and a "Still have a question?" card underneath.
 * `help` = { href, label, external } for the card's button.
 */
export function FaqSection({ faqs, lang, t, id, help }) {
  if (!faqs?.length) return null;
  const helpLink = help ?? { href: "/contact", label: t("Ask us", "پوچھیں") };
  return (
    <div id={id} className="band-img band-cards scroll-mt-20">
      <section className="relative mx-auto max-w-7xl px-5 py-20">
        <Reveal>
          <div className="text-center">
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("FAQ", "سوالات")}</div>
            <h2 className="mt-3 font-display text-3xl leading-tight text-white md:text-5xl">{t("Questions families ask", "عام پوچھے جانے والے سوالات")}</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/55">
              {t(
                "Everything about making, sending and changing your invitation. Tap a question to see the answer.",
                "دعوت نامہ بنانے، بھیجنے اور بدلنے کے بارے میں سب کچھ۔ جواب دیکھنے کے لیے سوال پر ٹیپ کریں۔",
              )}
            </p>
          </div>
        </Reveal>
        <div className="mt-12">
          <FaqList faqs={faqs} lang={lang} />
        </div>
        <div className="mx-auto mt-10 flex max-w-md items-center gap-4 rounded-2xl border border-white/10 bg-snow p-5 shadow-[0_18px_40px_-30px_rgba(59,74,31,0.6)]">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold text-snow">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12a8.5 8.5 0 01-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1121 12z" />
              <path d="M9.5 9.5a2.5 2.5 0 114 2c-.8.5-1.5 1-1.5 2M12 16.5h.01" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-white">{t("Still have a question?", "مزید سوال ہے؟")}</div>
            <div className="text-sm text-white/55">{t("We reply on WhatsApp within minutes.", "ہم واٹس ایپ پر چند منٹوں میں جواب دیتے ہیں۔")}</div>
          </div>
          {helpLink.external ? (
            <a href={helpLink.href} target="_blank" rel="noreferrer" className="btn-gold shrink-0 rounded-full px-4 py-2 text-sm">
              {helpLink.label}
            </a>
          ) : (
            <Link href={helpLink.href} className="btn-gold shrink-0 rounded-full px-4 py-2 text-sm">
              {helpLink.label}
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
