"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PublicInvitation } from "@/lib/types";
import { formatDateParts, formatPrice, whatsappShareUrl } from "@/lib/utils";
import { api, Modal } from "./Modal";

export function InvitationsManager({
  invitations,
  templates,
  categories,
  currency,
}: {
  invitations: PublicInvitation[];
  templates: { id: string; name: string }[];
  categories: { id: string; name: string; icon: string }[];
  currency: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "due" | "paid" | "free" | "disabled">("all");
  const [cat, setCat] = useState("all");
  const [rsvpFor, setRsvpFor] = useState<PublicInvitation | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const tName = Object.fromEntries(templates.map((t) => [t.id, t.name]));
  const cMap = Object.fromEntries(categories.map((c) => [c.id, c]));

  const list = invitations.filter((i) => {
    const text = `${i.data.name1} ${i.data.name2} ${i.ownerName} ${i.ownerPhone} ${i.slug} ${i.data.venue}`.toLowerCase();
    if (q && !text.includes(q.toLowerCase())) return false;
    if (cat !== "all" && i.categoryId !== cat) return false;
    if (filter === "due") return i.price > 0 && !i.paid;
    if (filter === "paid") return i.price > 0 && i.paid;
    if (filter === "free") return i.price === 0;
    if (filter === "disabled") return i.status === "disabled";
    return true;
  });

  async function patch(id: string, body: object) {
    setBusy(id);
    try {
      await api(`/api/admin/invitations/${id}`, "PATCH", body);
      router.refresh();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBusy(null);
    }
  }
  async function remove(i: PublicInvitation) {
    if (!confirm(`Delete invitation for "${i.data.name1}"? The link will stop working. This cannot be undone.`)) return;
    setBusy(i.id);
    try {
      await api(`/api/admin/invitations/${i.id}`, "DELETE");
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-white">Invitations</h1>
        <p className="text-sm text-white/50">{invitations.length} total • Mark payments as received to remove the watermark.</p>
      </div>

      <div className="glass flex flex-col gap-3 rounded-2xl p-4 lg:flex-row lg:items-center">
        <input className="input lg:max-w-xs" placeholder="Search name, phone, code…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input lg:max-w-[200px]" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">All events</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
        </select>
        <div className="flex flex-wrap gap-1 rounded-xl bg-white/5 p-1">
          {(["all", "due", "paid", "free", "disabled"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-lg px-3 py-1.5 text-sm capitalize ${filter === f ? "bg-gold text-ink" : "text-white/70"}`}>
              {f === "due" ? "Payment due" : f}
            </button>
          ))}
        </div>
      </div>

      <div className="glass overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-white/5 text-left text-xs uppercase tracking-wider text-white/45">
            <tr>
              <th className="px-4 py-3">Invitation</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Event date</th>
              <th className="px-4 py-3">Stats</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((i) => {
              const going = i.rsvps.filter((r) => r.attending).reduce((s, r) => s + r.guests, 0);
              return (
                <tr key={i.id} className={`border-t border-white/5 ${i.status === "disabled" ? "opacity-50" : ""}`}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{cMap[i.categoryId]?.icon} {[i.data.name1, i.data.name2].filter(Boolean).join(" & ")}</div>
                    <div className="text-xs text-white/45">{tName[i.templateId] ?? "—"} • <span className="font-mono">{i.slug}</span></div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-white/80">{i.ownerName}</div>
                    <a className="text-xs text-emerald-300 hover:underline" target="_blank" rel="noreferrer" href={whatsappShareUrl(`Assalam o Alaikum ${i.ownerName}! Regarding your invitation (${i.slug}) on Best Invitation:`, i.ownerPhone.replace(/^0/, "92"))}>
                      {i.ownerPhone} ↗
                    </a>
                  </td>
                  <td className="px-4 py-3 text-white/70">{formatDateParts(i.data.date).full}</td>
                  <td className="px-4 py-3 text-xs text-white/60">
                    {i.data.functions?.length ? `🗓 ${i.data.functions.length + 1} functions • ` : ""}
                    {i.guests?.length ? `👪 ${i.guests.length} guests • ` : ""}
                    👀 {i.views} • <button className="underline hover:text-gold" onClick={() => setRsvpFor(i)}>✅ {i.rsvps.length} RSVPs ({going})</button>
                  </td>
                  <td className="px-4 py-3">
                    {i.price === 0 ? (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs text-emerald-300">Free</span>
                    ) : (
                      <button
                        disabled={busy === i.id}
                        onClick={() => patch(i.id, { paid: !i.paid })}
                        className={`rounded-full px-2.5 py-1 text-xs ${i.paid ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}
                        title="Click to toggle"
                      >
                        {i.paid ? "✓ Paid" : "Due"} {formatPrice(i.price, currency)}
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <a href={`/i/${i.slug}`} target="_blank" className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10">View</a>
                      <button disabled={busy === i.id} onClick={() => patch(i.id, { status: i.status === "active" ? "disabled" : "active" })} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10">
                        {i.status === "active" ? "Disable" : "Enable"}
                      </button>
                      <button disabled={busy === i.id} onClick={() => remove(i)} className="rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-300 hover:bg-red-500/20">Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {list.length === 0 ? <p className="p-8 text-center text-sm text-white/50">No invitations found.</p> : null}
      </div>

      <Modal open={!!rsvpFor} onClose={() => setRsvpFor(null)} title="Guest RSVPs">
        {rsvpFor && rsvpFor.rsvps.length === 0 ? <p className="text-sm text-white/50">No RSVPs yet.</p> : null}
        <div className="scrollbar-thin max-h-[60vh] space-y-2 overflow-y-auto">
          {rsvpFor?.rsvps.map((r) => (
            <div key={r.id} className="flex justify-between gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm">
              <div>
                <div className="text-white">{r.name}</div>
                {r.message ? <div className="text-white/50">“{r.message}”</div> : null}
              </div>
              <div className={r.attending ? "text-emerald-300" : "text-red-300"}>{r.attending ? `Coming • ${r.guests}` : "Declined"}</div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
