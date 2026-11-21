"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LangToggle, useT } from "@/components/i18n/LangProvider";
import type { T } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const links = (t: T) => [
  { href: "/categories", label: t("Events", "تقریبات") },
  { href: "/templates", label: t("Templates", "ڈیزائن") },
  { href: "/wording", label: t("Card wording", "کارڈ کی عبارت") },
  { href: "/greetings", label: t("Free cards", "مفت کارڈ") },
  { href: "/#pricing", label: t("Pricing", "قیمتیں") },
  { href: "/my-invitations", label: t("My Invitations", "میرے دعوت نامے") },
];

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" dir="ltr" className={cn("flex items-center gap-2", className)}>
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-gold-2 via-gold to-amber-700 text-lg shadow-lg shadow-gold/30">
        <span className="font-[family-name:var(--font-script)] text-2xl leading-none text-ink">B</span>
      </span>
      <span className="whitespace-nowrap font-display text-lg tracking-wide text-white">
        Best <span className="text-gradient-gold">Invitation</span>
      </span>
    </Link>
  );
}

function AccountLink({ user, className = "" }: { user: { name: string; avatar: string } | null; className?: string }) {
  const t = useT();
  if (!user) {
    return (
      <Link href="/login" className={cn("whitespace-nowrap rounded-full border border-white/15 px-4 py-2 text-sm text-white/80 transition hover:border-gold hover:text-gold", className)}>
        {t("Log in", "لاگ ان")}
      </Link>
    );
  }
  return (
    <Link href="/account" className={cn("flex items-center gap-2 whitespace-nowrap rounded-full border border-white/15 py-1 pe-3 ps-1 text-sm text-white/85 transition hover:border-gold", className)} title={t("My account", "میرا اکاؤنٹ")}>
      {user.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.avatar} alt="" className="h-7 w-7 rounded-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        <span className="grid h-7 w-7 place-items-center rounded-full bg-gold font-semibold text-ink">{user.name.trim()[0]?.toUpperCase() || "?"}</span>
      )}
      <span className="max-w-24 truncate">{user.name.split(" ")[0]}</span>
    </Link>
  );
}

export function Navbar({ user = null }: { user?: { name: string; avatar: string } | null }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const t = useT();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "border-b border-white/5 bg-ink/80 backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Logo />
        <div className="hidden items-center gap-5 xl:flex">
          {links(t).map((l) => (
            <Link key={l.href} href={l.href} className="whitespace-nowrap text-sm text-white/70 transition hover:text-gold">
              {l.label}
            </Link>
          ))}
        </div>
        <div className="hidden items-center gap-3 xl:flex">
          <LangToggle />
          <AccountLink user={user} />
          <Link href="/categories" className="btn-gold whitespace-nowrap rounded-full px-5 py-2.5 text-sm">
            {t("Create Invitation", "دعوت نامہ بنائیں")}
          </Link>
        </div>
        <LangToggle className="ms-auto me-3 xl:hidden" />
        <button className="xl:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>
      {open ? (
        <div className="border-t border-white/5 bg-ink/95 px-5 pb-6 pt-2 backdrop-blur-xl xl:hidden">
          {links(t).map((l) => (
            <Link key={l.href} href={l.href} className="block py-3 text-white/80">
              {l.label}
            </Link>
          ))}
          <Link href={user ? "/account" : "/login"} className="block py-3 font-semibold text-gold">
            {user ? `👤 ${t("My account", "میرا اکاؤنٹ")} (${user.name.split(" ")[0]})` : t("Log in / Register", "لاگ ان / رجسٹر")}
          </Link>
          <Link href="/categories" className="btn-gold mt-3 block rounded-full px-5 py-3 text-center text-sm">
            {t("Create Invitation", "دعوت نامہ بنائیں")}
          </Link>
        </div>
      ) : null}
    </header>
  );
}
