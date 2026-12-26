"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AdminIcon } from "@/components/admin/AdminIcon";
import { Logo } from "@/components/site/Navbar";
import { cn } from "@/lib/utils";

const NAV = [
  {
    title: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: "dashboard" },
      { href: "/admin/visitors", label: "Visitors", icon: "visitors" },
    ],
  },
  {
    title: "Sales",
    items: [
      { href: "/admin/invitations", label: "Invitations", icon: "invitations" },
      { href: "/admin/customers", label: "Customers", icon: "customers" },
      { href: "/admin/requests", label: "Requests", icon: "requests" },
      { href: "/admin/print", label: "Print orders", icon: "print" },
      { href: "/admin/plans", label: "Plans", icon: "plans" },
    ],
  },
  {
    title: "Catalogue",
    items: [
      { href: "/admin/templates", label: "Templates", icon: "templates" },
      { href: "/admin/categories", label: "Categories", icon: "categories" },
    ],
  },
  {
    title: "Website",
    items: [
      { href: "/admin/hero", label: "Hero & seasons", icon: "showcase" },
      { href: "/admin/header-footer", label: "Header & footer", icon: "layout" },
      { href: "/admin/showcase", label: "Home showcase", icon: "showcase" },
      { href: "/admin/contact", label: "Contact page", icon: "contact" },
      { href: "/admin/faqs", label: "FAQs", icon: "faqs" },
      { href: "/admin/reviews", label: "Reviews", icon: "reviews" },
    ],
  },
  { title: "Account", items: [{ href: "/admin/settings", label: "Settings", icon: "settings" }] },
];

export function AdminShell({ children }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  const nav = (
    <nav className="space-y-6">
      {NAV.map((group) => (
        <div key={group.title}>
          <div className="mb-1.5 px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-white/40">{group.title}</div>
          <div className="space-y-0.5">
            {group.items.map((n) => {
              const active = n.href === "/admin" ? path === "/admin" : path.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
                    active ? "bg-gold/10 font-medium text-gold" : "text-white/65 hover:bg-white/[0.04] hover:text-white",
                  )}
                >
                  {active ? <span className="absolute inset-y-1.5 -start-5 w-[3px] rounded-e-full bg-gold" /> : null}
                  <AdminIcon name={n.icon} className={cn("h-[18px] w-[18px] shrink-0", active ? "text-gold" : "text-white/45")} />
                  {n.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  const footerLinks = (
    <div className="space-y-0.5 border-t border-white/[0.08] pt-4">
      <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/65 transition hover:bg-white/[0.04] hover:text-white">
        <AdminIcon name="external" className="h-[18px] w-[18px] text-white/45" /> View website
      </Link>
      <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-white/65 transition hover:bg-red-500/[0.06] hover:text-red-300">
        <AdminIcon name="logout" className="h-[18px] w-[18px] text-white/45" /> Log out
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-ink-2">
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-64 flex-col border-e border-white/[0.08] bg-ink lg:flex">
        <div className="flex h-16 items-center border-b border-white/[0.08] px-5">
          <Logo className="[&_img]:h-10" />
        </div>
        <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-6">{nav}</div>
        <div className="px-5 pb-5">{footerLinks}</div>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/[0.08] bg-ink/95 px-4 backdrop-blur lg:hidden">
        <Logo className="[&_img]:h-9" />
        <button onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open} className="grid h-9 w-9 place-items-center rounded-lg text-white/70 hover:bg-white/5">
          <AdminIcon name={open ? "close" : "menu"} />
        </button>
      </header>
      {open ? (
        <div className="border-b border-white/[0.08] bg-ink px-5 py-5 lg:hidden">
          {nav}
          <div className="mt-6">{footerLinks}</div>
        </div>
      ) : null}

      <main className="px-4 py-6 sm:px-6 lg:ms-64 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
