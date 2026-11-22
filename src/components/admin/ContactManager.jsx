"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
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

export function ContactManager({ contact, messages, settingsWhatsapp }) {
  const router = useRouter();
  const [c, setC] = useState(contact);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("new");
  const set = (k) => (e) => setC({ ...c, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const saved = await api("/api/admin/contact", "PUT", c);
      setC(saved);
      setMsg("Saved ✓");
      router.refresh();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setSaving(false);
    }
  }

  const list = messages.filter((m) => filter === "all" || m.status === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-white">Contact page</h1>
          <p className="text-sm text-white/50">Everything shown on the website&apos;s Contact page, plus messages sent through its form.</p>
        </div>
        <a href="/contact" target="_blank" className="btn-ghost rounded-xl px-5 py-2.5 text-sm text-white">🌐 View page</a>
      </div>

      <form onSubmit={save} className="glass space-y-6 rounded-2xl p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Heading"><input className="input" value={c.heading} onChange={set("heading")} /></Field>
          <Field label="Heading in Urdu"><input dir="rtl" className={urdu} value={c.headingUr} onChange={set("headingUr")} /></Field>
          <Field label="Intro text"><textarea className="input" rows={3} value={c.intro} onChange={set("intro")} /></Field>
          <Field label="Intro in Urdu"><textarea dir="rtl" className={urdu} rows={3} value={c.introUr} onChange={set("introUr")} /></Field>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Email"><input className="input" type="email" value={c.email} onChange={set("email")} /></Field>
          <Field label="Phone (shown as text)"><input className="input" placeholder="+92 300 1234567" value={c.phone} onChange={set("phone")} /></Field>
          <Field label="WhatsApp (with country code)" hint={`Blank = use Settings number (${settingsWhatsapp || "not set"})`}>
            <input className="input" placeholder="923001234567" value={c.whatsapp} onChange={set("whatsapp")} />
          </Field>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Address"><textarea className="input" rows={2} value={c.address} onChange={set("address")} /></Field>
          <Field label="Address in Urdu"><textarea dir="rtl" className={urdu} rows={2} value={c.addressUr} onChange={set("addressUr")} /></Field>
          <Field label="Working hours"><input className="input" value={c.hours} onChange={set("hours")} /></Field>
          <Field label="Working hours in Urdu"><input dir="rtl" className={urdu} value={c.hoursUr} onChange={set("hoursUr")} /></Field>
        </div>

        <Field label="Google Map" hint="Google Maps → Share → Embed a map → copy HTML, and paste it here (or just the embed link). Blank = no map.">
          <textarea className="input font-mono text-xs" rows={2} placeholder='<iframe src="https://www.google.com/maps/embed?pb=…"></iframe>' value={c.mapEmbedUrl} onChange={set("mapEmbedUrl")} />
        </Field>

        <div className="grid gap-4 md:grid-cols-4">
          {["facebook", "instagram", "tiktok", "youtube"].map((k) => (
            <Field key={k} label={k[0].toUpperCase() + k.slice(1)}>
              <input className="input" placeholder="https://…" value={c[k]} onChange={set(k)} />
            </Field>
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm text-white/80">
          <input type="checkbox" className="accent-[#e7c36a]" checked={c.formEnabled} onChange={set("formEnabled")} /> Show the contact form
        </label>

        <div className="flex items-center gap-4">
          <button disabled={saving} className="btn-gold rounded-xl px-6 py-3 text-sm disabled:opacity-60">{saving ? "Saving…" : "Save contact page"}</button>
          {msg ? <span className={`text-sm ${msg.startsWith("Saved") ? "text-emerald-300" : "text-red-300"}`}>{msg}</span> : null}
        </div>
      </form>

      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-2xl text-white">Messages</h2>
          <div className="flex gap-1 rounded-xl bg-white/5 p-1">
            {["new", "read", "all"].map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`rounded-lg px-3 py-1.5 text-sm capitalize ${filter === f ? "bg-gold text-ink" : "text-white/70"}`}>
                {f} ({f === "all" ? messages.length : messages.filter((m) => m.status === f).length})
              </button>
            ))}
          </div>
        </div>
        {list.length === 0 ? <div className="glass rounded-2xl p-10 text-center text-sm text-white/50">No messages here.</div> : null}
        {list.map((m) => (
          <MessageCard key={m.id} m={m} />
        ))}
      </div>
    </div>
  );
}

function MessageCard({ m }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const phoneDigits = m.phone.replace(/\D/g, "");

  async function run(method, body) {
    setBusy(true);
    try {
      await api(`/api/admin/messages/${m.id}`, method, body);
      router.refresh();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`glass rounded-2xl p-5 ${m.status === "new" ? "ring-1 ring-gold/40" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-semibold text-white">
            {m.name} {m.status === "new" ? <span className="ms-2 rounded-full bg-gold/20 px-2 py-0.5 text-[10px] uppercase tracking-wider text-gold">New</span> : null}
          </div>
          <div className="mt-0.5 flex flex-wrap gap-x-4 text-xs text-white/50">
            {m.email ? <a href={`mailto:${m.email}`} className="hover:text-gold">✉ {m.email}</a> : null}
            {m.phone ? <span>☎ {m.phone}</span> : null}
            <span>{new Date(m.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {phoneDigits ? (
            <a href={`https://wa.me/${phoneDigits.replace(/^0/, "92")}`} target="_blank" rel="noreferrer" className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs text-emerald-300">WhatsApp</a>
          ) : null}
          <button disabled={busy} onClick={() => run("PUT", { status: m.status === "new" ? "read" : "new" })} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10">
            Mark {m.status === "new" ? "read" : "unread"}
          </button>
          <button disabled={busy} onClick={() => confirm("Delete this message?") && run("DELETE")} className="rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-300">Delete</button>
        </div>
      </div>
      {m.subject ? <div className="mt-3 text-sm font-medium text-white/85">{m.subject}</div> : null}
      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-white/65">{m.message}</p>
    </div>
  );
}
