import Link from "next/link";
import { DEFAULT_FOOTER, isExternal, pick, resolveHref } from "@/lib/headerFooter";
import { getT } from "@/lib/i18n-server";
import { WhatsIcon } from "./WhatsIcon";

const SOCIALS = [
  ["facebook", "Facebook", "M14 8h3V4h-3c-2.8 0-4 1.8-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.7-.6Z"],
  ["instagram", "Instagram", "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5h.01"],
  ["tiktok", "TikTok", "M14 3v11.5a3.5 3.5 0 1 1-3-3.46V7.5A7 7 0 1 0 17.5 14V9.2A7 7 0 0 0 21 10V6.5A4 4 0 0 1 17.5 3H14Z"],
  ["youtube", "YouTube", "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z"],
];

function FooterLink({ href, children }) {
  const cls = "group inline-flex items-center text-white/70 transition-colors hover:text-snow";
  const inner = (
    <>
      <span className="h-px w-0 bg-gold transition-all duration-300 group-hover:me-2 group-hover:w-3" aria-hidden="true" />
      {children}
      {isExternal(href) ? <span className="ms-1.5 text-[10px] text-white/40" aria-hidden="true">↗</span> : null}
    </>
  );
  return isExternal(href) ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>{inner}</a>
  ) : (
    <Link href={href} className={cls}>{inner}</Link>
  );
}

/** A soft olive sprig, drawn faintly behind the footer. */
function Sprig({ className = "" }) {
  const leaves = [
    [60, 250, -35], [92, 214, 30], [96, 196, -40], [130, 160, 25], [128, 142, -45], [166, 108, 20], [160, 92, -50], [198, 58, 15],
  ];
  return (
    <svg viewBox="0 0 260 300" fill="none" className={className} aria-hidden="true">
      <path d="M20 296C60 240 110 170 230 20" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      {leaves.map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx="30" ry="10" transform={`rotate(${r} ${x} ${y})`} fill="currentColor" />
      ))}
    </svg>
  );
}

const GRID_COLS = ["", "sm:grid-cols-1", "sm:grid-cols-2", "sm:grid-cols-3", "sm:grid-cols-4"];

/** Content comes from Admin → Header & footer; social links and WhatsApp from the Contact page. */
export async function Footer({ footer = DEFAULT_FOOTER, contact = {} }) {
  const { lang, t } = await getT();
  const about = pick(lang, footer.about, footer.aboutUr);
  const copyright = pick(lang, footer.copyright, footer.copyrightUr).replaceAll("{year}", String(new Date().getFullYear()));
  const socials = footer.showSocial
    ? [
        ...(contact.whatsapp ? [["whatsapp", "WhatsApp", null, `https://wa.me/${contact.whatsapp}`]] : []),
        ...SOCIALS.filter(([k]) => contact[k]).map(([k, label, d]) => [k, label, d, contact[k]]),
      ]
    : [];
  const columns = footer.columns
    .map((c) => ({
      title: pick(lang, c.title, c.titleUr),
      links: c.links
        .filter((l) => l.visible)
        .map((l) => ({ href: resolveHref(l.href, contact.whatsapp), label: pick(lang, l.label, l.labelUr) }))
        .filter((l) => l.href),
    }))
    .filter((c) => c.title || c.links.length);

  return (
    <footer className="on-olive relative isolate mt-0 overflow-hidden rounded-t-[2.5rem] sm:rounded-t-[3.5rem]">
      {/* decoration */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute -start-32 -top-40 h-[28rem] w-[28rem] rounded-full bg-[#8a9a5b]/35 blur-3xl" />
        <div className="absolute -bottom-48 -end-24 h-[30rem] w-[30rem] rounded-full bg-[#2c3817]/60 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#ffffff_1px,transparent_1px)] [background-size:22px_22px]" />
        <Sprig className="absolute -end-6 top-6 h-72 w-auto text-white/[0.06] rtl:-scale-x-100 sm:h-96" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
      </div>

      <div className="mx-auto max-w-7xl px-5 pb-8 pt-16 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* brand */}
          <div className="lg:col-span-4">
            {/* The built-in logo has a light version made for the olive footer; an admin's own logo keeps a white plate so it always shows. */}
            <Link href="/" dir="ltr" aria-label="Dastak Dai, home" className={footer.logo ? "inline-block rounded-2xl bg-snow px-4 py-3 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5)] ring-4 ring-white/10 transition hover:-translate-y-0.5" : "inline-block transition hover:-translate-y-0.5"}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={footer.logo || "/logo/dastakdai-full-light.webp"} alt="Dastak Dai" width={900} height={523} className="h-24 w-auto sm:h-28" loading="lazy" />
            </Link>
            {about ? <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/75">{about}</p> : null}
            {socials.length ? (
              <div className="mt-6 flex flex-wrap gap-2.5">
                {socials.map(([k, label, d, href]) => (
                  <a
                    key={k}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    title={label}
                    className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/[0.06] text-snow backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-snow hover:bg-snow hover:text-olive"
                  >
                    {k === "whatsapp" ? (
                      <WhatsIcon className="h-[18px] w-[18px]" />
                    ) : (
                      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill={k === "instagram" ? "none" : "currentColor"} stroke={k === "instagram" ? "currentColor" : "none"} strokeWidth="1.8" strokeLinecap="round">
                        <path d={d} />
                      </svg>
                    )}
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          {/* link columns */}
          {columns.length ? (
            <div className={`grid grid-cols-2 gap-x-6 gap-y-10 lg:col-span-8 lg:ps-8 ${GRID_COLS[columns.length]}`}>
              {columns.map((c, i) => (
                <div key={i}>
                  {c.title ? (
                    <div className="mb-5">
                      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-snow">{c.title}</div>
                      <div className="mt-2.5 flex items-center gap-1" aria-hidden="true">
                        <span className="h-[2px] w-6 rounded-full bg-gold" />
                        <span className="h-[2px] w-1.5 rounded-full bg-gold/50" />
                      </div>
                    </div>
                  ) : null}
                  <ul className="space-y-3 text-sm">
                    {c.links.map((l, j) => (
                      <li key={j}><FooterLink href={l.href}>{l.label}</FooterLink></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* ornamental divider */}
        <div className="mt-14 flex items-center gap-4" aria-hidden="true">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/25 rtl:bg-gradient-to-l" />
          <span className="h-2 w-2 rotate-45 border border-white/40" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/25 rtl:bg-gradient-to-r" />
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-center text-xs text-white/65 sm:text-start">{copyright}</p>
          <a href="#" className="group flex items-center gap-2 text-xs text-white/65 transition hover:text-snow">
            {t("Back to top", "اوپر جائیں")}
            <span className="grid h-8 w-8 place-items-center rounded-full border border-white/20 transition duration-300 group-hover:-translate-y-0.5 group-hover:border-snow group-hover:bg-snow group-hover:text-olive">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
