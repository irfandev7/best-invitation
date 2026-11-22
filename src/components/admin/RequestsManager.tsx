"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ChangeRequest } from "@/lib/types";
import { whatsappShareUrl } from "@/lib/utils";
import { api } from "./Modal";

export type AdminRequest = ChangeRequest & {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  invitationLabel: string;
  categoryLabel: string;
  templateName: string;
};

export function RequestsManager({ requests }: { requests: AdminRequest[] }) {
  const [filter, setFilter] = useState<"open" | "done" | "all">("open");
  const [kind, setKind] = useState<"all" | "design" | "change">("all");
  const byKind = requests.filter((r) => kind === "all" || (r.kind ?? "change") === kind);
  const list = byKind.filter((r) => filter === "all" || r.status === filter);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-white">Requests</h1>
          <p className="text-sm text-white/50">Customers ask for changes, help or a custom card design from their account page. Reply here — they see it in their account.</p>
        </div>
        <div className="flex flex-wrap gap-2">
        <div className="flex gap-1 rounded-xl bg-white/5 p-1">
          {(
            [
              ["all", "All types"],
              ["design", "🎨 Custom designs"],
              ["change", "🛠️ Changes"],
            ] as const
          ).map(([k, label]) => (
            <button key={k} onClick={() => setKind(k)} className={`rounded-lg px-3 py-1.5 text-sm ${kind === k ? "bg-gold text-ink" : "text-white/70"}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="flex gap-1 rounded-xl bg-white/5 p-1">
          {(["open", "done", "all"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-lg px-3 py-1.5 text-sm capitalize ${filter === f ? "bg-gold text-ink" : "text-white/70"}`}>
              {f} ({f === "all" ? byKind.length : byKind.filter((r) => r.status === f).length})
            </button>
          ))}
        </div>
        </div>
      </div>
      {list.length === 0 ? <div className="glass rounded-2xl p-10 text-center text-sm text-white/50">Nothing here.</div> : null}
      <div className="space-y-4">
        {list.map((r) => (
          <RequestCard key={r.id} r={r} />
        ))}
      </div>
    </div>
  );
}

function RequestCard({ r }: { r: AdminRequest }) {
  const router = useRouter();
  const [reply, setReply] = useState(r.reply);
  const [busy, setBusy] = useState(false);

  async function save(status?: "open" | "done") {
    setBusy(true);
    try {
      await api(`/api/admin/requests/${r.id}`, "PATCH", { reply, ...(status ? { status } : {}) });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`glass rounded-2xl p-5 ${r.status === "done" ? "opacity-70" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-semibold text-white">{r.customerName}</div>
          <div className="text-xs text-white/50">
            {r.customerEmail}
            {r.customerPhone ? ` • ${r.customerPhone}` : ""} • {new Date(r.createdAt).toLocaleString("en-GB")}
          </div>
          {r.kind === "design" ? (
            <div className="mt-1 text-xs text-purple-200">🎨 Custom design request{r.categoryLabel ? ` • ${r.categoryLabel}` : ""}</div>
          ) : r.invitationLabel ? (
            <a href={`/i/${r.invitationSlug}`} target="_blank" className="mt-1 inline-block text-xs text-gold underline">
              {r.invitationLabel} ↗
            </a>
          ) : (
            <div className="mt-1 text-xs text-white/40">General question</div>
          )}
        </div>
        <span className={`rounded-full px-3 py-1 text-xs ${r.status === "open" ? "bg-amber-500/15 text-amber-300" : "bg-emerald-500/15 text-emerald-300"}`}>{r.status === "open" ? "Open" : "Done"}</span>
      </div>
      <p dir="auto" className="mt-3 whitespace-pre-line rounded-xl bg-white/5 p-4 text-sm text-white/85">{r.message}</p>
      {r.images?.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {r.images.map((src, i) => (
            <a key={i} href={src} target="_blank" rel="noreferrer" title="Open full size">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-24 w-20 rounded-lg object-cover ring-1 ring-white/20" />
            </a>
          ))}
        </div>
      ) : null}
      {r.kind === "design" ? (
        <div className="mt-3">
          {r.templateId ? (
            <div className="text-sm text-emerald-300">
              ✓ Delivered as private design “{r.templateName || "deleted"}”.{" "}
              <Link href="/admin/templates" className="text-gold underline">Manage in Templates</Link>
            </div>
          ) : (
            <Link href={`/admin/templates?request=${r.id}`} className="inline-block rounded-lg bg-purple-500/20 px-4 py-2 text-sm text-purple-100 hover:bg-purple-500/30">
              🎨 Create custom design for {r.customerName}
            </Link>
          )}
        </div>
      ) : null}
      <textarea dir="auto" className="input mt-3 min-h-20" placeholder="Write a reply the customer will see in their account…" value={reply} onChange={(e) => setReply(e.target.value)} />
      <div className="mt-3 flex flex-wrap gap-2">
        <button disabled={busy} onClick={() => save()} className="btn-ghost rounded-lg px-4 py-2 text-sm text-white">Save reply</button>
        {r.status === "open" ? (
          <button disabled={busy} onClick={() => save("done")} className="btn-gold rounded-lg px-4 py-2 text-sm">Reply & mark done ✓</button>
        ) : (
          <button disabled={busy} onClick={() => save("open")} className="rounded-lg bg-white/5 px-4 py-2 text-sm text-white/80">Re-open</button>
        )}
        {r.customerPhone ? (
          <a
            href={whatsappShareUrl(`Assalam o Alaikum ${r.customerName}! About your request: ${r.message.slice(0, 120)}`, r.customerPhone.replace(/\D/g, "").replace(/^0/, "92"))}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg bg-[#25D366] px-4 py-2 text-sm font-semibold text-white"
          >
            WhatsApp
          </a>
        ) : null}
      </div>
    </div>
  );
}
