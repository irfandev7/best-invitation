"use client";

import { useRouter } from "next/navigation";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { useState } from "react";
import type { Category } from "@/lib/types";
import { api, Modal } from "./Modal";

const empty: Category = {
  id: "",
  slug: "",
  name: "",
  tagline: "",
  icon: "🎉",
  color: "#e7c36a",
  active: true,
  order: 99,
  fields: {
    name1Label: "Name",
    name2Label: null,
    defaultTitle: "",
    defaultHost: "You are cordially invited",
    defaultQuote: "",
    defaultMessage: "",
    sampleName1: "",
    sampleName2: "",
  },
};

export function CategoriesManager({ categories, counts }: { categories: Category[]; counts: Record<string, { templates: number; invitations: number }> }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Category | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!draft) return;
    setSaving(true);
    setErr("");
    try {
      if (isNew) await api("/api/admin/categories", "POST", draft);
      else await api(`/api/admin/categories/${draft.id}`, "PUT", draft);
      setDraft(null);
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function toggle(c: Category) {
    await api(`/api/admin/categories/${c.id}`, "PUT", { ...c, active: !c.active });
    router.refresh();
  }
  async function remove(c: Category) {
    if (!confirm(`Delete category "${c.name}"?`)) return;
    try {
      await api(`/api/admin/categories/${c.id}`, "DELETE");
      router.refresh();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  const setF = (k: keyof Category["fields"], v: string | null) => draft && setDraft({ ...draft, fields: { ...draft.fields, [k]: v } });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-white">Event categories</h1>
          <p className="text-sm text-white/50">Control which events appear on the website and what fields customers fill.</p>
        </div>
        <button onClick={() => { setErr(""); setIsNew(true); setDraft(structuredClone(empty)); }} className="btn-gold rounded-xl px-5 py-2.5 text-sm">+ New category</button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((c) => (
          <div key={c.id} className={`glass relative overflow-hidden rounded-2xl p-5 ${c.active ? "" : "opacity-50"}`}>
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-30 blur-2xl" style={{ background: c.color }} />
            <div className="flex items-start gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-xl text-3xl" style={{ background: `${c.color}33` }}><CategoryIcon id={c.id} emoji={c.icon} color={c.color} className="h-9 w-9" /></div>
              <div className="flex-1">
                <div className="font-semibold text-white">{c.name} {c.nameUr ? <span className="font-[family-name:var(--font-urdu)] text-sm font-normal text-white/60">· {c.nameUr}</span> : null} <span className="text-xs font-normal text-white/40">#{c.order}</span></div>
                <div className="text-xs text-white/50">{c.tagline}</div>
                <div className="mt-2 text-xs text-white/60">{counts[c.id]?.templates ?? 0} templates • {counts[c.id]?.invitations ?? 0} invitations</div>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => { setErr(""); setIsNew(false); setDraft(structuredClone(c)); }} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10">Edit</button>
              <button onClick={() => toggle(c)} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10">{c.active ? "Hide" : "Show"}</button>
              <button onClick={() => remove(c)} className="rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-300">Delete</button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!draft} onClose={() => setDraft(null)} title={isNew ? "New category" : "Edit category"}>
        {draft ? (
          <div className="space-y-4">
            <div className="grid grid-cols-[80px_1fr] gap-3">
              <div>
                <label className="label">Icon</label>
                <input className="input text-center text-xl" value={draft.icon} onChange={(e) => setDraft({ ...draft, icon: e.target.value })} />
              </div>
              <div>
                <label className="label">Name</label>
                <input className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="label">Tagline</label>
              <input className="input" value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Name in Urdu</label>
                <input dir="rtl" className="input font-[family-name:var(--font-urdu)]" placeholder="مثلاً شادی" value={draft.nameUr ?? ""} onChange={(e) => setDraft({ ...draft, nameUr: e.target.value })} />
              </div>
              <div>
                <label className="label">Tagline in Urdu</label>
                <input dir="rtl" className="input font-[family-name:var(--font-urdu)]" value={draft.taglineUr ?? ""} onChange={(e) => setDraft({ ...draft, taglineUr: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {isNew ? (
                <div>
                  <label className="label">URL slug</label>
                  <input className="input" placeholder="auto" value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} />
                </div>
              ) : null}
              <div>
                <label className="label">Colour</label>
                <input type="color" className="h-[42px] w-full cursor-pointer rounded-xl border border-white/10 bg-transparent" value={draft.color} onChange={(e) => setDraft({ ...draft, color: e.target.value })} />
              </div>
              <div>
                <label className="label">Sort order</label>
                <input className="input" type="number" value={draft.order} onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })} />
              </div>
            </div>

            <div className="rounded-2xl bg-white/5 p-4">
              <div className="mb-3 text-sm font-semibold text-white">Form fields & defaults</div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Name 1 label</label>
                  <input className="input" value={draft.fields.name1Label} onChange={(e) => setF("name1Label", e.target.value)} />
                </div>
                <div>
                  <label className="label">Name 2 label (blank = hide)</label>
                  <input className="input" value={draft.fields.name2Label ?? ""} onChange={(e) => setF("name2Label", e.target.value || null)} />
                </div>
                <div>
                  <label className="label">Sample name 1</label>
                  <input className="input" value={draft.fields.sampleName1} onChange={(e) => setF("sampleName1", e.target.value)} />
                </div>
                <div>
                  <label className="label">Sample name 2</label>
                  <input className="input" value={draft.fields.sampleName2} onChange={(e) => setF("sampleName2", e.target.value)} />
                </div>
                <div>
                  <label className="label">Default title</label>
                  <input className="input" value={draft.fields.defaultTitle} onChange={(e) => setF("defaultTitle", e.target.value)} />
                </div>
                <div>
                  <label className="label">Default top quote</label>
                  <input className="input" value={draft.fields.defaultQuote} onChange={(e) => setF("defaultQuote", e.target.value)} />
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label className="label">First function name</label>
                  <input className="input" placeholder="e.g. Mayun (optional)" value={draft.fields.mainFunctionName ?? ""} onChange={(e) => setDraft({ ...draft, fields: { ...draft.fields, mainFunctionName: e.target.value } })} />
                </div>
                <div>
                  <label className="label">Extra functions (comma separated)</label>
                  <input
                    className="input"
                    placeholder="e.g. Mehndi, Barat, Walima"
                    value={(draft.fields.extraFunctions ?? []).join(", ")}
                    onChange={(e) => setDraft({ ...draft, fields: { ...draft.fields, extraFunctions: e.target.value.split(",").map((x) => x.trimStart()) } })}
                  />
                </div>
              </div>
              <div className="mt-3">
                <label className="label">Default host line</label>
                <input className="input" value={draft.fields.defaultHost} onChange={(e) => setF("defaultHost", e.target.value)} />
              </div>
              <div className="mt-3">
                <label className="label">Default message</label>
                <textarea className="input" value={draft.fields.defaultMessage} onChange={(e) => setF("defaultMessage", e.target.value)} />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-white/80">
              <input type="checkbox" className="accent-[#e7c36a]" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} /> Show on website
            </label>
            {err ? <p className="text-sm text-red-300">{err}</p> : null}
            <button disabled={saving || !draft.name} onClick={save} className="btn-gold w-full rounded-xl py-3 text-sm disabled:opacity-60">{saving ? "Saving…" : "Save category"}</button>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
