import Link from "next/link";
import { JsonLd } from "@/components/site/JsonLd";
import { WhatsIcon } from "@/components/site/WhatsIcon";
import { pick } from "@/lib/content";
import { LEGAL_UPDATED } from "@/lib/legal";
import { absUrl, breadcrumbLd, SITE_NAME } from "@/lib/seo";

/**
 * Renders a legal document from src/lib/legal.js: header with "Last updated",
 * a table of contents, numbered sections and the business contact details.
 * `contact` / `settings` come from getContact() / getSettings(); empty details are skipped.
 */
export function LegalPage({ doc, path, lang, t, contact, settings, related }) {
  const site = settings?.siteName || SITE_NAME;
  const text = (v) => (lang === "ur" && v.ur ? v.ur : v.en).replaceAll("{site}", site);

  return (
    <div className="relative">
      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "WebPage", name: doc.title.en, url: absUrl(path), dateModified: LEGAL_UPDATED.iso, inLanguage: ["en", "ur"] },
          breadcrumbLd([["Home", "/"], [doc.title.en, path]]),
        ]}
      />
      <div className="absolute inset-0 -z-10 h-[560px] bg-aurora [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" />
      <div className="mx-auto max-w-6xl px-5 pb-10 pt-32">
        <header className="text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("Legal", "قانونی معلومات")}</div>
          <h1 className="mx-auto mt-3 max-w-3xl font-display text-4xl text-white md:text-6xl">{text(doc.title)}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-white/60">{text(doc.summary)}</p>
          <div className="glass mt-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-white/75">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            {t("Last updated", "آخری بار تازہ کاری")}: <time dateTime={LEGAL_UPDATED.iso}>{lang === "ur" ? LEGAL_UPDATED.ur : LEGAL_UPDATED.en}</time>
          </div>
        </header>

        <div className="mt-14 grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-14">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <nav aria-label={t("On this page", "اس صفحے پر")} className="glass rounded-2xl p-5">
              <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/45">{t("On this page", "اس صفحے پر")}</div>
              <ol className="grid gap-0.5 text-sm sm:grid-cols-2 lg:grid-cols-1">
                {doc.sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="flex gap-2 rounded-lg px-2 py-1.5 text-white/65 transition hover:bg-white/5 hover:text-gold">
                      <span className="w-5 shrink-0 font-sans text-xs leading-5 tabular-nums text-gold/70">{num(i)}</span>
                      <span>{text(s.title)}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            {related ? (
              <Link href={related.href} className="glass mt-4 flex items-center justify-between gap-3 rounded-2xl px-5 py-4 text-sm text-white/75 transition hover:border-gold/30 hover:text-gold">
                <span>
                  <span className="block text-xs text-white/40">{t("Also read", "یہ بھی پڑھیں")}</span>
                  {related.label}
                </span>
                <span aria-hidden>{t("→", "←")}</span>
              </Link>
            ) : null}
          </aside>

          <article className="max-w-3xl">
            {doc.sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-28 border-b border-white/5 py-9 first:pt-0 last:border-0">
                <h2 className="flex items-baseline gap-3 font-display text-2xl text-white md:text-3xl">
                  <span className="font-sans text-sm font-semibold tabular-nums text-gold/80">{num(i)}</span>
                  {text(s.title)}
                </h2>
                <div className={`mt-4 space-y-4 text-white/70 ${lang === "ur" ? "text-base md:text-[17px]" : "text-[15px] leading-relaxed md:text-base"}`}>
                  {s.blocks.map((b, j) => (b.list ? <BlockList key={j} items={b.list} text={text} /> : <p key={j}>{text(b)}</p>))}
                  {s.contact ? <ContactDetails contact={contact} site={site} lang={lang} t={t} /> : null}
                </div>
              </section>
            ))}
          </article>
        </div>
      </div>
    </div>
  );
}

/** "01", "02"… — no trailing dot, which would jump to the wrong side in Urdu (RTL). */
const num = (i) => String(i + 1).padStart(2, "0");

/** Bullets; items labelled with code names (cookies) become a two-column table. */
function BlockList({ items, text }) {
  if (items.every((it) => typeof it.label === "string")) {
    return (
      <div className="overflow-hidden rounded-2xl border border-white/10">
        {items.map((it) => (
          <div key={it.label} className="grid gap-2 border-b border-white/5 bg-white/[0.02] px-4 py-3 last:border-0 sm:grid-cols-[190px_minmax(0,1fr)] sm:gap-4">
            <span dir="ltr" className="flex flex-wrap content-start gap-1.5 self-start justify-self-start">
              {it.label.split(" · ").map((name) => (
                <code key={name} className="whitespace-nowrap rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-[12.5px] leading-5 text-gold-2">{name}</code>
              ))}
            </span>
            <span>{text(it)}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <ul className="list-disc space-y-2.5 ps-5 marker:text-gold/70">
      {items.map((it, i) => (
        <li key={i} className="ps-1">
          {it.label ? <strong className="font-semibold text-white">{text(it.label)}: </strong> : null}
          {text(it)}
        </li>
      ))}
    </ul>
  );
}

function ContactDetails({ contact, site, lang, t }) {
  const address = pick(lang, contact.address, contact.addressUr);
  const rows = [
    [t("Business", "ادارہ"), <span key="n" className="font-semibold text-white">{site}</span>],
    contact.email && [t("Email", "ای میل"), <a key="e" href={`mailto:${contact.email}`} dir="ltr" className="text-gold hover:underline">{contact.email}</a>],
    contact.phone && [
      t("Phone", "فون"),
      <a key="p" href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} dir="ltr" className="text-gold hover:underline">{contact.phone}</a>,
    ],
    contact.whatsapp && [
      t("WhatsApp", "واٹس ایپ"),
      <a key="w" href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noreferrer" dir="ltr" className="inline-flex items-center gap-1.5 text-gold hover:underline">
        <WhatsIcon className="h-4 w-4" />+{contact.whatsapp}
      </a>,
    ],
    address && [t("Address", "پتہ"), <span key="a" className="whitespace-pre-line">{address}</span>],
  ].filter(Boolean);

  return (
    <div className="glass rounded-2xl p-5 md:p-6">
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[110px_minmax(0,1fr)]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-xs uppercase tracking-widest text-white/40 sm:pt-1">{label}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <Link href="/contact" className="mt-5 inline-flex items-center gap-1 text-sm text-gold hover:underline">
        {t("Contact page", "رابطے کا صفحہ")} <span aria-hidden>{t("→", "←")}</span>
      </Link>
    </div>
  );
}
