"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/site/Navbar";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "📊" },
  { href: "/admin/visitors", label: "Visitors", icon: "👥" },
  { href: "/admin/invitations", label: "Invitations", icon: "💌" },
  { href: "/admin/customers", label: "Customers", icon: "🙋" },
  { href: "/admin/requests", label: "Requests", icon: "🛠️" },
  { href: "/admin/templates", label: "Templates", icon: "🎴" },
  { href: "/admin/categories", label: "Categories", icon: "🗂️" },
  { href: "/admin/showcase", label: "Home showcase", icon: "📈" },
  { href: "/admin/contact", label: "Contact page", icon: "📬" },
  { href: "/admin/faqs", label: "FAQs", icon: "❓" },
  { href: "/admin/reviews", label: "Reviews", icon: "⭐" },
  { href: "/admin/settings", label: "Settings", icon: "⚙️" },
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
    <nav className="space-y-1">
      {NAV.map((n) => {
        const active = n.href === "/admin" ? path === "/admin" : path.startsWith(n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition",
              active ? "bg-gold/15 text-gold" : "text-white/65 hover:bg-white/5 hover:text-white",
            )}
          >
            <span>{n.icon}</span>
            {n.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-ink">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/5 bg-ink-2 p-5 lg:flex">
        <Logo />
        <div className="mb-3 mt-8 px-4 text-[10px] uppercase tracking-[0.3em] text-white/35">Super Admin</div>
        {nav}
        <div className="mt-auto space-y-2">
          <Link href="/" target="_blank" className="block rounded-xl px-4 py-2.5 text-sm text-white/60 hover:bg-white/5">🌐 View website</Link>
          <button onClick={logout} className="w-full rounded-xl px-4 py-2.5 text-left text-sm text-red-300 hover:bg-red-500/10">⎋ Logout</button>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/5 bg-ink-2/90 px-5 backdrop-blur lg:hidden">
        <Logo />
        <button onClick={() => setOpen((o) => !o)} className="text-white">☰</button>
      </header>
      {open ? (
        <div className="border-b border-white/5 bg-ink-2 p-4 lg:hidden">
          {nav}
          <button onClick={logout} className="mt-2 w-full rounded-xl px-4 py-2.5 text-left text-sm text-red-300">⎋ Logout</button>
        </div>
      ) : null}

      <main className="p-5 lg:ml-64 lg:p-8">{children}</main>
    </div>
  );
}
