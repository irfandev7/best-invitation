"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PAYMENT_METHODS, money } from "@/lib/print";
import { PERIODS, SUB_STATES, addPeriod, daysUntil, subscriptionState } from "@/lib/plans";
import { whatsappShareUrl } from "@/lib/utils";
import { api, Modal } from "./Modal";

const TONE = {
  amber: "bg-amber-500/15 text-amber-300",
  sky: "bg-sky-500/15 text-sky-300",
  emerald: "bg-emerald-500/15 text-emerald-300",
  slate: "bg-white/10 text-white/60",
  red: "bg-red-500/15 text-red-300",
};
// Dates are shown in Pakistan time so the server and the browser agree.
const TZ = "Asia/Karachi";
const day = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: TZ }) : "-");
const ymd = (iso) => (iso ? new Date(iso).toLocaleDateString("en-CA", { timeZone: TZ }) : "");

export function PlansManager({ plans, subscriptions, customers, currency }) {
  const [tab, setTab] = useState(subscriptions.some((s) => s.status === "pending") ? "subs" : "plans");
  const [editing, setEditing] = useState(null);
  const [giving, setGiving] = useState(false);
  const pending = subscriptions.filter((s) => s.status === "pending").length;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-white">Plans</h1>
          <p className="text-sm text-white/50">Weekly, monthly and yearly plans. Customers ask for one from their account after paying; switch it on here and they see the start and expiry dates.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setGiving(true)} className="btn-ghost rounded-full px-4 py-2 text-sm text-white">Give a plan to a customer</button>
          <button onClick={() => setEditing({})} className="btn-gold rounded-full px-4 py-2 text-sm">+ New plan</button>
        </div>
      </div>

      <div className="flex w-fit gap-1 rounded-xl bg-white/5 p-1">
        {[
          ["subs", `Subscriptions (${subscriptions.length})`],
          ["plans", `Plans (${plans.length})`],
        ].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm ${tab === k ? "bg-gold text-ink" : "text-white/70"}`}>
            {label}
            {k === "subs" && pending ? <span className="rounded-full bg-amber-400 px-1.5 text-[11px] font-bold text-black">{pending} new</span> : null}
          </button>
        ))}
      </div>

      {tab === "plans" ? <PlanList plans={plans} currency={currency} onEdit={setEditing} /> : <Subscriptions subscriptions={subscriptions} currency={currency} />}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "Edit plan" : "New plan"}>
        {editing ? <PlanForm plan={editing} onDone={() => setEditing(null)} /> : null}
      </Modal>
      <Modal open={giving} onClose={() => setGiving(false)} title="Give a plan to a customer">
        {giving ? <GiveForm plans={plans} customers={customers} currency={currency} onDone={() => setGiving(false)} /> : null}
      </Modal>
    </div>
  );
}

// ---------- plans ----------

function PlanList({ plans, currency, onEdit }) {
  if (!plans.length) return <div className="glass rounded-2xl p-10 text-center text-sm text-white/50">No plans yet. Add a weekly, monthly or yearly plan.</div>;
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {plans.map((p) => (
        <div key={p.id} className={`glass relative flex flex-col rounded-2xl p-5 ${p.active ? "" : "opacity-70"}`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs uppercase tracking-widest text-white/50">{PERIODS[p.period]?.en}</div>
              <div className="mt-1 text-lg font-semibold text-white">{p.name}</div>
            </div>
            <div className="flex flex-wrap justify-end gap-1">
              {p.highlight ? <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[11px] text-gold">Most popular</span> : null}
              <span className={`rounded-full px-2 py-0.5 text-[11px] ${p.active ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-white/60"}`}>{p.active ? "On sale" : "Hidden"}</span>
            </div>
          </div>
          <div className="mt-2 text-2xl font-semibold text-white">
            {money(p.price, currency)} <span className="text-sm font-normal text-white/50">/ {PERIODS[p.period]?.perEn}</span>
          </div>
          {p.description ? <p className="mt-1 text-sm text-white/60">{p.description}</p> : null}
          <ul className="mt-3 flex-1 space-y-1 text-sm text-white/70">
            {(p.perks ?? []).map((k) => (
              <li key={k}>✓ {k}</li>
            ))}
          </ul>
          <button onClick={() => onEdit(p)} className="btn-ghost mt-4 rounded-full px-4 py-2 text-sm text-white">Edit</button>
        </div>
      ))}
    </div>
  );
}

