"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, Modal } from "./Modal";

const empty = { id: "", question: "", questionUr: "", answer: "", answerUr: "", active: true, showOnHome: true, order: 99 };
const urdu = "input font-[family-name:var(--font-urdu)]";

export function FaqManager({ faqs }) {
  const router = useRouter();
  const [draft, setDraft] = useState(null);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  function open(f) {
    setErr("");
    setDraft(f ? structuredClone(f) : { ...empty, order: (faqs.at(-1)?.order ?? 0) + 1 });
  }

  async function save() {
    setSaving(true);
    setErr("");
    try {
      if (draft.id) await api(`/api/admin/faqs/${draft.id}`, "PUT", draft);
      else await api("/api/admin/faqs", "POST", draft);
      setDraft(null);
      router.refresh();
    } catch (e) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function update(f, patch) {
    await api(`/api/admin/faqs/${f.id}`, "PUT", { ...f, ...patch });
    router.refresh();
  }

  /** Swap sort order with the neighbour above/below. */
  async function move(i, dir) {
    const a = faqs[i], b = faqs[i + dir];
    if (!b) return;
    const [oa, ob] = a.order === b.order ? [i + dir, i] : [b.order, a.order];
    await Promise.all([api(`/api/admin/faqs/${a.id}`, "PUT", { ...a, order: oa }), api(`/api/admin/faqs/${b.id}`, "PUT", { ...b, order: ob })]);
    router.refresh();
  }

  async function remove(f) {
    if (!confirm(`Delete this question?\n\n${f.question}`)) return;
    await api(`/api/admin/faqs/${f.id}`, "DELETE");
    router.refresh();
  }

  const set = (k) => (e) => setDraft({ ...draft, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-white">FAQs</h1>
          <p className="text-sm text-white/50">Questions shown on the Contact page and (if ticked) on the home page.</p>
        </div>
        <button onClick={() => open(null)} className="btn-gold rounded-xl px-5 py-2.5 text-sm">+ New question</button>
      </div>

      {faqs.length === 0 ? <div className="glass rounded-2xl p-10 text-center text-sm text-white/50">No questions yet.</div> : null}
      <div className="space-y-3">
        {faqs.map((f, i) => (
          <div key={f.id} className={`glass flex flex-wrap items-start gap-4 rounded-2xl p-5 ${f.active ? "" : "opacity-50"}`}>
            <div className="flex flex-col gap-1">
              <button disabled={i === 0} onClick={() => move(i, -1)} className="grid h-7 w-7 place-items-center rounded-lg bg-white/5 text-xs text-white/70 hover:bg-white/10 disabled:opacity-30" aria-label="Move up">▲</button>
              <button disabled={i === faqs.length - 1} onClick={() => move(i, 1)} className="grid h-7 w-7 place-items-center rounded-lg bg-white/5 text-xs text-white/70 hover:bg-white/10 disabled:opacity-30" aria-label="Move down">▼</button>
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-white">{f.question}</div>
              {f.questionUr ? <div dir="rtl" className="mt-1 font-[family-name:var(--font-urdu)] text-sm text-white/60">{f.questionUr}</div> : null}
              <p className="mt-2 line-clamp-2 text-sm text-white/55">{f.answer}</p>
              <div className="mt-2 flex gap-2 text-[11px]">
                {f.showOnHome ? <span className="rounded-full bg-gold/15 px-2 py-0.5 text-gold">Home page</span> : null}
                {!f.questionUr || !f.answerUr ? <span className="rounded-full bg-white/5 px-2 py-0.5 text-white/45">No Urdu</span> : null}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => open(f)} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10">Edit</button>
              <button onClick={() => update(f, { active: !f.active })} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10">{f.active ? "Hide" : "Show"}</button>
              <button onClick={() => remove(f)} className="rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-300">Delete</button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? "Edit question" : "New question"}>
        {draft ? (
          <div className="space-y-4">
            <div>
              <label className="label">Question</label>
              <input className="input" value={draft.question} onChange={set("question")} />
            </div>
            <div>
              <label className="label">Answer</label>
              <textarea className="input" rows={4} value={draft.answer} onChange={set("answer")} />
            </div>
            <div>
              <label className="label">Question in Urdu (optional)</label>
              <input dir="rtl" className={urdu} value={draft.questionUr} onChange={set("questionUr")} />
            </div>
            <div>
              <label className="label">Answer in Urdu (optional)</label>
              <textarea dir="rtl" className={urdu} rows={4} value={draft.answerUr} onChange={set("answerUr")} />
            </div>
            <div className="flex flex-wrap gap-5">
              <label className="flex items-center gap-2 text-sm text-white/80">
                <input type="checkbox" className="accent-[#e7c36a]" checked={draft.active} onChange={set("active")} /> Show on website
              </label>
              <label className="flex items-center gap-2 text-sm text-white/80">
                <input type="checkbox" className="accent-[#e7c36a]" checked={draft.showOnHome} onChange={set("showOnHome")} /> Also on home page
              </label>
            </div>
            {err ? <p className="text-sm text-red-300">{err}</p> : null}
            <button disabled={saving || !draft.question.trim() || !draft.answer.trim()} onClick={save} className="btn-gold w-full rounded-xl py-3 text-sm disabled:opacity-60">
              {saving ? "Saving…" : "Save question"}
            </button>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
