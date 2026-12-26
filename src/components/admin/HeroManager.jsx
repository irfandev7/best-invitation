"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MAX_HERO_FACTS, MAX_HERO_SLIDES } from "@/lib/hero";
import { CALENDARS, EFFECTS, MAX_SEASONS, MONTHS } from "@/lib/seasons";
import { api } from "./Modal";

const urdu = "input font-[family-name:var(--font-urdu)]";

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint ? <p className="mt-1 text-xs text-white/40">{hint}</p> : null}
    </div>
  );
}

function IconBtn({ children, danger, ...props }) {
  return (
    <button
      type="button"
      {...props}
      className={`grid h-8 w-8 place-items-center rounded-lg text-xs disabled:opacity-30 ${danger ? "bg-red-500/10 text-red-300" : "bg-white/5 text-white/75 hover:bg-white/10"}`}
    >
      {children}
    </button>
  );
}

const move = (list, i, dir) => {
  const next = [...list];
  [next[i], next[i + dir]] = [next[i + dir], next[i]];
  return next;
};

const AddBtn = ({ children, ...props }) => (
  <button type="button" {...props} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:bg-white/10 disabled:opacity-40">
    {children}
  </button>
);

/** Save / restore buttons and the status line for one of the two forms. */
function useSaver(part, initial, label) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function send(body) {
    setSaving(true);
    setMsg("");
    try {
      const saved = await api("/api/admin/hero", "PUT", body);
      setValue(saved[part]);
      setMsg("Saved");
      router.refresh();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setSaving(false);
    }
  }

  const save = (e) => {
    e.preventDefault();
    send({ [part]: value });
  };
  const reset = () => confirm(`Restore the original ${label}? Your changes to it will be lost.`) && send({ reset: part });

  const actions = (
    <div className="flex flex-wrap items-center gap-4">
      <button disabled={saving} className="btn-gold rounded-xl px-6 py-3 text-sm disabled:opacity-60">{saving ? "Saving…" : `Save ${label}`}</button>
      <button type="button" disabled={saving} onClick={reset} className="text-sm text-white/50 hover:text-white">Restore default</button>
      {msg ? <span className={`text-sm ${msg === "Saved" ? "text-emerald-300" : "text-red-300"}`}>{msg}</span> : null}
    </div>
  );
  return { value, setValue, save, actions };
}

const dayText = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/**
 * Admin > Hero & seasons: the words, buttons and cards of the home page hero, and the season
 * calendar that decides what falls over the website (snow, kites, flags ...) and what the hero
 * lists as coming up.
 */