function PlanForm({ plan, onDone }) {
  const router = useRouter();
  const [p, setP] = useState({ period: "month", active: true, price: 0, perks: [], perksUr: [], ...plan });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k) => (e) => setP({ ...p, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const setLines = (k) => (e) => setP({ ...p, [k]: e.target.value.split("\n") });

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await api(plan.id ? `/api/admin/plans/${plan.id}` : "/api/admin/plans", plan.id ? "PUT" : "POST", p);
      router.refresh();
      onDone();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!confirm(`Delete the plan “${plan.name}”? Customers who already bought it keep their dates.`)) return;
    setBusy(true);
    try {
      await api(`/api/admin/plans/${plan.id}`, "DELETE");
      router.refresh();
      onDone();
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="plan-name">Name</label>
          <input id="plan-name" className="input" required value={p.name ?? ""} onChange={set("name")} placeholder="Monthly" />
        </div>
        <div>
          <label className="label" htmlFor="plan-name-ur">Name in Urdu</label>
          <input id="plan-name-ur" dir="rtl" className="input" value={p.nameUr ?? ""} onChange={set("nameUr")} />
        </div>
        <div>
          <label className="label" htmlFor="plan-period">Lasts for</label>
          <select id="plan-period" className="input" value={p.period} onChange={set("period")}>
            {Object.entries(PERIODS).map(([k, v]) => (
              <option key={k} value={k}>
                One {v.perEn} ({v.en.toLowerCase()})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="plan-price">Price</label>
          <input id="plan-price" type="number" min="0" className="input" value={p.price} onChange={set("price")} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="plan-desc">Short description</label>
          <input id="plan-desc" className="input" value={p.description ?? ""} onChange={set("description")} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="plan-desc-ur">Short description in Urdu</label>
          <input id="plan-desc-ur" dir="rtl" className="input" value={p.descriptionUr ?? ""} onChange={set("descriptionUr")} />
        </div>
        <div>
          <label className="label" htmlFor="plan-perks">What's included (one per line)</label>
          <textarea id="plan-perks" className="input min-h-28" value={(p.perks ?? []).join("\n")} onChange={setLines("perks")} />
        </div>
        <div>
          <label className="label" htmlFor="plan-perks-ur">In Urdu (one per line)</label>
          <textarea id="plan-perks-ur" dir="rtl" className="input min-h-28" value={(p.perksUr ?? []).join("\n")} onChange={setLines("perksUr")} />
        </div>
      </div>
      <div className="flex flex-wrap gap-5 text-sm text-white/80">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={p.active} onChange={set("active")} /> On sale (customers can choose it)
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={!!p.highlight} onChange={set("highlight")} /> Mark as “Most popular”
        </label>
      </div>
      {err ? <p className="rounded-xl bg-red-500/15 px-4 py-2 text-sm text-red-200">{err}</p> : null}
      <div className="flex items-center justify-between gap-3">
        {plan.id ? (
          <button type="button" disabled={busy} onClick={remove} className="text-sm text-red-300 hover:underline">
            Delete plan
          </button>
        ) : (
          <span />
        )}
        <button disabled={busy} className="btn-gold rounded-full px-6 py-2.5 text-sm disabled:opacity-60">{busy ? "Saving…" : "Save plan"}</button>
      </div>
    </form>
  );
}

// ---------- subscriptions ----------

function Subscriptions({ subscriptions, currency }) {
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const withState = useMemo(() => subscriptions.map((s) => ({ ...s, state: subscriptionState(s) })), [subscriptions]);
  // When this customer's other paid plans run out ("" when nothing is running): a renewal starts then.
  const paidUntil = (s) =>
    withState
      .filter((x) => x.id !== s.id && x.customerId === s.customerId && (x.state === "active" || x.state === "scheduled"))
      .reduce((m, x) => (x.expiresAt > m ? x.expiresAt : m), "");
  const counts = withState.reduce((n, s) => ({ ...n, [s.state]: (n[s.state] ?? 0) + 1 }), {});
  const shown = withState.filter(
    (s) => (filter === "all" || s.state === filter) && (!q || `${s.customer.name} ${s.customer.email} ${s.planName} ${s.paymentRef}`.toLowerCase().includes(q.toLowerCase())),
  );
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {["all", "pending", "active", "scheduled", "expired", "rejected", "cancelled"]
          .filter((k) => k === "all" || counts[k])
          .map((k) => (
            <button key={k} onClick={() => setFilter(k)} className={`rounded-full px-3 py-1.5 text-xs ${filter === k ? "bg-gold text-ink" : "bg-white/5 text-white/70"}`}>
              {k === "all" ? "All" : SUB_STATES[k].en} ({k === "all" ? withState.length : counts[k]})
            </button>
          ))}
        <input className="input ms-auto max-w-xs py-2 text-sm" placeholder="Search customer, plan, transaction…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {shown.length === 0 ? <div className="glass rounded-2xl p-10 text-center text-sm text-white/50">No subscriptions here yet.</div> : null}
      {shown.map((s) => (
        <SubCard key={`${s.id}-${s.status}-${s.startsAt}-${s.expiresAt}`} s={s} paidUntil={paidUntil(s)} currency={currency} />
      ))}
    </div>
  );
}

function SubCard({ s, paidUntil, currency }) {
  const router = useRouter();
  const suggestedStart = ymd(s.startsAt) || ymd(paidUntil || new Date().toISOString());
  // Dates are sent only when the admin changed them; otherwise the server works them out.
  const [touched, setTouched] = useState(false);
  const [start, setStart] = useState(suggestedStart);
  const [end, setEnd] = useState(ymd(s.expiresAt) || ymd(addPeriod(`${suggestedStart}T00:00:00Z`, s.period)));
  const dates = touched ? { startsAt: start, expiresAt: end } : {};
  const [note, setNote] = useState(s.adminNote ?? "");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const st = SUB_STATES[s.state];
  const left = s.state === "active" ? daysUntil(s.expiresAt) : null;

  async function act(action, extra = {}) {
    if (action === "cancel" && !confirm("Cancel this plan? The customer will see it as cancelled.")) return;
    if (action === "delete" && !confirm("Delete this record completely?")) return;
    setBusy(action);
    setErr("");
    try {
      if (action === "delete") await api(`/api/admin/subscriptions/${s.id}`, "DELETE");
      else await api(`/api/admin/subscriptions/${s.id}`, "PATCH", { action, adminNote: note, ...extra });
      router.refresh();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-semibold text-white">{s.customer.name}</div>
          <div className="text-xs text-white/50">
            {s.customer.email}
            {s.customer.phone ? ` • ${s.customer.phone}` : ""} • asked {day(s.createdAt)}
          </div>
          <div className="mt-2 text-sm text-white/85">
            <span className="font-semibold">{s.planName}</span> · {PERIODS[s.period]?.en} · {money(s.price, currency)}
          </div>
          {s.paymentRef ? (
            <div className="mt-1 text-xs text-white/60">
              Paid by {PAYMENT_METHODS[s.paymentMethod] ?? s.paymentMethod} · transaction <span className="font-mono text-white/85">{s.paymentRef}</span>
            </div>
          ) : null}
        </div>
        <div className="text-end">
          <span className={`rounded-full px-3 py-1 text-xs ${TONE[st.tone]}`}>{st.en}</span>
          {s.startsAt ? (
            <div className="mt-2 text-xs text-white/60">
              {day(s.startsAt)} → {day(s.expiresAt)}
              {left !== null ? <div className={left <= 7 ? "text-amber-300" : "text-emerald-300"}>{left} day{left === 1 ? "" : "s"} left</div> : null}
            </div>
          ) : null}
        </div>
      </div>

      {s.status !== "rejected" && s.status !== "cancelled" ? (
        <div className="mt-4 grid gap-3 rounded-xl bg-white/[0.03] p-4 sm:grid-cols-[auto_auto_1fr]">
          <div>
            <label className="label" htmlFor={`st-${s.id}`}>Starts</label>
            <input
              id={`st-${s.id}`}
              type="date"
              className="input py-2"
              value={start}
              onChange={(e) => {
                setTouched(true);
                setStart(e.target.value);
                if (e.target.value) setEnd(ymd(addPeriod(`${e.target.value}T00:00:00Z`, s.period)));
              }}
            />
          </div>
          <div>
            <label className="label" htmlFor={`en-${s.id}`}>Expires</label>
            <input id={`en-${s.id}`} type="date" className="input py-2" value={end} onChange={(e) => { setTouched(true); setEnd(e.target.value); }} />
          </div>
          <div>
            <label className="label" htmlFor={`nt-${s.id}`}>Note for the customer (optional)</label>
            <input id={`nt-${s.id}`} className="input py-2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Payment received, thank you!" />
          </div>
        </div>
      ) : null}

      {s.status === "pending" && paidUntil ? <p className="mt-2 text-xs text-white/55">This is a renewal: it starts when their current plan ends ({day(paidUntil)}), unless you change the date.</p> : null}
      {err ? <p className="mt-3 rounded-xl bg-red-500/15 px-4 py-2 text-sm text-red-200">{err}</p> : null}
      <div className="mt-4 flex flex-wrap gap-2">
        {s.status === "pending" ? (
          <>
            <button disabled={!!busy} onClick={() => act("activate", dates)} className="btn-gold rounded-full px-5 py-2 text-sm disabled:opacity-60">
              {busy === "activate" ? "Switching on…" : "Payment received, switch on"}
            </button>
            <button disabled={!!busy} onClick={() => act("reject")} className="rounded-full bg-red-500/15 px-4 py-2 text-sm text-red-300 disabled:opacity-60">
              Not paid, reject
            </button>
          </>
        ) : null}
        {s.status === "active" ? (
          <>
            <button disabled={!!busy} onClick={() => act("dates", dates)} className="btn-ghost rounded-full px-4 py-2 text-sm text-white disabled:opacity-60">
              {busy === "dates" ? "Saving…" : "Save dates & note"}
            </button>
            <button disabled={!!busy} onClick={() => act("cancel")} className="rounded-full px-4 py-2 text-sm text-red-300 hover:bg-red-500/10 disabled:opacity-60">
              Cancel plan
            </button>
          </>
        ) : null}
        {s.customer.phone ? (
          <a
            href={whatsappShareUrl(`Assalam o Alaikum ${s.customer.name}! About your ${s.planName} plan on Dastak Dai:`, s.customer.phone.replace(/\D/g, "").replace(/^0/, "92"))}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-snow"
          >
            WhatsApp
          </a>
        ) : null}
        {s.status !== "active" && s.status !== "pending" ? (
          <button disabled={!!busy} onClick={() => act("delete")} className="ms-auto text-xs text-white/40 hover:text-red-300">
            Delete record
          </button>
        ) : null}
      </div>
    </div>
  );
}

function GiveForm({ plans, customers, currency, onDone }) {
  const router = useRouter();
  const [customerId, setCustomer] = useState("");
  const [planId, setPlan] = useState(plans[0]?.id ?? "");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const plan = plans.find((p) => p.id === planId);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await api("/api/admin/subscriptions", "POST", { customerId, planId, startsAt: start, expiresAt: end, adminNote: note });
      router.refresh();
      onDone();
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  }

  if (!plans.length) return <p className="text-sm text-white/60">Add a plan first.</p>;
  return (
    <form onSubmit={save} className="space-y-4">
      <div>
        <label className="label" htmlFor="give-customer">Customer</label>
        <select id="give-customer" required className="input" value={customerId} onChange={(e) => setCustomer(e.target.value)}>
          <option value="">Choose…</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} - {c.email}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="give-plan">Plan</label>
        <select id="give-plan" className="input" value={planId} onChange={(e) => setPlan(e.target.value)}>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} - {PERIODS[p.period]?.en} - {money(p.price, currency)}
              {p.active ? "" : " (hidden)"}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="give-start">Starts</label>
          <input
            id="give-start"
            type="date"
            className="input"
            value={start}
            onChange={(e) => {
              setStart(e.target.value);
              if (e.target.value && plan) setEnd(ymd(addPeriod(`${e.target.value}T00:00:00Z`, plan.period)));
            }}
          />
        </div>
        <div>
          <label className="label" htmlFor="give-end">Expires</label>
          <input id="give-end" type="date" className="input" value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>
      </div>
      <p className="text-xs text-white/45">Leave the dates empty to start today (or when their current plan ends) for one {plan ? PERIODS[plan.period]?.perEn : "period"}.</p>
      <div>
        <label className="label" htmlFor="give-note">Note for the customer (optional)</label>
        <input id="give-note" className="input" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      {err ? <p className="rounded-xl bg-red-500/15 px-4 py-2 text-sm text-red-200">{err}</p> : null}
      <button disabled={busy} className="btn-gold w-full rounded-full py-3 text-sm disabled:opacity-60">{busy ? "Saving…" : "Give plan"}</button>
    </form>
  );
}
