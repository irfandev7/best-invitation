"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { LangToggle, useLang, useT } from "@/components/i18n/LangProvider";
import { DEFAULT_HEADER, isExternal, pick, resolveHref } from "@/lib/headerFooter";
import { cn } from "@/lib/utils";

/** Visible menu links in the visitor's language, with the WhatsApp shortcut resolved. */
const menuLinks = (header, lang, whatsapp) =>
  header.links
    .filter((l) => l.visible)
    .map((l) => ({ href: resolveHref(l.href, whatsapp), label: pick(lang, l.label, l.labelUr) }))
    .filter((l) => l.href);

function NavLink({ href, ...props }) {
  return isExternal(href) ? <a href={href} target="_blank" rel="noreferrer" {...props} /> : <Link href={href} {...props} />;
}

/**
 * The Dastak Dai logo for narrow bars: the envelope with the name beside it.
 * Used in the navbar and admin; the footer shows the full logo, envelope above the name.
 */
export function Logo({ className = "", src = "" }) {
  return (
    <Link href="/" dir="ltr" aria-label="Dastak Dai, home" className={cn("group flex shrink-0 items-center", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src || "/logo/dastakdai-nav.webp"}
        alt="Dastak Dai"
        width={1047}
        height={240}
        className="h-10 w-auto transition-transform duration-300 group-hover:-translate-y-0.5 sm:h-11 xl:h-[38px] 2xl:h-12"
      />
    </Link>
  );
}

/** Is this menu link the page being viewed? ("/#pricing" style links never are.) */
function isActive(href, pathname) {
  if (isExternal(href) || href.includes("#")) return false;
  const path = href.split("?")[0];
  return path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);
}

function Arrow({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn("h-4 w-4 rtl:-scale-x-100", className)} aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Avatar({ user, className = "h-7 w-7" }) {
  return user.avatar ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={user.avatar} alt="" className={cn("rounded-full object-cover ring-2 ring-snow", className)} referrerPolicy="no-referrer" />
  ) : (
    <span className={cn("grid place-items-center rounded-full bg-gradient-to-br from-gold-2 to-gold font-semibold text-snow ring-2 ring-snow", className)}>
      {user.name.trim()[0]?.toUpperCase() || "?"}
    </span>
  );
}

function AccountLink({ user }) {
  const t = useT();
  if (!user) {
    return (
      <Link href="/login" className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium text-white/75 2xl:px-3.5 transition hover:bg-gold/[0.07] hover:text-gold">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-4 w-4" aria-hidden="true">
          <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5c.8-4 3.7-6.3 7.5-6.3s6.7 2.3 7.5 6.3" />
        </svg>
        {t("Log in", "لاگ ان")}
      </Link>
    );
  }
  return (
    <Link href="/account" className="flex items-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-snow py-1 pe-3.5 ps-1 text-sm font-medium text-white/85 shadow-sm transition hover:border-gold/50" title={t("My account", "میرا اکاؤنٹ")}>
      <Avatar user={user} />
      <span className="max-w-24 truncate">{user.name.split(" ")[0]}</span>
    </Link>
  );
}