export function HeroManager({ hero, seasons, categories, today }) {
  const h = useSaver("hero", hero, "hero");
  const s = useSaver("seasons", seasons, "calendar");
  const setH = (k) => (v) => h.setValue({ ...h.value, [k]: v?.target ? v.target.value : v });
  const setList = (k, i, patch) => setH(k)(h.value[k].map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const setSeason = (i, patch) => s.setValue(s.value.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const text = (k, ur) => <input dir={ur ? "rtl" : undefined} className={ur ? urdu : "input"} value={h.value[k]} onChange={setH(k)} />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-white">Hero &amp; seasons</h1>
          <p className="text-sm text-white/50">The top of the home page, and the season calendar that dresses the website by itself. Blank Urdu fields show the English text.</p>
        </div>
        <a href="/" target="_blank" className="btn-ghost rounded-xl px-5 py-2.5 text-sm text-white">View website ↗</a>
      </div>

      {/* ---------- hero ---------- */}
      <form onSubmit={h.save} className="glass space-y-6 rounded-2xl p-6">
        <h2 className="font-display text-2xl text-white">Hero</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Small line above the heading">{text("kicker")}</Field>
          <Field label="Small line (Urdu)">{text("kickerUr", true)}</Field>
          <Field label="Heading">{text("title")}</Field>
          <Field label="Heading (Urdu)">{text("titleUr", true)}</Field>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Text under the heading" hint="Write {designs} where the number of designs should appear.">
            <textarea rows={3} className="input" value={h.value.text} onChange={setH("text")} />
          </Field>
          <Field label="Text (Urdu)">
            <textarea rows={3} dir="rtl" className={urdu} value={h.value.textUr} onChange={setH("textUr")} />
          </Field>
        </div>

        <div>
          <label className="label">Buttons</label>
          <div className="space-y-2">
            {[1, 2].map((n) => (
              <div key={n} className="grid items-center gap-2 rounded-xl bg-white/[0.03] p-2 md:grid-cols-[1fr_1fr_1.3fr]">
                <input className="input" placeholder={n === 1 ? "Main button" : "Second button (blank = hidden)"} value={h.value[`cta${n}Label`]} onChange={setH(`cta${n}Label`)} />
                <input dir="rtl" className={urdu} placeholder="Urdu label" value={h.value[`cta${n}LabelUr`]} onChange={setH(`cta${n}LabelUr`)} />
                <input className="input font-mono text-xs" placeholder="/categories" value={h.value[`cta${n}Href`]} onChange={setH(`cta${n}Href`)} />
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Short points under the buttons</label>
          <div className="space-y-2">
            {h.value.facts.map((f, i) => (
              <div key={i} className="grid items-center gap-2 rounded-xl bg-white/[0.03] p-2 md:grid-cols-[1fr_1fr_auto]">
                <input className="input" placeholder="{designs} ready designs" value={f.text} onChange={(e) => setList("facts", i, { text: e.target.value })} />
                <input dir="rtl" className={urdu} placeholder="Urdu" value={f.textUr} onChange={(e) => setList("facts", i, { textUr: e.target.value })} />
                <IconBtn title="Remove" danger onClick={() => setH("facts")(h.value.facts.filter((_, j) => j !== i))}>✕</IconBtn>
              </div>
            ))}
            <AddBtn disabled={h.value.facts.length >= MAX_HERO_FACTS} onClick={() => setH("facts")([...h.value.facts, { text: "", textUr: "" }])}>
              + Add point {h.value.facts.length >= MAX_HERO_FACTS ? `(max ${MAX_HERO_FACTS})` : ""}
            </AddBtn>
          </div>
        </div>

        <div>
          <label className="label">Cards in the slider</label>
          <p className="mb-2 text-xs text-white/40">One event per slide, in this order. The design ID is on the Templates page (for example t006); blank picks a featured design of that event.</p>
          <div className="space-y-2">
            {h.value.slides.map((sl, i) => (
              <div key={i} className="grid items-center gap-2 rounded-xl bg-white/[0.03] p-2 md:grid-cols-[1.4fr_1fr_auto]">
                <select className="input" value={sl.category} onChange={(e) => setList("slides", i, { category: e.target.value })}>
                  {categories.some((c) => c.id === sl.category) ? null : <option value={sl.category}>{sl.category || "Choose an event"}</option>}
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <input className="input font-mono text-xs" placeholder="Design ID, e.g. t006" value={sl.template} onChange={(e) => setList("slides", i, { template: e.target.value })} />
                <div className="flex gap-1">
                  <IconBtn title="Move up" disabled={i === 0} onClick={() => setH("slides")(move(h.value.slides, i, -1))}>↑</IconBtn>
                  <IconBtn title="Move down" disabled={i === h.value.slides.length - 1} onClick={() => setH("slides")(move(h.value.slides, i, 1))}>↓</IconBtn>
                  <IconBtn title="Remove" danger onClick={() => setH("slides")(h.value.slides.filter((_, j) => j !== i))}>✕</IconBtn>
                </div>
              </div>
            ))}
            <AddBtn disabled={h.value.slides.length >= MAX_HERO_SLIDES} onClick={() => setH("slides")([...h.value.slides, { category: categories[0]?.id ?? "", template: "" }])}>
              + Add slide {h.value.slides.length >= MAX_HERO_SLIDES ? `(max ${MAX_HERO_SLIDES})` : ""}
            </AddBtn>
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-white/80">
          <input type="checkbox" className="accent-[#556b2f]" checked={h.value.showSeasons} onChange={(e) => setH("showSeasons")(e.target.checked)} /> Show the event calendar at the top of the hero
        </label>

        {h.actions}
      </form>

      {/* ---------- season calendar ---------- */}
      <form onSubmit={s.save} className="glass space-y-6 rounded-2xl p-6">
        <div>
          <h2 className="font-display text-2xl text-white">Season calendar</h2>
          <p className="mt-1 text-sm text-white/50">
            Each occasion comes back every year on its dates. While it runs, the website shows its effect and the hero lists it first; the next ones follow, soonest first, and a
            finished one drops out by itself. When two overlap, the one higher in this list gives the effect.
          </p>
          <p className="mt-2 text-sm text-white/70">
            Today: <b className="text-white">{EFFECTS[today.effect]}</b>
            {today.current.length ? ` (${s.value.filter((x) => today.current.includes(x.id)).map((x) => x.name).join(", ")})` : ""}
          </p>
        </div>

        <div className="space-y-3">
          {s.value.map((x, i) => {
            const months = MONTHS[x.calendar];
            const days = x.calendar === "hijri" ? 30 : 31;
            const status = today.current.includes(x.id) ? "On now" : today.upcoming[x.id] ? `Next: ${dayText(today.upcoming[x.id])}` : "";
            const date = (m, d) => (
              <div className="flex gap-1">
                <select className="input" value={x[d]} onChange={(e) => setSeason(i, { [d]: Number(e.target.value) })}>
                  {Array.from({ length: days }, (_, k) => <option key={k} value={k + 1}>{k + 1}</option>)}
                </select>
                <select className="input" value={x[m]} onChange={(e) => setSeason(i, { [m]: Number(e.target.value) })}>
                  {months.map((name, k) => <option key={name} value={k + 1}>{name}</option>)}
                </select>
              </div>
            );
            return (
              <div key={i} className={`space-y-2 rounded-xl bg-white/[0.03] p-3 ${x.active ? "" : "opacity-50"}`}>
                <div className="grid items-center gap-2 md:grid-cols-[1fr_1fr_auto]">
                  <input className="input" placeholder="Name, e.g. Basant" value={x.name} onChange={(e) => setSeason(i, { name: e.target.value })} />
                  <input dir="rtl" className={urdu} placeholder="Urdu name" value={x.nameUr} onChange={(e) => setSeason(i, { nameUr: e.target.value })} />
                  <div className="flex items-center gap-1">
                    {status ? <span className={`me-2 text-xs ${status === "On now" ? "text-emerald-300" : "text-white/45"}`}>{status}</span> : null}
                    <IconBtn title="Move up (wins when two overlap)" disabled={i === 0} onClick={() => s.setValue(move(s.value, i, -1))}>↑</IconBtn>
                    <IconBtn title="Move down" disabled={i === s.value.length - 1} onClick={() => s.setValue(move(s.value, i, 1))}>↓</IconBtn>
                    <IconBtn title={x.active ? "Switch off" : "Switch on"} onClick={() => setSeason(i, { active: !x.active })}>{x.active ? "On" : "Off"}</IconBtn>
                    <IconBtn title="Remove" danger onClick={() => s.setValue(s.value.filter((_, j) => j !== i))}>✕</IconBtn>
                  </div>
                </div>
                <div className="grid gap-2 md:grid-cols-[0.9fr_1.2fr_1.2fr_1fr]">
                  <Field label="Calendar">
                    <select className="input" value={x.calendar} onChange={(e) => setSeason(i, { calendar: e.target.value })}>
                      {Object.entries(CALENDARS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </Field>
                  <Field label="From">{date("fromMonth", "fromDay")}</Field>
                  <Field label="To">{date("toMonth", "toDay")}</Field>
                  <Field label="Effect on the website">
                    <div className="flex gap-1">
                      <select className="input" value={x.effect} onChange={(e) => setSeason(i, { effect: e.target.value })}>
                        {Object.entries(EFFECTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                      {x.effect !== "none" ? (
                        <a href={`/?effect=${x.effect}`} target="_blank" title="See this effect on the website now" className="grid h-10 shrink-0 place-items-center rounded-lg bg-white/5 px-3 text-xs text-white/75 hover:bg-white/10">
                          Preview
                        </a>
                      ) : null}
                    </div>
                  </Field>
                </div>
                <div className="grid gap-2 md:grid-cols-[1fr_1fr_1fr]">
                  <input className="input" placeholder="Short note (shown on hover)" value={x.note} onChange={(e) => setSeason(i, { note: e.target.value })} />
                  <input dir="rtl" className={urdu} placeholder="Urdu note" value={x.noteUr} onChange={(e) => setSeason(i, { noteUr: e.target.value })} />
                  <input className="input font-mono text-xs" placeholder="Link, e.g. /greetings (blank = no link)" value={x.href} onChange={(e) => setSeason(i, { href: e.target.value })} />
                </div>
              </div>
            );
          })}
          <AddBtn
            disabled={s.value.length >= MAX_SEASONS}
            onClick={() => s.setValue([...s.value, { id: "", name: "", nameUr: "", calendar: "gregorian", fromMonth: 1, fromDay: 1, toMonth: 1, toDay: 7, effect: "none", note: "", noteUr: "", href: "", active: true }])}
          >
            + Add occasion {s.value.length >= MAX_SEASONS ? `(max ${MAX_SEASONS})` : ""}
          </AddBtn>
        </div>
        <p className="text-xs text-white/40">Islamic dates are calculated, so in Pakistan an occasion can begin a day later than shown; start a day early or end a day late if you want to be sure.</p>

        {s.actions}
      </form>
    </div>
  );
}
