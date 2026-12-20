"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MAX_COLUMN_LINKS, MAX_FOOTER_COLUMNS, MAX_HEADER_LINKS, WHATSAPP_HREF } from "@/lib/headerFooter";
import { api } from "./Modal";

const urdu = "input font-[family-name:var(--font-urdu)]";
const HREF_HINT = `A page on this site (/templates, /contact#faq), a full https:// link, mailto:, tel:, or “${WHATSAPP_HREF}” for your WhatsApp number.`;

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint ? <p className="mt-1 text-xs text-white/40">{hint}</p> : null}
    </div>
  );
}

function Check({ checked, onChange, children }) {
  return (
    <label className="flex items-center gap-2 text-sm text-white/80">
      <input type="checkbox" className="accent-[#556b2f]" checked={checked} onChange={(e) => onChange(e.target.checked)} /> {children}
    </label>
  );
}

const move = (list, i, dir) => {
  const next = [...list];
  [next[i], next[i + dir]] = [next[i + dir], next[i]];
  return next;
};

/** Editable list of { label, labelUr, href, visible } with reorder / hide / remove. */
function LinkList({ links, max, onChange }) {
  const set = (i, k, v) => onChange(links.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  return (
    <div className="space-y-2">
      {links.map((l, i) => (
        <div key={i} className={`grid items-center gap-2 rounded-xl bg-white/[0.03] p-2 md:grid-cols-[1fr_1fr_1.3fr_auto] ${l.visible ? "" : "opacity-50"}`}>
          <input className="input" placeholder="Label" value={l.label} onChange={(e) => set(i, "label", e.target.value)} />
          <input dir="rtl" className={urdu} placeholder="Urdu label" value={l.labelUr} onChange={(e) => set(i, "labelUr", e.target.value)} />
          <input className="input font-mono text-xs" placeholder="/page or https://…" value={l.href} onChange={(e) => set(i, "href", e.target.value)} />
          <div className="flex gap-1">
            <IconBtn title="Move up" disabled={i === 0} onClick={() => onChange(move(links, i, -1))}>↑</IconBtn>
            <IconBtn title="Move down" disabled={i === links.length - 1} onClick={() => onChange(move(links, i, 1))}>↓</IconBtn>
            <IconBtn title={l.visible ? "Hide" : "Show"} onClick={() => set(i, "visible", !l.visible)}>{l.visible ? "👁" : "🚫"}</IconBtn>
            <IconBtn title="Remove" danger onClick={() => onChange(links.filter((_, j) => j !== i))}>✕</IconBtn>
          </div>
        </div>
      ))}
      <button
        type="button"
        disabled={links.length >= max}
        onClick={() => onChange([...links, { label: "", labelUr: "", href: "", visible: true }])}
        className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:bg-white/10 disabled:opacity-40"
      >
        + Add link {links.length >= max ? `(max ${max})` : ""}
      </button>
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

/** Save / reset buttons + status message shared by both forms. */
function useSaver(part, initial) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function send(body) {
    setSaving(true);
    setMsg("");
    try {
      const saved = await api("/api/admin/header-footer", "PUT", body);
      setValue(saved[part]);
      setMsg("Saved ✓");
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
  const reset = () => confirm(`Restore the original ${part}? Your changes to it will be lost.`) && send({ reset: part });

  const actions = (
    <div className="flex flex-wrap items-center gap-4">
      <button disabled={saving} className="btn-gold rounded-xl px-6 py-3 text-sm disabled:opacity-60">{saving ? "Saving…" : `Save ${part}`}</button>
      <button type="button" disabled={saving} onClick={reset} className="text-sm text-white/50 hover:text-white">Restore default</button>
      {msg ? <span className={`text-sm ${msg.startsWith("Saved") ? "text-emerald-300" : "text-red-300"}`}>{msg}</span> : null}
    </div>
  );
  return { value, setValue, save, actions };
}

export function HeaderFooterManager({ header, footer }) {
  const h = useSaver("header", header);
  const f = useSaver("footer", footer);
  const setH = (k) => (v) => h.setValue({ ...h.value, [k]: v?.target ? v.target.value : v });
  const setF = (k) => (v) => f.setValue({ ...f.value, [k]: v?.target ? v.target.value : v });
  const setCol = (i, patch) => setF("columns")(f.value.columns.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-white">Header &amp; footer</h1>
          <p className="text-sm text-white/50">The menu at the top of every page and the footer at the bottom. Blank Urdu fields show the English text.</p>
        </div>
        <a href="/" target="_blank" className="btn-ghost rounded-xl px-5 py-2.5 text-sm text-white">View website ↗</a>
      </div>

      {/* ---------- header ---------- */}
      <form onSubmit={h.save} className="glass space-y-6 rounded-2xl p-6">
        <h2 className="font-display text-2xl text-white">Header</h2>

        <Field label="Logo image" hint="Blank = the Dastak logo. A path in /public (e.g. /logo/my-logo.webp) or an https:// image link.">
          <input className="input font-mono text-xs" placeholder="/logo/dastak-nav.webp" value={h.value.logo} onChange={setH("logo")} />
        </Field>

        <Field label="Menu links" hint={HREF_HINT}>
          <LinkList links={h.value.links} max={MAX_HEADER_LINKS} onChange={setH("links")} />
        </Field>

        <div className="space-y-3 rounded-xl bg-white/[0.03] p-4">
          <Check checked={h.value.ctaVisible} onChange={setH("ctaVisible")}>Show the gold button</Check>
          {h.value.ctaVisible ? (
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="Button text"><input className="input" value={h.value.ctaLabel} onChange={setH("ctaLabel")} /></Field>
              <Field label="Button text in Urdu"><input dir="rtl" className={urdu} value={h.value.ctaLabelUr} onChange={setH("ctaLabelUr")} /></Field>
              <Field label="Button link"><input className="input font-mono text-xs" value={h.value.ctaHref} onChange={setH("ctaHref")} /></Field>
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-6">
          <Check checked={h.value.showLangToggle} onChange={setH("showLangToggle")}>Show EN / اردو switch</Check>
          <Check checked={h.value.showLogin} onChange={setH("showLogin")}>Show log in / account button</Check>
        </div>

        {h.actions}
      </form>

      {/* ---------- footer ---------- */}
      <form onSubmit={f.save} className="glass space-y-6 rounded-2xl p-6">
        <h2 className="font-display text-2xl text-white">Footer</h2>

        <Field label="Logo image" hint="Blank = the full Dastak logo with its tagline.">
          <input className="input font-mono text-xs" placeholder="/logo/dastak-full.webp" value={f.value.logo} onChange={setF("logo")} />
        </Field>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="About text"><textarea className="input" rows={3} value={f.value.about} onChange={setF("about")} /></Field>
          <Field label="About text in Urdu"><textarea dir="rtl" className={urdu} rows={3} value={f.value.aboutUr} onChange={setF("aboutUr")} /></Field>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="label !mb-0">Link columns</label>
            <button
              type="button"
              disabled={f.value.columns.length >= MAX_FOOTER_COLUMNS}
              onClick={() => setF("columns")([...f.value.columns, { title: "New column", titleUr: "", links: [] }])}
              className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:bg-white/10 disabled:opacity-40"
            >
              + Add column
            </button>
          </div>
          <p className="text-xs text-white/40">{HREF_HINT}</p>
          {f.value.columns.map((c, i) => (
            <div key={i} className="space-y-3 rounded-xl border border-white/10 p-4">
              <div className="grid items-end gap-2 md:grid-cols-[1fr_1fr_auto]">
                <Field label={`Column ${i + 1} title`}><input className="input" value={c.title} onChange={(e) => setCol(i, { title: e.target.value })} /></Field>
                <Field label="Title in Urdu"><input dir="rtl" className={urdu} value={c.titleUr} onChange={(e) => setCol(i, { titleUr: e.target.value })} /></Field>
                <div className="flex gap-1 pb-1">
                  <IconBtn title="Move left" disabled={i === 0} onClick={() => setF("columns")(move(f.value.columns, i, -1))}>←</IconBtn>
                  <IconBtn title="Move right" disabled={i === f.value.columns.length - 1} onClick={() => setF("columns")(move(f.value.columns, i, 1))}>→</IconBtn>
                  <IconBtn title="Remove column" danger onClick={() => confirm(`Remove the “${c.title}” column?`) && setF("columns")(f.value.columns.filter((_, j) => j !== i))}>✕</IconBtn>
                </div>
              </div>
              <LinkList links={c.links} max={MAX_COLUMN_LINKS} onChange={(links) => setCol(i, { links })} />
            </div>
          ))}
        </div>

        <Check checked={f.value.showSocial} onChange={setF("showSocial")}>Show social media icons (links are set on the Contact page)</Check>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Copyright line" hint="{year} becomes the current year.">
            <input className="input" value={f.value.copyright} onChange={setF("copyright")} />
          </Field>
          <Field label="Copyright line in Urdu"><input dir="rtl" className={urdu} value={f.value.copyrightUr} onChange={setF("copyrightUr")} /></Field>
        </div>

        {f.actions}
      </form>
    </div>
  );
}
