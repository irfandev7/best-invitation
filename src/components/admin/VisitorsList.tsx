"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fmtMs, timeAgo } from "@/lib/analytics-format";

export type VisitorRow = {
  id: string;
  name: string;
  phone: string;
  slugs: string[];
  device: string;
  browser: string;
  os: string;
  source: string;
  views: number;
  activeMs: number;
  sessions: number;
  firstSeen: string;
  lastSeen: string;
  live: boolean;
  currentPage: string;
};

const deviceIcon = (d: string) => (d === "Mobile" ? "📱" : d === "Tablet" ? "📲" : "💻");

export function VisitorsList({ rows }: { rows: VisitorRow[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "customers" | "live">("all");
  const [q, setQ] = useState("");
  const [now, setNow] = useState(() => Date.now());

  // Keep "live" and "x min ago" fresh.
  useEffect(() => {
    const id = setInterval(() => {
      router.refresh();
      setNow(Date.now());
    }, 20_000);
    return () => clearInterval(id);
  }, [router]);

  const list = rows.filter((r) => {
    if (filter === "customers" && !r.name) return false;
    if (filter === "live" && !r.live) return false;
    if (q) {
      const text = `${r.name} ${r.phone} ${r.slugs.join(" ")} ${r.source} ${r.id}`.toLowerCase();
      if (!text.includes(q.toLowerCase())) return false;
    }
    return true;
  });

  return (
    <div className="glass overflow-hidden rounded-2xl">
      <div className="flex flex-col gap-3 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="font-semibold text-white">Visitors ({list.length})</div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input className="input sm:w-64" placeholder="Search name, phone, invitation…" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="flex gap-1 rounded-xl bg-white/5 p-1">
            {(["all", "customers", "live"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm capitalize ${filter === f ? "bg-gold text-ink" : "text-white/70"}`}>
                {f === "live" ? "🟢 Live now" : f}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-white/5 text-left text-xs uppercase tracking-wider text-white/45">
            <tr>
              <th className="px-5 py-3">Visitor</th>
              <th className="px-5 py-3">Last / current page</th>
              <th className="px-5 py-3">Pages</th>
              <th className="px-5 py-3">Time on site</th>
              <th className="px-5 py-3">Device & source</th>
              <th className="px-5 py-3">Last seen</th>
            </tr>
          </thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.id} className="border-t border-white/5 transition hover:bg-white/[0.03]">
                <td className="px-5 py-3">
                  <Link href={`/admin/visitors/${r.id}`} className="group block">
                    <div className="flex items-center gap-2 font-medium text-white group-hover:text-gold">
                      {r.live ? <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" title="Live now" /> : null}
                      {r.name || `Visitor #${r.id.slice(0, 6)}`}
                    </div>
                    <div className="text-xs text-white/45">
                      {r.phone || "Anonymous"}
                      {r.slugs.length ? ` • ${r.slugs.length} invitation${r.slugs.length > 1 ? "s" : ""}` : ""}
                    </div>
                  </Link>
                </td>
                <td className="px-5 py-3 text-white/75">{r.currentPage}</td>
                <td className="px-5 py-3 text-white/80">
                  {r.views}
                  <span className="text-xs text-white/40"> • {r.sessions} visit{r.sessions === 1 ? "" : "s"}</span>
                </td>
                <td className="px-5 py-3 text-gold">{fmtMs(r.activeMs)}</td>
                <td className="px-5 py-3 text-xs text-white/60">
                  {deviceIcon(r.device)} {r.device} • {r.browser} • {r.os}
                  <div className="text-white/40">from {r.source}</div>
                </td>
                <td className="px-5 py-3 text-xs text-white/60">{r.live ? <span className="text-emerald-300">Online now</span> : timeAgo(r.lastSeen, now)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 ? <p className="p-8 text-center text-sm text-white/50">No visitors match.</p> : null}
      </div>
    </div>
  );
}
