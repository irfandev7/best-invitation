"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShowcaseCard } from "@/components/site/ShowcaseCard";
import { DEFAULT_SHOWCASE, MAX_SHOWCASE_FUNCTIONS } from "@/lib/content";
import { api } from "./Modal";

export function ShowcaseManager({ showcase }) {
  const router = useRouter();
  const [s, setS] = useState(showcase);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setS({ ...s, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.type === "number" ? Number(e.target.value) : e.target.value });
  const setFn = (i, k, v) => setS({ ...s, functions: s.functions.map((f, j) => (j === i ? { ...f, [k]: v } : f)) });
  const moveFn = (i, dir) => {
    const fns = [...s.functions];
    [fns[i], fns[i + dir]] = [fns[i + dir], fns[i]];
    setS({ ...s, functions: fns });
  };

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      setS(await api("/api/admin/showcase", "PUT", s));
      setMsg("Saved ✓");
      router.refresh();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-white">Home showcase</h1>
          <p className="text-sm text-white/50">The sample &ldquo;Guest dashboard&rdquo; card in the home page&apos;s headcount section.</p>
        </div>
        <a href="/" target="_blank" className="btn-ghost rounded-xl px-5 py-2.5 text-sm text-white">🌐 View home page</a>
      </div>

      <div className="grid items-start gap-8 xl:grid-cols-[1fr_440px]">
        <form onSubmit={save} className="glass space-y-5 rounded-2xl p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Names on the card</label>
              <input className="input" maxLength={40} value={s.names} onChange={set("names")} />
            </div>
            <div>
              <label className="label">Families replied</label>
              <input className="input" type="number" min={0} value={s.familiesReplied} onChange={set("familiesReplied")} />
            </div>
          </div>

          <div className="rounded-2xl bg-white/5 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm font-semibold text-white">Functions</div>
              <button
                type="button"
                disabled={s.functions.length >= MAX_SHOWCASE_FUNCTIONS}
                onClick={() => setS({ ...s, functions: [...s.functions, { name: "", guests: 100, color: "#d4af37" }] })}
                className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10 disabled:opacity-40"
              >
                + Add function
              </button>
            </div>
            <div className="space-y-2">
              {s.functions.map((f, i) => (
                <div key={i} className="grid grid-cols-[auto_1fr_96px_44px_auto] items-center gap-2">
                  <div className="flex flex-col">
                    <button type="button" disabled={i === 0} onClick={() => moveFn(i, -1)} className="text-[10px] text-white/50 hover:text-white disabled:opacity-20" aria-label="Move up">▲</button>
                    <button type="button" disabled={i === s.functions.length - 1} onClick={() => moveFn(i, 1)} className="text-[10px] text-white/50 hover:text-white disabled:opacity-20" aria-label="Move down">▼</button>
                  </div>
                  <input className="input" placeholder="e.g. Mehndi" maxLength={30} value={f.name} onChange={(e) => setFn(i, "name", e.target.value)} aria-label="Function name" />
                  <input className="input" type="number" min={0} value={f.guests} onChange={(e) => setFn(i, "guests", Number(e.target.value))} aria-label="Guests" />
                  <input type="color" className="h-[42px] w-full cursor-pointer rounded-xl border border-white/10 bg-transparent" value={f.color} onChange={(e) => setFn(i, "color", e.target.value)} aria-label="Bar colour" />
                  <button type="button" onClick={() => setS({ ...s, functions: s.functions.filter((_, j) => j !== i) })} className="grid h-9 w-9 place-items-center rounded-lg bg-red-500/10 text-red-300" aria-label="Remove">✕</button>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-white/40">Bars scale to the largest number. Names like Mehndi, Barat, Walima are shown in Urdu automatically.</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Invited</label>
              <input className="input" type="number" min={0} value={s.invited} onChange={set("invited")} />
            </div>
            <div>
              <label className="label">Opened</label>
              <input className="input" type="number" min={0} value={s.opened} onChange={set("opened")} />
            </div>
            <div>
              <label className="label">To remind</label>
              <input className="input" type="number" min={0} value={s.toRemind} onChange={set("toRemind")} />
            </div>
          </div>

          <div className="flex flex-wrap gap-5">
            <label className="flex items-center gap-2 text-sm text-white/80">
              <input type="checkbox" className="accent-[#e7c36a]" checked={s.live} onChange={set("live")} /> Show &ldquo;Live&rdquo; badge
            </label>
            <label className="flex items-center gap-2 text-sm text-white/80">
              <input type="checkbox" className="accent-[#e7c36a]" checked={s.visible} onChange={set("visible")} /> Show this card on the home page
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button disabled={saving} className="btn-gold rounded-xl px-6 py-3 text-sm disabled:opacity-60">{saving ? "Saving…" : "Save showcase"}</button>
            <button type="button" onClick={() => confirm("Reset the card to the original sample values?") && setS(structuredClone(DEFAULT_SHOWCASE))} className="text-sm text-white/50 hover:text-white">
              Reset to sample
            </button>
            {msg ? <span className={`text-sm ${msg.startsWith("Saved") ? "text-emerald-300" : "text-red-300"}`}>{msg}</span> : null}
          </div>
        </form>

        <div className="xl:sticky xl:top-8">
          <div className="mb-3 text-xs uppercase tracking-[0.3em] text-white/35">Live preview</div>
          <div className="perspective">
            <ShowcaseCard s={{ ...s, functions: s.functions.filter((f) => f.name.trim()) }} />
          </div>
        </div>
      </div>
    </div>
  );
}