export function Navbar({ user = null, header = DEFAULT_HEADER, whatsapp = "" }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(null);
  const pathname = usePathname();
  const { lang, t } = useLang();
  const links = menuLinks(header, lang, whatsapp);
  const cta = header.ctaVisible ? { href: header.ctaHref, label: pick(lang, header.ctaLabel, header.ctaLabelUr) } : null;
  const activeIndex = links.findIndex((l) => isActive(l.href, pathname));
  // The pill sits under the hovered link, else under the current page's link.
  const pillIndex = hovered ?? (activeIndex >= 0 ? activeIndex : null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // The home page opens on a coloured hero, so the bar keeps its white pill there from the start.
  const solid = scrolled || open || pathname === "/";

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 sm:px-4">
      <nav
        className={cn(
          "relative mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full 2xl:max-w-[88rem] 2xl:gap-4 border px-4 transition-all duration-500 ease-out sm:px-5",
          solid
            ? "mt-3 h-[60px] border-white/[0.08] bg-ink/80 shadow-[0_18px_40px_-22px_rgba(30,36,23,0.35),0_2px_6px_-2px_rgba(30,36,23,0.08)] backdrop-blur-xl backdrop-saturate-150"
            : "mt-2 h-16 border-transparent bg-transparent",
        )}
      >
        <Logo src={header.logo} className={cn("transition-transform duration-500", solid ? "[&_img]:h-9 sm:[&_img]:h-10 xl:[&_img]:h-[38px] 2xl:[&_img]:h-11" : "")} />

        <div className="hidden items-center xl:flex" onMouseLeave={() => setHovered(null)}>
          {links.map((l, i) => {
            const active = i === activeIndex;
            return (
              <NavLink
                key={i}
                href={l.href}
                onMouseEnter={() => setHovered(i)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative isolate whitespace-nowrap rounded-full px-2 py-2 text-[13px] transition-colors min-[1360px]:text-sm 2xl:px-3",
                  active ? "font-semibold text-gold" : "text-white/70 hover:text-white",
                )}
              >
                {pillIndex === i ? (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-gold/[0.09]"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                ) : null}
                {l.label}
                {active ? <span className="absolute inset-x-0 -bottom-0.5 mx-auto h-1 w-1 rounded-full bg-gold" /> : null}
              </NavLink>
            );
          })}
        </div>

        <div className="hidden items-center gap-1.5 xl:flex 2xl:gap-2">
          {header.showLangToggle ? <LangToggle /> : null}
          {header.showLogin ? <AccountLink user={user} /> : null}
          {cta ? (
            <NavLink href={cta.href} className="btn-gold group flex items-center gap-2 whitespace-nowrap rounded-full py-2.5 pe-4 ps-5 text-sm">
              {cta.label}
              <span className="grid h-5 w-5 place-items-center rounded-full bg-snow/20 transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                <Arrow className="h-3 w-3" />
              </span>
            </NavLink>
          ) : null}
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          {header.showLangToggle ? <LangToggle /> : null}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={open}
            className={cn("relative grid h-10 w-10 place-items-center rounded-full transition", open ? "bg-gold text-snow" : "bg-gold/[0.08] text-gold hover:bg-gold/15")}
          >
            <span className={cn("absolute h-[1.5px] w-[18px] rounded-full bg-current transition-all duration-300", open ? "rotate-45" : "-translate-y-[5px]")} />
            <span className={cn("absolute h-[1.5px] w-[18px] rounded-full bg-current transition-all duration-300", open ? "-rotate-45" : "translate-y-[5px]")} />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open ? (
          <>
            <motion.button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="fixed inset-0 -z-10 bg-[#1e2417]/25 backdrop-blur-[2px] xl:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              className="mx-auto mt-2 max-w-7xl overflow-hidden rounded-[28px] border border-white/[0.08] bg-ink/95 p-3 shadow-[0_30px_60px_-30px_rgba(30,36,23,0.45)] backdrop-blur-xl xl:hidden"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              <div className="max-h-[calc(100dvh-9rem)] overflow-y-auto">
                <div className="grid gap-1 sm:grid-cols-2">
                  {links.map((l, i) => {
                    const active = i === activeIndex;
                    return (
                      <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i + 0.05 }}>
                        <NavLink
                          href={l.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "group flex items-center justify-between rounded-2xl px-4 py-3.5 text-[15px] transition",
                            active ? "bg-gold/[0.09] font-semibold text-gold" : "text-white/80 hover:bg-ink-2",
                          )}
                        >
                          {l.label}
                          <Arrow className="text-white/25 transition group-hover:translate-x-0.5 group-hover:text-gold" />
                        </NavLink>
                      </motion.div>
                    );
                  })}
                </div>

                {header.showLogin || cta ? (
                  <div className="mt-3 grid gap-2 border-t border-white/[0.07] pt-3 sm:grid-cols-2">
                    {header.showLogin ? (
                      <Link href={user ? "/account" : "/login"} className="flex items-center justify-center gap-2.5 rounded-2xl bg-ink-2 px-5 py-3.5 text-sm font-semibold text-white/85">
                        {user ? <Avatar user={user} className="h-6 w-6 text-xs" /> : null}
                        {user ? `${t("My account", "میرا اکاؤنٹ")} (${user.name.split(" ")[0]})` : t("Log in / Register", "لاگ ان / رجسٹر")}
                      </Link>
                    ) : null}
                    {cta ? (
                      <NavLink href={cta.href} className={cn("btn-gold flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm", header.showLogin ? "" : "sm:col-span-2")}>
                        {cta.label}
                        <Arrow />
                      </NavLink>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
