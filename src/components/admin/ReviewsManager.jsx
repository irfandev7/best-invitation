"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Stars } from "@/components/site/Stars";
import { api, Modal } from "./Modal";

const empty = { id: "", name: "", city: "", event: "", rating: 5, text: "", reply: "", approved: true, featured: false };

export function ReviewsManager({ reviews }) {
  const router = useRouter();
  const [filter, setFilter] = useState(reviews.some((r) => !r.approved) ? "pending" : "approved");
  const [draft, setDraft] = useState(null);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  const counts = { pending: reviews.filter((r) => !r.approved).length, approved: reviews.filter((r) => r.approved).length, all: reviews.length };
  const list = reviews.filter((r) => filter === "all" || (filter === "pending" ? !r.approved : r.approved));
  const avg = counts.approved ? reviews.filter((r) => r.approved).reduce((s, r) => s + r.rating, 0) / counts.approved : 0;

  async function save() {
    setSaving(true);
    setErr("");
    try {
      if (draft.id) await api(`/api/admin/reviews/${draft.id}`, "PUT", draft);
      else await api("/api/admin/reviews", "POST", draft);
      setDraft(null);
      router.refresh();
    } catch (e) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function update(r, patch) {
    try {
      await api(`/api/admin/reviews/${r.id}`, "PUT", { ...r, ...patch });
      router.refresh();
    } catch (e) {
      alert(e.message);
    }
  }

  async function remove(r) {
    if (!confirm(`Delete the review by ${r.name}?`)) return;
    await api(`/api/admin/reviews/${r.id}`, "DELETE");
    router.refresh();
  }

  const set = (k) => (e) => setDraft({ ...draft, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-white">Customer reviews</h1>
          <p className="text-sm text-white/50">
            Visitors write reviews on the website; they appear only after you approve them.
            {counts.approved ? ` Live average: ${avg.toFixed(1)} ★ from ${counts.approved}.` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex gap-1 rounded-xl bg-white/5 p-1">
            {["pending", "approved", "all"].map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`rounded-lg px-3 py-1.5 text-sm capitalize ${filter === f ? "bg-gold text-ink" : "text-white/70"}`}>
                {f} ({counts[f]})
              </button>
            ))}
          </div>
          <button onClick={() => { setErr(""); setDraft({ ...empty }); }} className="btn-gold rounded-xl px-5 py-2.5 text-sm">+ Add review</button>
        </div>
      </div>

      {list.length === 0 ? <div className="glass rounded-2xl p-10 text-center text-sm text-white/50">Nothing here.</div> : null}
      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((r) => (
          <div key={r.id} className={`glass rounded-2xl p-5 ${r.approved ? "" : "ring-1 ring-gold/40"}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-white">
                  {r.name}
                  {r.featured ? <span className="ms-2 rounded-full bg-gold/20 px-2 py-0.5 text-[10px] uppercase tracking-wider text-gold">Featured</span> : null}
                  {!r.approved ? <span className="ms-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-amber-300">Pending</span> : null}
                </div>
                <div className="text-xs text-white/45">
                  {[r.city, r.event, new Date(r.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" }), r.source === "admin" ? "added by admin" : "from website"].filter(Boolean).join(" • ")}
                </div>
              </div>
              <Stars value={r.rating} />
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-white/70">{r.text}</p>
            {r.reply ? <p className="mt-3 rounded-xl bg-white/5 p-3 text-xs text-white/60"><span className="text-gold">Your reply:</span> {r.reply}</p> : null}
            <div className="mt-4 flex flex-wrap gap-2">
              {r.approved ? (
                <button onClick={() => update(r, { approved: false, featured: false })} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10">Hide</button>
              ) : (
                <button onClick={() => update(r, { approved: true })} className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs text-emerald-300">✓ Approve</button>
              )}
              <button onClick={() => update(r, { featured: !r.featured, approved: r.featured ? r.approved : true })} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10">
                {r.featured ? "Unfeature" : "★ Feature"}
              </button>
              <button onClick={() => { setErr(""); setDraft(structuredClone(r)); }} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10">Edit / reply</button>
              <button onClick={() => remove(r)} className="rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-300">Delete</button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? "Edit review" : "Add review"}>
        {draft ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Customer name</label>
                <input className="input" value={draft.name} onChange={set("name")} />
              </div>
              <div>
                <label className="label">City</label>
                <input className="input" value={draft.city} onChange={set("city")} />
              </div>
              <div>
                <label className="label">Event</label>
                <input className="input" placeholder="e.g. Wedding" value={draft.event} onChange={set("event")} />
              </div>
              <div>
                <label className="label">Rating</label>
                <Stars value={draft.rating} onChange={(rating) => setDraft({ ...draft, rating })} size="text-2xl" />
              </div>
            </div>
            <div>
              <label className="label">Review</label>
              <textarea className="input" rows={4} value={draft.text} onChange={set("text")} />
            </div>
            <div>
              <label className="label">Your public reply (optional)</label>
              <textarea className="input" rows={2} value={draft.reply} onChange={set("reply")} />
            </div>
            <div className="flex flex-wrap gap-5">
              <label className="flex items-center gap-2 text-sm text-white/80">
                <input type="checkbox" className="accent-[#556b2f]" checked={draft.approved} onChange={set("approved")} /> Approved (show on website)
              </label>
              <label className="flex items-center gap-2 text-sm text-white/80">
                <input type="checkbox" className="accent-[#556b2f]" checked={draft.featured} onChange={set("featured")} /> Featured (shown first)
              </label>
            </div>
            {err ? <p className="text-sm text-red-300">{err}</p> : null}
            <button disabled={saving || !draft.name.trim() || draft.text.trim().length < 10} onClick={save} className="btn-gold w-full rounded-xl py-3 text-sm disabled:opacity-60">
              {saving ? "Saving…" : "Save review"}
            </button>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
