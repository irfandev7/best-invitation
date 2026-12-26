"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { ProductArt } from "@/components/print/ProductArt";
import { artOf, MOTIFS, PALETTES, shapesFor } from "@/lib/printArt";
import { MEDIA_TYPES } from "@/lib/printMedia";
import { MAX_TIERS, money, ORDER_STATUSES, ORDER_TRACK, PAYMENT_METHODS, shortDate } from "@/lib/print";
import { isBuiltInCategory, unitPlural } from "@/lib/printCategories";
import { api, Modal } from "./Modal";

const TONES = {
  amber: "bg-amber-300/15 text-amber-300",
  sky: "bg-sky-300/15 text-sky-300",
  emerald: "bg-emerald-300/15 text-emerald-300",
  violet: "bg-violet-200/15 text-violet-200",
  red: "bg-red-300/15 text-red-300",
};

export function StatusBadge({ status }) {
  const s = ORDER_STATUSES[status] ?? ORDER_STATUSES.awaiting_payment;
  return <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${TONES[s.tone]}`}>{s.en}</span>;
}

const urdu = "input font-[family-name:var(--font-urdu)]";

function Field({ label, hint, children, className = "" }) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      {children}
      {hint ? <p className="mt-1 text-xs text-white/40">{hint}</p> : null}
    </div>
  );
}

/** All print categories (hidden ones too), for labels and pickers anywhere in the manager. */
const CatsCtx = createContext([]);
const useCats = () => useContext(CatsCtx);
/** Customers a design can be made privately for: { id, name, email }. */
const CustomersCtx = createContext([]);
const catName = (cats, id) => cats.find((c) => c.id === id)?.name ?? id;

function CategoryOptions() {
  const cats = useCats();
  return cats.map((c) => (
    <option key={c.id} value={c.id}>
      {c.icon} {c.name}
      {c.visible ? "" : " (hidden)"}
    </option>
  ));
}

export function PrintManager({ orders, products, settings, currency, templateNames, categories, customers = [] }) {
  const [tab, setTab] = useState("orders");
  const toCheck = orders.filter((o) => o.status === "payment_review").length;
  const active = orders.filter((o) => ["confirmed", "printing", "shipped"].includes(o.status)).length;

  return (
    <CatsCtx.Provider value={categories}>
    <CustomersCtx.Provider value={customers}>
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-white">Print orders</h1>
          <p className="text-sm text-white/50">Bulk printing, cards, boxes, banners, visiting cards and more: orders, products, categories and payment details.</p>
        </div>
        <a href="/print" target="_blank" className="btn-ghost rounded-xl px-5 py-2.5 text-sm text-white">View page ↗</a>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <Stat label="Payments to check" value={toCheck} highlight={toCheck > 0} />
        <Stat label="Awaiting payment" value={orders.filter((o) => o.status === "awaiting_payment").length} />
        <Stat label="In progress" value={active} />
        <Stat label="Paid revenue" value={money(orders.filter((o) => o.paid && o.status !== "cancelled").reduce((s, o) => s + o.total, 0), currency)} />
      </div>

      <div className="flex gap-1 rounded-xl bg-white/5 p-1">
        {[
          ["orders", `Orders (${orders.length})`],
          ["products", `Products (${products.length})`],
          ["categories", `Categories (${categories.length})`],
          ["settings", "Page & payment"],
        ].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={`flex-1 rounded-lg px-4 py-2 text-sm transition ${tab === k ? "bg-gold font-semibold text-ink" : "text-white/70 hover:text-white"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "orders" ? <Orders orders={orders} currency={currency} templateNames={templateNames} /> : null}
      {tab === "products" ? <Products products={products} currency={currency} /> : null}
      {tab === "categories" ? <Categories categories={categories} products={products} /> : null}
      {tab === "settings" ? <Settings settings={settings} /> : null}
    </div>
    </CustomersCtx.Provider>
    </CatsCtx.Provider>
  );
}

function Stat({ label, value, highlight }) {
  return (
    <div className={`glass rounded-2xl p-4 ${highlight ? "ring-1 ring-gold/50" : ""}`}>
      <div className="text-xs text-white/50">{label}</div>
      <div className={`mt-1 text-2xl font-semibold ${highlight ? "text-gold" : "text-white"}`}>{value}</div>
    </div>
  );
}

// ---------- orders ----------

function Orders({ orders, currency, templateNames }) {
  const [filter, setFilter] = useState("open");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState(null);
  const list = orders.filter(
    (o) =>
      (filter === "all" || (filter === "open" ? !["delivered", "cancelled"].includes(o.status) : o.status === filter)) &&
      (!q || `${o.orderNo} ${o.name} ${o.phone} ${o.city} ${o.productName}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 md:flex-row">
        <input className="input md:max-w-xs" placeholder="Search order no, name, phone, city…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input md:max-w-[240px]" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="open">Open orders</option>
          <option value="all">All orders</option>
          {Object.entries(ORDER_STATUSES).map(([k, s]) => (
            <option key={k} value={k}>{s.en}</option>
          ))}
        </select>
      </div>

      {list.length === 0 ? <div className="glass rounded-2xl p-10 text-center text-sm text-white/50">No orders here.</div> : null}

      <div className="space-y-3">
        {list.map((o) => (
          <button key={o.id} onClick={() => setOpenId(o.id)} className={`glass flex w-full flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl p-4 text-start transition hover:ring-1 hover:ring-gold/40 ${o.status === "payment_review" ? "ring-1 ring-sky-300/50" : ""}`}>
            <div className="min-w-[110px]">
              <div className="font-mono text-sm font-semibold text-gold">{o.orderNo}</div>
              <div className="text-xs text-white/45">{shortDate(o.createdAt)}</div>
            </div>
            <div className="min-w-[160px] flex-1">
              <div className="text-sm font-medium text-white">{o.productName}</div>
              <div className="text-xs text-white/55">{o.quantity.toLocaleString("en-US")} pcs · {o.designSource === "product" ? "Catalogue design (as shown)" : o.designSource === "template" ? `Invitation design: ${templateNames[o.templateId] ?? o.templateId}` : `Own design (${o.designFileCount} file${o.designFileCount === 1 ? "" : "s"}${o.designLink ? " + link" : ""})`}</div>
            </div>
            <div className="min-w-[140px]">
              <div className="text-sm text-white">{o.name}</div>
              <div className="text-xs text-white/55">{o.city} · {o.phone}</div>
            </div>
            <div className="text-sm font-semibold text-white">{money(o.total, currency)}</div>
            <div className="flex flex-col items-end gap-1">
              <StatusBadge status={o.status} />
              {o.dueDate && !["delivered", "cancelled"].includes(o.status) ? <span className="text-[11px] text-white/50">Due {shortDate(o.dueDate)}</span> : null}
            </div>
          </button>
        ))}
      </div>

      {openId ? <OrderModal id={openId} summary={orders.find((o) => o.id === openId)} currency={currency} templateNames={templateNames} onClose={() => setOpenId(null)} /> : null}
    </div>
  );
}

function OrderModal({ id, summary, currency, templateNames, onClose }) {
  const cats = useCats();
  const router = useRouter();
  const [full, setFull] = useState(null);
  const [o, setO] = useState(summary);
  const [note, setNote] = useState(summary.adminNote);
  const [tracking, setTracking] = useState(summary.tracking);
  const [dueDate, setDueDate] = useState(summary.dueDate);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  // Pictures (design files, receipt) are loaded only for the opened order.
  useEffect(() => {
    api(`/api/admin/print/orders/${id}`, "GET").then(setFull).catch((e) => setMsg(e.message));
  }, [id]);

  async function save(patch) {
    setBusy(true);
    setMsg("");
    try {
      const saved = await api(`/api/admin/print/orders/${id}`, "PUT", patch);
      setO(saved);
      setDueDate(saved.dueDate);
      setMsg("Saved ✓");
      router.refresh();
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete order ${o.orderNo}? This cannot be undone.`)) return;
    await api(`/api/admin/print/orders/${id}`, "DELETE");
    router.refresh();
    onClose();
  }

  const phone = o.phone.replace(/\D/g, "").replace(/^0/, "92");
  const waText = `Salam ${o.name}! About your Dastak Dai print order ${o.orderNo} (${o.productName}, ${o.quantity} pcs): `;
  const step = ORDER_TRACK.indexOf(o.status);

  return (
    <Modal open onClose={onClose} title={`Order ${o.orderNo}`} wide>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          {/* progress */}
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={o.status} />
            {o.paid ? <span className="rounded-full bg-emerald-300/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">Paid</span> : <span className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] text-white/60">Not paid</span>}
            <span className="text-xs text-white/45">Placed {shortDate(o.createdAt)} · updated {shortDate(o.updatedAt)}</span>
          </div>

          <Box title="Order">
            <Line k="Product" v={`${o.productName} (${catName(cats, o.productKind)})`} />
            <Line k="Quantity" v={`${o.quantity.toLocaleString("en-US")} pcs × ${money(o.unitPrice, currency)}`} />
            <Line k="Delivery fee" v={money(o.deliveryFee, currency)} />
            <Line k="Total" v={<b>{money(o.total, currency)}</b>} />
            <Line k="Make within" v={`${o.deliveryDays} days of payment`} />
          </Box>

          <Box title="Design">
            {o.designSource === "product" ? (
              <p className="text-sm text-white/80">Print the product&apos;s catalogue design <b className="text-white">as shown</b>, with the text below.</p>
            ) : o.designSource === "template" ? (
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-white/80">Our design: <b className="text-white">{templateNames[o.templateId] ?? o.templateId}</b></span>
                <a href={`/create/${o.templateId}`} target="_blank" className="text-xs text-gold hover:underline">Open design ↗</a>
              </div>
            ) : (
              <div className="space-y-3">
                {o.designLink ? (
                  <a href={o.designLink} target="_blank" rel="noreferrer" className="block break-all text-sm text-gold hover:underline">{o.designLink} ↗</a>
                ) : null}
                {full ? (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {full.designFiles.map((f, i) => (
                      <a key={i} href={f} download={`${o.orderNo}-design-${i + 1}.jpg`} className="group relative block aspect-square overflow-hidden rounded-xl border border-white/10" title="Download">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={f} alt="" className="h-full w-full object-cover" />
                        <span className="absolute inset-x-0 bottom-0 bg-black/60 py-1 text-center text-[10px] text-white opacity-0 transition group-hover:opacity-100">⬇ Download</span>
                      </a>
                    ))}
                  </div>
                ) : o.designFileCount ? <p className="text-xs text-white/45">Loading files…</p> : null}
              </div>
            )}
            {o.cardText ? (
              <div className="mt-3 rounded-xl bg-white/[0.03] p-3">
                <div className="mb-1 text-[11px] uppercase tracking-wider text-white/40">Text to print</div>
                <p dir="auto" className="whitespace-pre-wrap text-sm text-white/80">{o.cardText}</p>
              </div>
            ) : null}
          </Box>

          <Box title="Delivery">
            <Line k="Name" v={o.name} />
            <Line k="Phone" v={<span dir="ltr">{o.phone}</span>} />
            <Line k="City" v={o.city} />
            <Line k="Address" v={o.address} />
            {o.notes ? <Line k="Notes" v={o.notes} /> : null}
          </Box>

          <Box title="Payment">
            <Line k="Method" v={PAYMENT_METHODS[o.paymentMethod] ?? "-"} />
            <Line k="Transaction ID" v={o.paymentRef || "-"} />
            {full?.paymentProof ? (
              <a href={full.paymentProof} target="_blank" rel="noreferrer" className="mt-2 inline-block" title="Open receipt">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={full.paymentProof} alt="Payment receipt" className="max-h-64 rounded-xl border border-white/10" />
              </a>
            ) : o.hasPaymentProof ? <p className="text-xs text-white/45">Loading receipt…</p> : <p className="text-xs text-white/45">No receipt uploaded.</p>}
          </Box>
        </div>

        {/* actions */}
        <div className="space-y-4">
          <div className="space-y-2 rounded-2xl bg-white/[0.03] p-4">
            <div className="text-sm font-semibold text-white">Next step</div>
            {!o.paid && o.status !== "cancelled" ? (
              <button disabled={busy} onClick={() => save({ paid: true, status: "confirmed" })} className="btn-gold w-full rounded-xl px-4 py-2.5 text-sm">✓ Payment received, confirm order</button>
            ) : null}
            {o.status === "confirmed" ? <button disabled={busy} onClick={() => save({ status: "printing" })} className="btn-gold w-full rounded-xl px-4 py-2.5 text-sm">Start production</button> : null}
            {o.status === "printing" ? <button disabled={busy} onClick={() => save({ status: "shipped", tracking })} className="btn-gold w-full rounded-xl px-4 py-2.5 text-sm">Mark dispatched</button> : null}
            {o.status === "shipped" ? <button disabled={busy} onClick={() => save({ status: "delivered" })} className="btn-gold w-full rounded-xl px-4 py-2.5 text-sm">Mark delivered</button> : null}
            {o.status === "payment_review" ? (
              <button disabled={busy} onClick={() => save({ status: "awaiting_payment" })} className="w-full rounded-xl bg-amber-300/10 px-4 py-2 text-xs text-amber-300">Payment not found, ask again</button>
            ) : null}
            <Field label="Status">
              <select className="input" value={o.status} disabled={busy} onChange={(e) => save({ status: e.target.value })}>
                {Object.entries(ORDER_STATUSES).map(([k, s]) => <option key={k} value={k}>{s.en}</option>)}
              </select>
            </Field>
            <label className="flex items-center gap-2 text-sm text-white/80">
              <input type="checkbox" className="accent-[#556b2f]" checked={o.paid} disabled={busy} onChange={(e) => save({ paid: e.target.checked })} /> Paid
            </label>
            {step >= 0 ? (
              <div className="flex gap-1 pt-1">
                {ORDER_TRACK.map((s, i) => <span key={s} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-gold" : "bg-white/10"}`} title={ORDER_STATUSES[s].en} />)}
              </div>
            ) : null}
          </div>

          <div className="space-y-3 rounded-2xl bg-white/[0.03] p-4">
            <Field label="Delivery date (customer sees it)" hint={!o.paid ? "Set automatically when payment is confirmed." : ""}>
              <input type="date" className="input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </Field>
            <Field label="Courier / tracking">
              <input className="input" placeholder="TCS 1234567890" value={tracking} onChange={(e) => setTracking(e.target.value)} />
            </Field>
            <Field label="Message to customer">
              <textarea dir="auto" rows={3} className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Shown in their account" />
            </Field>
            <button disabled={busy} onClick={() => save({ dueDate, tracking, adminNote: note })} className="w-full rounded-xl bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/15">Save details</button>
          </div>

          {msg ? <p className={`text-sm ${msg.startsWith("Saved") ? "text-emerald-300" : "text-red-300"}`}>{msg}</p> : null}

          <div className="flex flex-wrap gap-2">
            {phone ? (
              <a href={`https://wa.me/${phone}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noreferrer" className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs text-emerald-300">WhatsApp customer</a>
            ) : null}
            <button onClick={remove} className="rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-300">Delete order</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function Box({ title, children }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] p-4">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/45">{title}</div>
      {children}
    </div>
  );
}

function Line({ k, v }) {
  return (
    <div className="flex justify-between gap-4 py-1 text-sm">
      <span className="text-white/50">{k}</span>
      <span className="text-end text-white/85">{v}</span>
    </div>
  );
}

// ---------- products ----------

const EMPTY_PRODUCT = { kind: "card", name: "", nameUr: "", description: "", descriptionUr: "", image: "", price: 0, minQty: 100, deliveryDays: 7, tiers: [], active: true, order: 99 };

function Products({ products, currency }) {
  const router = useRouter();
  const cats = useCats();
  const customers = useContext(CustomersCtx);
  const customerName = (id) => customers.find((c) => c.id === id)?.name ?? "a deleted customer";
  const [editing, setEditing] = useState(null);
  const [bulk, setBulk] = useState(false);
  const [kind, setKind] = useState("all");
  const [state, setState] = useState("all");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [limit, setLimit] = useState(24);
  const list = products.filter(
    (p) =>
      (kind === "all" || p.kind === kind) &&
      (state === "all" || (state === "private" ? !!p.customerId : (state === "live") === p.active)) &&
      (!q || p.name.toLowerCase().includes(q.toLowerCase())),
  );

  async function toggle(p) {
    await api(`/api/admin/print/products/${p.id}`, "PUT", { active: !p.active });
    router.refresh();
  }

  /** Shows or hides every product in the current list. */
  async function setAll(active) {
    const ids = list.filter((p) => p.active !== active).map((p) => p.id);
    if (!ids.length) return;
    if (!confirm(`${active ? "Show" : "Hide"} ${ids.length} product${ids.length === 1 ? "" : "s"} ${active ? "on" : "from"} the website?${active ? " Check the prices first." : ""}`)) return;
    setBusy(true);
    try {
      await api("/api/admin/print/products", "PUT", { ids, active });
      router.refresh();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-white/50">Hidden products don&apos;t show on the website. Use Show all / Hide all to change many at once.</p>
        <div className="flex shrink-0 gap-2">
          <button onClick={() => setBulk(true)} className="btn-ghost rounded-xl px-4 py-2.5 text-sm text-white">⬆ Upload many designs</button>
          <button onClick={() => setEditing(EMPTY_PRODUCT)} className="btn-gold rounded-xl px-5 py-2.5 text-sm">+ Add product</button>
        </div>
      </div>
      <div className="glass flex flex-col gap-2 rounded-2xl p-3 lg:flex-row lg:items-center">
        <input className="input lg:max-w-xs" placeholder="Search products…" value={q} onChange={(e) => { setQ(e.target.value); setLimit(24); }} />
        <select className="input lg:max-w-[180px]" value={kind} onChange={(e) => { setKind(e.target.value); setLimit(24); }}>
          <option value="all">All categories</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name} ({products.filter((p) => p.kind === c.id).length})</option>)}
        </select>
        <select className="input lg:max-w-[150px]" value={state} onChange={(e) => { setState(e.target.value); setLimit(24); }}>
          <option value="all">Live & hidden</option>
          <option value="live">Live only</option>
          <option value="hidden">Hidden only</option>
          <option value="private">Private (for a customer)</option>
        </select>
        <span className="text-sm text-white/50 lg:ms-auto">{list.length} shown · {products.filter((p) => p.active).length} live</span>
        <button disabled={busy} onClick={() => setAll(true)} className="rounded-xl bg-emerald-500/15 px-4 py-2 text-sm text-emerald-300 disabled:opacity-50">Show all</button>
        <button disabled={busy} onClick={() => setAll(false)} className="rounded-xl bg-white/5 px-4 py-2 text-sm text-white/75 disabled:opacity-50">Hide all</button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.slice(0, limit).map((p) => (
          <div key={p.id} className={`glass overflow-hidden rounded-2xl ${p.active ? "" : "opacity-60"}`}>
            <div className="aspect-[16/9] bg-ink-2"><ProductArt product={p} /></div>
            <div className="space-y-2 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-white">{p.name}</div>
                  <div className="text-xs text-white/50">{catName(cats, p.kind)} · min {p.minQty} · {p.deliveryDays} days</div>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${p.active ? "bg-emerald-300/15 text-emerald-300" : "bg-white/10 text-white/60"}`}>{p.active ? "Live" : "Hidden"}</span>
              </div>
              {p.customerId ? (
                <div className="truncate rounded-md bg-purple-500/15 px-2 py-1 text-[11px] text-purple-300">🔒 Private · made for {customerName(p.customerId)}</div>
              ) : null}
              <div className="text-sm text-white/80">
                {money(p.price, currency)} / pc
                {p.tiers.length ? <span className="text-xs text-white/50"> · {p.tiers.map((t) => `${t.minQty}+: ${money(t.price, currency)}`).join(" · ")}</span> : null}
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={() => setEditing(p)} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10">Edit</button>
                <button onClick={() => toggle(p)} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10">{p.active ? "Hide" : "Show on site"}</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {list.length > limit ? (
        <div className="text-center">
          <button onClick={() => setLimit((n) => n + 24)} className="btn-ghost rounded-xl px-5 py-2 text-sm text-white">Show more ({list.length - limit} left)</button>
        </div>
      ) : null}
      {editing ? <ProductModal product={editing} onClose={() => setEditing(null)} /> : null}
      {bulk ? <BulkUpload onClose={() => setBulk(false)} /> : null}
    </div>
  );
}

/** A numbered card that groups related fields in the product editor. */
function Section({ n, title, hint, aside, children }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-snow p-5 shadow-[0_1px_2px_rgba(30,36,23,0.05)]">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold/10 text-xs font-bold text-gold">{n}</span>
          <div>
            <h3 className="font-semibold text-white">{title}</h3>
            {hint ? <p className="mt-0.5 text-xs text-white/50">{hint}</p> : null}
          </div>
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** An input with a fixed text before or after it, e.g. "Rs [ 60 ] per card". */
function Affix({ before, after, children }) {
  return (
    <div className="flex items-stretch overflow-hidden rounded-xl border border-white/15 bg-snow transition focus-within:border-gold focus-within:shadow-[0_0_0_3px_rgba(85,107,47,0.14)]">
      {before ? <span className="grid place-items-center whitespace-nowrap border-e border-white/10 bg-ink-2 px-3 text-sm text-white/55">{before}</span> : null}
      {children}
      {after ? <span className="grid place-items-center whitespace-nowrap border-s border-white/10 bg-ink-2 px-3 text-sm text-white/55">{after}</span> : null}
    </div>
  );
}

const affixInput = "w-full min-w-0 bg-transparent px-3 py-2.5 text-white outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none";

function ProductModal({ product, onClose }) {
  const router = useRouter();
  const cats = useCats();
  const customers = useContext(CustomersCtx);
  const [p, setP] = useState(product);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const num = (k) => (e) => setP({ ...p, [k]: e.target.value === "" ? "" : Number(e.target.value) });
  const setTier = (i, k, v) => setP({ ...p, tiers: p.tiers.map((t, j) => (j === i ? { ...t, [k]: v === "" ? "" : Number(v) } : t)) });

  const cat = cats.find((c) => c.id === p.kind);
  const unit = cat?.unit || "piece";
  const units = unitPlural(unit, 2);
  const price = Number(p.price) || 0;

  /** Why a discount level won't work as typed (the server drops levels at or below the minimum). */
  function tierIssue(t, i) {
    const prev = i ? p.tiers[i - 1] : { minQty: p.minQty, price };
    if (!(t.minQty > p.minQty)) return `Must be more than the minimum order (${p.minQty}), otherwise it's ignored.`;
    if (!(t.minQty > prev.minQty)) return "Use a bigger quantity than the level above.";
    if (!(t.price < prev.price)) return "Make it cheaper than the level above.";
    return "";
  }
  const off = (tp) => (price > 0 && tp < price ? Math.round((1 - tp / price) * 100) : 0);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const body = { ...p, customerId: p.customerId ?? "" };
      if (p.id) await api(`/api/admin/print/products/${p.id}`, "PUT", body);
      else await api("/api/admin/print/products", "POST", body);
      router.refresh();
      onClose();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete “${p.name}”? Past orders keep its name.`)) return;
    await api(`/api/admin/print/products/${p.id}`, "DELETE");
    router.refresh();
    onClose();
  }

  return (
    <Modal open onClose={onClose} title={p.id ? "Edit product" : "New product"} xl>
      <form onSubmit={save}>
        <div className="-mt-3 mb-5 flex flex-wrap items-center gap-2 text-xs text-white/55">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ${p.active ? "bg-emerald-300/15 text-emerald-300" : "bg-white/10 text-white/60"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${p.active ? "bg-emerald-300" : "bg-white/40"}`} />
            {p.active ? "Live on website" : "Hidden"}
          </span>
          {p.customerId ? (
            <span className="rounded-full bg-purple-500/15 px-2.5 py-1 font-semibold text-purple-300">🔒 Only {customers.find((c) => c.id === p.customerId)?.name ?? "a deleted customer"}</span>
          ) : null}
          {cat ? <span>in <b className="font-semibold text-white/80">{cat.icon} {cat.name}</b>{p.customerId ? "" : ` · /print/${cat.slug}`}</span> : null}
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-5">
            <Section n={1} title="Product details" hint="What customers see on the product card and order page.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name"><input className="input" required maxLength={120} value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} placeholder="e.g. Classic printed wedding card" /></Field>
                <Field label="Name in Urdu"><input dir="rtl" className={urdu} maxLength={120} value={p.nameUr} onChange={(e) => setP({ ...p, nameUr: e.target.value })} /></Field>
                <Field label="Description" hint={`${(p.description ?? "").length}/1000`}>
                  <textarea rows={4} maxLength={1000} className="input h-32 resize-none" value={p.description} onChange={(e) => setP({ ...p, description: e.target.value })} placeholder="Paper, size, printing, what's included…" />
                </Field>
                <Field label="Description in Urdu" hint={`${(p.descriptionUr ?? "").length}/1000`}>
                  <textarea dir="rtl" rows={4} maxLength={1000} className={`${urdu} h-32 resize-none leading-loose`} value={p.descriptionUr} onChange={(e) => setP({ ...p, descriptionUr: e.target.value })} />
                </Field>
              </div>
            </Section>

            <Section n={2} title="Category & pricing" hint={`The price is per ${unit}; customers must order at least the minimum.`}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Category" className="sm:col-span-2">
                  <select className="input" value={p.kind} onChange={(e) => setP({ ...p, kind: e.target.value, art: undefined })}>
                    <CategoryOptions />
                  </select>
                </Field>
                <Field label={`Price per ${unit}`}>
                  <Affix before="Rs"><input type="number" min={0} required className={affixInput} value={p.price} onChange={num("price")} /></Affix>
                </Field>
                <Field label="Minimum order">
                  <Affix after={units}><input type="number" min={1} required className={affixInput} value={p.minQty} onChange={num("minQty")} /></Affix>
                </Field>
                <Field label="Ready in" hint="Days after payment is confirmed.">
                  <Affix after="days"><input type="number" min={1} max={365} required className={affixInput} value={p.deliveryDays} onChange={num("deliveryDays")} /></Affix>
                </Field>
                <div className="flex items-center rounded-xl bg-ink-2 px-4 py-3 text-sm text-white/65 sm:mt-6 sm:self-start">
                  Minimum order costs&nbsp;<b className="text-white">{money(price * (Number(p.minQty) || 0))}</b>
                </div>
              </div>
            </Section>

            <Section
              n={3}
              title="Bulk discounts"
              hint={`A lower price per ${unit} when customers order more.`}
              aside={
                p.tiers.length < MAX_TIERS ? (
                  <button
                    type="button"
                    onClick={() => {
                      const last = p.tiers.at(-1) ?? { minQty: Number(p.minQty) || 1, price };
                      setP({ ...p, tiers: [...p.tiers, { minQty: Math.max(2, last.minQty * 2), price: Math.max(0, Math.round((last.price || price) * 0.9)) }] });
                    }}
                    className="shrink-0 rounded-lg bg-gold/10 px-3 py-1.5 text-xs font-semibold text-gold hover:bg-gold/15"
                  >
                    + Add level
                  </button>
                ) : null
              }
            >
              <div className="overflow-hidden rounded-xl border border-white/10">
                <div className="grid grid-cols-[1fr_1fr_70px_36px] gap-3 bg-ink-2 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">
                  <span>Order from</span>
                  <span>Price per {unit}</span>
                  <span>Saving</span>
                  <span />
                </div>
                <div className="grid grid-cols-[1fr_1fr_70px_36px] items-center gap-3 border-t border-white/10 px-4 py-2.5 text-sm">
                  <span className="text-white/70">{(Number(p.minQty) || 0).toLocaleString("en-US")} {units}</span>
                  <span className="text-white/70">{money(price)} <span className="text-xs text-white/40">(base)</span></span>
                  <span className="text-white/30">-</span>
                  <span />
                </div>
                {p.tiers.map((t, i) => {
                  const issue = tierIssue(t, i);
                  return (
                    <div key={i} className="border-t border-white/10 px-4 py-2.5">
                      <div className="grid grid-cols-[1fr_1fr_70px_36px] items-center gap-3">
                        <Affix after={units}><input type="number" min={1} className={affixInput} value={t.minQty} onChange={(e) => setTier(i, "minQty", e.target.value)} aria-label="Order from" /></Affix>
                        <Affix before="Rs"><input type="number" min={0} className={affixInput} value={t.price} onChange={(e) => setTier(i, "price", e.target.value)} aria-label="Price" /></Affix>
                        <span className={`text-sm font-semibold ${off(t.price) ? "text-emerald-300" : "text-white/30"}`}>{off(t.price) ? `−${off(t.price)}%` : "-"}</span>
                        <button type="button" onClick={() => setP({ ...p, tiers: p.tiers.filter((_, j) => j !== i) })} className="grid h-8 w-8 place-items-center rounded-lg text-white/40 hover:bg-red-400/10 hover:text-red-300" aria-label="Remove level">✕</button>
                      </div>
                      {issue ? <p className="mt-1.5 text-xs text-amber-300">⚠ {issue}</p> : null}
                    </div>
                  );
                })}
              </div>
              {!p.tiers.length ? <p className="mt-3 text-xs text-white/45">No discounts, every quantity pays {money(price)} per {unit}.</p> : null}
            </Section>

            <Section n={4} title="Visibility">
              <Field
                label="Who can see it"
                className="mb-4"
                hint={p.customerId ? "Private design: it never appears in the shop. Only this customer sees it, in My account → Custom designs, and can order it." : "Shown in the shop to everyone."}
              >
                <select className="input" value={p.customerId ?? ""} onChange={(e) => setP({ ...p, customerId: e.target.value || undefined })}>
                  <option value="">Everyone (the shop)</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>🔒 Only {c.name}{c.email ? ` (${c.email})` : ""}</option>
                  ))}
                </select>
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 self-start rounded-xl bg-ink-2 p-4">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={p.active}
                    onClick={() => setP({ ...p, active: !p.active })}
                    className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${p.active ? "bg-gold" : "bg-white/20"}`}
                  >
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-snow shadow transition-all ${p.active ? "start-[1.375rem]" : "start-0.5"}`} />
                  </button>
                  <div>
                    <div className="text-sm font-semibold text-white">Show on website</div>
                    <p className="text-xs text-white/50">{p.active ? "Customers can see and order it." : "Only you can see it here."}</p>
                  </div>
                </div>
                <Field label="Position" hint="Lower numbers appear first in the category.">
                  <input type="number" min={0} max={9999} className="input" value={p.order} onChange={num("order")} />
                </Field>
              </div>
            </Section>
          </div>

          <div className="lg:sticky lg:top-4 lg:self-start">
            <DesignField p={p} setP={setP} />
          </div>
        </div>

        <div className="sticky bottom-0 z-10 -mx-6 -mb-6 mt-6 flex flex-wrap items-center gap-3 rounded-b-3xl border-t border-white/10 bg-ink-2/95 px-6 py-4 backdrop-blur">
          {p.id ? (
            <button type="button" onClick={remove} className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm text-red-300 hover:bg-red-400/10">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-4 w-4" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
              Delete
            </button>
          ) : null}
          {msg ? <span className="text-sm text-red-300">{msg}</span> : null}
          <div className="ms-auto flex gap-2">
            <button type="button" onClick={onClose} className="rounded-xl px-5 py-2.5 text-sm text-white/70 hover:bg-white/5">Cancel</button>
            <button disabled={busy} className="btn-gold rounded-xl px-7 py-2.5 text-sm disabled:opacity-60">{busy ? "Saving…" : p.id ? "Save changes" : "Add product"}</button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

// ---------- settings ----------

function Settings({ settings }) {
  const router = useRouter();
  const [s, setS] = useState(settings);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const set = (k) => (e) => setS({ ...s, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.type === "number" ? Number(e.target.value) : e.target.value });
  const setAcc = (i, k, v) => setS({ ...s, accounts: s.accounts.map((a, j) => (j === i ? { ...a, [k]: v } : a)) });
  const team = s.team ?? [];
  const setMember = (i, k, v) => setS({ ...s, team: team.map((m, j) => (j === i ? { ...m, [k]: v } : m)) });

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      setS(await api("/api/admin/print/settings", "PUT", s));
      setMsg("Saved ✓");
      router.refresh();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="glass space-y-6 rounded-2xl p-6">
      <label className="flex items-center gap-2 text-sm text-white/80">
        <input type="checkbox" className="accent-[#556b2f]" checked={s.enabled} onChange={set("enabled")} /> Taking bulk orders (untick to pause new orders)
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Page heading"><input className="input" value={s.heading} onChange={set("heading")} /></Field>
        <Field label="Heading in Urdu"><input dir="rtl" className={urdu} value={s.headingUr} onChange={set("headingUr")} /></Field>
        <Field label="Intro"><textarea rows={3} className="input" value={s.intro} onChange={set("intro")} /></Field>
        <Field label="Intro in Urdu"><textarea dir="rtl" rows={3} className={urdu} value={s.introUr} onChange={set("introUr")} /></Field>
      </div>
      <Field label="Delivery fee per order" hint="0 = free delivery" className="max-w-xs">
        <input type="number" min={0} className="input" value={s.deliveryFee} onChange={set("deliveryFee")} />
      </Field>

      <div className="space-y-3">
        <div className="text-sm font-semibold text-white">Payment accounts (shown on the order form)</div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Payment instructions"><textarea rows={2} className="input" value={s.paymentNote} onChange={set("paymentNote")} /></Field>
          <Field label="Instructions in Urdu"><textarea dir="rtl" rows={2} className={urdu} value={s.paymentNoteUr} onChange={set("paymentNoteUr")} /></Field>
        </div>
        {s.accounts.map((a, i) => (
          <div key={i} className="grid items-end gap-2 rounded-xl bg-white/[0.03] p-3 md:grid-cols-[160px_1fr_1fr_auto]">
            <Field label="Method">
              <select className="input" value={a.method} onChange={(e) => setAcc(i, "method", e.target.value)}>
                {Object.entries(PAYMENT_METHODS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="Account title"><input className="input" value={a.title} onChange={(e) => setAcc(i, "title", e.target.value)} /></Field>
            <Field label="Account / IBAN / mobile number"><input className="input font-mono" dir="ltr" value={a.number} onChange={(e) => setAcc(i, "number", e.target.value)} /></Field>
            <button type="button" onClick={() => setS({ ...s, accounts: s.accounts.filter((_, j) => j !== i) })} className="mb-1 grid h-9 w-9 place-items-center rounded-lg bg-red-500/10 text-red-300">✕</button>
          </div>
        ))}
        {s.accounts.length < 6 ? (
          <button type="button" onClick={() => setS({ ...s, accounts: [...s.accounts, { method: "bank", title: "", number: "" }] })} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:bg-white/10">+ Add account</button>
        ) : null}
      </div>

      <div className="space-y-3">
        <div>
          <div className="text-sm font-semibold text-white">Printing team (shown on the printing page)</div>
          <p className="mt-1 text-xs text-white/40">Your designer, press worker or anyone a customer may deal with. Leave the list empty to hide the section.</p>
        </div>
        {team.map((m, i) => (
          <div key={i} className="space-y-2 rounded-xl bg-white/[0.03] p-3">
            <div className="grid items-end gap-2 md:grid-cols-[1fr_1fr_1fr_1fr_auto]">
              <Field label="Name"><input className="input" value={m.name} onChange={(e) => setMember(i, "name", e.target.value)} /></Field>
              <Field label="Role"><input className="input" placeholder="Designer" value={m.role} onChange={(e) => setMember(i, "role", e.target.value)} /></Field>
              <Field label="Role in Urdu"><input dir="rtl" className={urdu} value={m.roleUr} onChange={(e) => setMember(i, "roleUr", e.target.value)} /></Field>
              <Field label="Phone / WhatsApp (optional)"><input className="input font-mono" dir="ltr" value={m.phone} onChange={(e) => setMember(i, "phone", e.target.value)} /></Field>
              <button type="button" onClick={() => setS({ ...s, team: team.filter((_, j) => j !== i) })} className="mb-1 grid h-9 w-9 place-items-center rounded-lg bg-red-500/10 text-red-300">✕</button>
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              <Field label="One line about their work (optional)"><input className="input" value={m.about} onChange={(e) => setMember(i, "about", e.target.value)} /></Field>
              <Field label="In Urdu"><input dir="rtl" className={urdu} value={m.aboutUr} onChange={(e) => setMember(i, "aboutUr", e.target.value)} /></Field>
            </div>
          </div>
        ))}
        {team.length < 8 ? (
          <button type="button" onClick={() => setS({ ...s, team: [...team, { name: "", role: "", roleUr: "", about: "", aboutUr: "", phone: "" }] })} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:bg-white/10">+ Add team member</button>
        ) : null}
      </div>

      <div className="flex items-center gap-4">
        <button disabled={busy} className="btn-gold rounded-xl px-6 py-3 text-sm disabled:opacity-60">{busy ? "Saving…" : "Save"}</button>
        {msg ? <span className={`text-sm ${msg.startsWith("Saved") ? "text-emerald-300" : "text-red-300"}`}>{msg}</span> : null}
      </div>
    </form>
  );
}

// ---------- uploaded designs ----------

const MB = 1024 * 1024;

/** Sends design files to the server; returns { id, type, name, size }. */
async function uploadDesign(type, files) {
  const spec = MEDIA_TYPES[type];
  const total = files.reduce((n, f) => n + f.size, 0);
  if (total > spec.maxMb * MB) throw new Error(`Too large (${(total / MB).toFixed(1)} MB) - ${spec.en} designs can be up to ${spec.maxMb} MB.`);
  const form = new FormData();
  form.append("type", type);
  for (const f of files) form.append("files", f, f.webkitRelativePath || f.name);
  const res = await fetch("/api/admin/print/media", { method: "POST", body: form });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || (res.status === 413 ? "The file is too large for the server." : "Upload failed"));
  return json;
}

const DESIGN_TABS = [
  ["drawn", "Drawn", "M4 20l4-1 11-11-3-3L5 16zM14 6l3 3"],
  ["image", "Image", "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9.5a1 1 0 1 0 0-.01"],
  ["video", "Video", "M4 6h11v12H4zM15 10l5-3v10l-5-3"],
  ["pdf", "PDF", "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h4"],
  ["html", "HTML", "M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"],
];
const TAB_LABEL = { drawn: "Drawn design", image: "Image", video: "Video", pdf: "PDF", html: "HTML design" };

/** The product's design: one of our drawings, or an uploaded image, video, PDF or HTML/CSS/JS design. */
function DesignField({ p, setP }) {
  const current = p.media?.type ?? (p.image ? "image" : "drawn");
  const [tab, setTab] = useState(current);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [drag, setDrag] = useState(false);
  const spec = MEDIA_TYPES[tab];
  const art = artOf(p);

  async function upload(fileList, asCover = false) {
    const files = [...(fileList ?? [])];
    if (!files.length) return;
    setErr("");
    setBusy(asCover ? "cover" : "design");
    try {
      const m = await uploadDesign(asCover ? "image" : tab, asCover ? files.slice(0, 1) : tab === "html" ? files : files.slice(0, 1));
      if (asCover) setP({ ...p, media: { ...p.media, cover: m.id } });
      else setP({ ...p, image: "", media: { type: m.type, id: m.id, name: m.name, cover: p.media?.type === tab ? p.media.cover ?? "" : "" } });
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy("");
    }
  }

  const useDrawn = () => setP({ ...p, image: "", media: null });
  const setArt = (patch) => setP({ ...p, art: { ...art, ...patch } });

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-snow shadow-[0_1px_2px_rgba(30,36,23,0.05)]">
      <div className="relative aspect-[4/3] bg-ink-2">
        <ProductArt product={p} />
        <span className="absolute start-3 top-3 rounded-full bg-snow/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur">
          {TAB_LABEL[current]}
        </span>
        {p.media && p.media.type !== "image" ? (
          <a href={`/api/print/media/${p.media.id}`} target="_blank" rel="noopener noreferrer" className="absolute bottom-3 end-3 rounded-full bg-snow/90 px-3 py-1 text-[11px] font-semibold text-gold shadow-sm backdrop-blur">
            Open full ↗
          </a>
        ) : null}
      </div>

      <div className="space-y-4 p-4">
        <div>
          <div className="label">Design type</div>
          <div className="grid grid-cols-5 gap-1 rounded-xl bg-ink-2 p-1">
            {DESIGN_TABS.map(([k, label, d]) => (
              <button
                key={k}
                type="button"
                onClick={() => { setTab(k); setErr(""); }}
                aria-pressed={tab === k}
                className={`relative flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-[11px] font-medium transition ${tab === k ? "bg-snow text-gold shadow-sm" : "text-white/55 hover:text-white"}`}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><path d={d} /></svg>
                {label}
                {current === k ? <span className="absolute end-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400" title="In use" /> : null}
              </button>
            ))}
          </div>
        </div>

        {tab === "drawn" ? (
          <div className="space-y-3">
            {current !== "drawn" ? (
              <button type="button" onClick={useDrawn} className="w-full rounded-xl bg-gold/10 px-3 py-2 text-xs font-semibold text-gold hover:bg-gold/15">
                Use this drawn design instead of the upload
              </button>
            ) : null}
            <Field label="Style">
              <select className="input !py-2 text-sm" value={art.shape} onChange={(e) => setArt({ shape: e.target.value })}>
                {Object.entries(shapesFor(p.kind)).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
              </select>
            </Field>
            <Field label="Pattern">
              <select className="input !py-2 text-sm" value={art.motif} onChange={(e) => setArt({ motif: e.target.value })}>
                {Object.entries(MOTIFS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
              </select>
            </Field>
            <div>
              <div className="label">
                Colours <span className="normal-case tracking-normal text-white/70">· {PALETTES[art.palette].name}</span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {Object.entries(PALETTES).map(([k, v]) => (
                  <button
                    key={k}
                    type="button"
                    title={v.name}
                    aria-label={v.name}
                    aria-pressed={art.palette === k}
                    onClick={() => setArt({ palette: k })}
                    className={`aspect-square rounded-full transition hover:scale-110 ${art.palette === k ? "ring-2 ring-gold ring-offset-2 ring-offset-snow" : "ring-1 ring-black/10"}`}
                    style={{ background: `linear-gradient(135deg, ${v.base} 55%, ${v.foil} 55%)` }}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <label
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
              className={`block cursor-pointer rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${drag ? "border-gold bg-gold/5" : "border-white/15 hover:border-gold/60 hover:bg-gold/[0.03]"}`}
            >
              <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-gold/10 text-gold">
                {busy === "design" ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-gold border-t-transparent" />
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
                )}
              </div>
              <div className="mt-2 text-sm font-semibold text-white">
                {busy === "design" ? "Uploading…" : current === tab ? `Replace ${tab === "html" ? "HTML design" : spec.en.toLowerCase()}` : `Upload ${tab === "html" ? "HTML/CSS/JS files" : spec.en.toLowerCase()}`}
              </div>
              <div className="mt-0.5 text-xs text-white/45">{tab === "html" ? "Select all the files together, or drop them here" : "Click to choose, or drop a file here"}</div>
              <div className="mt-2 text-[11px] text-white/40">{spec.hint}</div>
              <input type="file" className="sr-only" accept={spec.accept} multiple={tab === "html"} disabled={!!busy} onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
            </label>
            {tab === "html" ? (
              <p className="text-[11px] leading-relaxed text-white/45">
                Your .css and .js files are put into the page, with the images and fonts it uses. The design runs in a sandbox, separate from the website.
              </p>
            ) : null}
            {current === tab && p.media?.name ? (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-400/10 px-3 py-2 text-xs">
                <span className="truncate text-emerald-300">✓ {p.media.name}</span>
                <button type="button" onClick={useDrawn} className="shrink-0 text-red-300 hover:underline">Remove</button>
              </div>
            ) : null}

            {current === tab && tab !== "image" ? (
              <div className="rounded-xl bg-ink-2 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-white/75">Cover picture <span className="font-normal text-white/40">(optional)</span></span>
                  <div className="flex items-center gap-2">
                    {p.media.cover ? <button type="button" onClick={() => setP({ ...p, media: { ...p.media, cover: "" } })} className="text-red-300">Remove</button> : null}
                    <label className="cursor-pointer rounded-lg bg-snow px-3 py-1.5 font-medium text-white shadow-sm hover:text-gold">
                      {busy === "cover" ? "Uploading…" : p.media.cover ? "Change" : "Add"}
                      <input type="file" className="sr-only" accept={MEDIA_TYPES.image.accept} disabled={!!busy} onChange={(e) => { upload(e.target.files, true); e.target.value = ""; }} />
                    </label>
                  </div>
                </div>
                <p className="mt-1.5 text-white/40">{tab === "video" ? "Shown before the video plays." : tab === "pdf" ? "Recommended: a picture of the first page." : "Without one, a small live view of the design is shown."}</p>
              </div>
            ) : null}
          </div>
        )}
        {err ? <p className="rounded-xl bg-red-400/10 px-3 py-2 text-xs text-red-300">{err}</p> : null}
      </div>
    </section>
  );
}

const titleFromFile = (name) =>
  name
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .slice(0, 120) || "New design";

/** Many image / video / PDF files at once: one new product per file, with the same price and settings. */
function BulkUpload({ onClose }) {
  const router = useRouter();
  const [o, setO] = useState({ kind: "card", type: "image", price: 0, minQty: 100, deliveryDays: 7, active: false });
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState({});
  const [running, setRunning] = useState(false);
  const set = (k) => (e) => setO({ ...o, [k]: e.target.type === "number" ? Number(e.target.value) : e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const doneCount = Object.values(status).filter((x) => x === "ok").length;

  async function start() {
    setRunning(true);
    for (const [i, f] of files.entries()) {
      if (status[i] === "ok") continue;
      setStatus((s) => ({ ...s, [i]: "…" }));
      try {
        const m = await uploadDesign(o.type, [f]);
        await api("/api/admin/print/products", "POST", {
          kind: o.kind,
          name: titleFromFile(f.name),
          price: o.price,
          minQty: o.minQty,
          deliveryDays: o.deliveryDays,
          active: o.active,
          order: 50,
          tiers: [],
          media: { type: m.type, id: m.id, name: m.name },
        });
        setStatus((s) => ({ ...s, [i]: "ok" }));
      } catch (e) {
        setStatus((s) => ({ ...s, [i]: e.message }));
      }
    }
    setRunning(false);
    router.refresh();
  }

  return (
    <Modal open onClose={running ? () => {} : onClose} title="Upload many designs" wide>
      <div className="space-y-5">
        <p className="text-sm text-white/55">
          Each file becomes its own product, named after the file. Set the price and details once for all of them, you can edit any product afterwards. For an HTML/CSS/JS design, use <b className="text-white">+ Add product</b> instead.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="label">Category</label>
            <select className="input" value={o.kind} onChange={set("kind")} disabled={running}>
              <CategoryOptions />
            </select>
          </div>
          <div>
            <label className="label">Files are</label>
            <select className="input" value={o.type} onChange={(e) => { setO({ ...o, type: e.target.value }); setFiles([]); setStatus({}); }} disabled={running}>
              {["image", "video", "pdf"].map((k) => <option key={k} value={k}>{MEDIA_TYPES[k].en}s</option>)}
            </select>
          </div>
          <div>
            <label className="label">Price per piece</label>
            <input type="number" min="0" className="input" value={o.price} onChange={set("price")} disabled={running} />
          </div>
          <div>
            <label className="label">Minimum quantity</label>
            <input type="number" min="1" className="input" value={o.minQty} onChange={set("minQty")} disabled={running} />
          </div>
          <div>
            <label className="label">Delivery days</label>
            <input type="number" min="1" className="input" value={o.deliveryDays} onChange={set("deliveryDays")} disabled={running} />
          </div>
          <label className="flex items-end gap-2 pb-3 text-sm text-white/80">
            <input type="checkbox" checked={o.active} onChange={set("active")} disabled={running} /> Show on website now
          </label>
        </div>

        <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-white/15 px-4 py-6 text-center text-sm hover:border-gold/60">
          <span className="font-semibold text-white">{files.length ? `${files.length} file${files.length === 1 ? "" : "s"} chosen, click to choose again` : `Choose ${MEDIA_TYPES[o.type].en.toLowerCase()} files`}</span>
          <span className="mt-1 block text-xs text-white/45">{MEDIA_TYPES[o.type].hint} each</span>
          <input type="file" multiple className="sr-only" accept={MEDIA_TYPES[o.type].accept} disabled={running} onChange={(e) => { setFiles([...e.target.files].slice(0, 200)); setStatus({}); }} />
        </label>

        {files.length ? (
          <ul className="max-h-60 space-y-1 overflow-y-auto rounded-xl bg-white/[0.03] p-3 text-xs">
            {files.map((f, i) => (
              <li key={i} className="flex items-center justify-between gap-3">
                <span className="truncate text-white/80">{titleFromFile(f.name)} <span className="text-white/35">· {(f.size / MB).toFixed(1)} MB</span></span>
                <span className={status[i] === "ok" ? "text-emerald-300" : status[i] && status[i] !== "…" ? "text-end text-red-300" : "text-white/40"}>
                  {status[i] === "ok" ? "✓ added" : status[i] === "…" ? "uploading…" : status[i] ?? "waiting"}
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="flex items-center gap-4">
          <button type="button" disabled={running || !files.length || doneCount === files.length} onClick={start} className="btn-gold rounded-xl px-6 py-3 text-sm disabled:opacity-50">
            {running ? `Uploading ${doneCount + 1} of ${files.length}…` : `Add ${files.length || ""} product${files.length === 1 ? "" : "s"}`}
          </button>
          {!running && doneCount ? <span className="text-sm text-emerald-300">{doneCount} added</span> : null}
          {!running ? <button type="button" onClick={onClose} className="text-sm text-white/60">Close</button> : null}
        </div>
      </div>
    </Modal>
  );
}

// ---------- categories ----------

const NEW_CATEGORY = { id: "", slug: "", icon: "🖨️", name: "", nameUr: "", tagline: "", taglineUr: "", unit: "piece", unitUr: "عدد", visible: true };

/** Rename, describe, reorder, show/hide the print categories, and add new ones. Each has its own page at /print/<address>. */
function Categories({ categories, products }) {
  const router = useRouter();
  const [list, setList] = useState(categories);
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const count = (id) => products.filter((p) => p.kind === id).length;
  const live = (id) => products.filter((p) => p.kind === id && p.active).length;
  const dirty = JSON.stringify(list) !== JSON.stringify(categories);

  const update = (i, patch) => setList(list.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const move = (i, d) => {
    const next = [...list];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setList(next);
  };

  function add() {
    const id = `c-${Math.random().toString(36).slice(2, 8)}`;
    setList([...list, { ...NEW_CATEGORY, id, slug: "", custom: true }]);
    setOpen(id);
  }

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      const missing = list.find((c) => !c.name.trim());
      if (missing) throw new Error("Every category needs a name.");
      const res = await api("/api/admin/print/categories", "PUT", { categories: list.map((c) => ({ ...c, slug: c.slug || c.name })) });
      setList(res.categories);
      setMsg("Saved");
      router.refresh();
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-white/50">
          Each category has its own page on the website. Rename them, change the order they appear in, or hide one you don&apos;t offer. Add your own (e.g. Calendars, Mugs, Certificates), new ones use a simple drawing until you upload designs.
        </p>
        <button onClick={add} className="btn-ghost shrink-0 rounded-xl px-4 py-2.5 text-sm text-white">+ Add category</button>
      </div>

      <div className="space-y-2">
        {list.map((c, i) => (
          <div key={c.id} className={`glass rounded-2xl ${c.visible ? "" : "opacity-60"}`}>
            <div className="flex flex-wrap items-center gap-3 p-3">
              <div className="flex flex-col">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="px-1 text-xs text-white/50 hover:text-white disabled:opacity-20" aria-label="Move up">▲</button>
                <button type="button" disabled={i === list.length - 1} onClick={() => move(i, 1)} className="px-1 text-xs text-white/50 hover:text-white disabled:opacity-20" aria-label="Move down">▼</button>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-xl">{c.icon || "🖨️"}</span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-white">{c.name || "New category"}</div>
                <div className="text-xs text-white/45">
                  /print/{c.slug || "…"} · {count(c.id)} products ({live(c.id)} live) · priced per {c.unit || "piece"}
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-white/70">
                <input type="checkbox" checked={c.visible} onChange={(e) => update(i, { visible: e.target.checked })} /> Show on website
              </label>
              <button type="button" onClick={() => setOpen(open === c.id ? null : c.id)} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white hover:bg-white/10">
                {open === c.id ? "Close" : "Edit"}
              </button>
              {c.slug && !dirty ? <a href={`/print/${c.slug}`} target="_blank" className="text-xs text-gold underline">View ↗</a> : null}
            </div>

            {open === c.id ? (
              <div className="grid gap-3 border-t border-white/10 p-4 sm:grid-cols-2">
                <Field label="Name"><input className="input" value={c.name} onChange={(e) => update(i, { name: e.target.value })} /></Field>
                <Field label="Name in Urdu"><input dir="rtl" className={urdu} value={c.nameUr} onChange={(e) => update(i, { nameUr: e.target.value })} /></Field>
                <Field label="Short description"><textarea rows={2} className="input" value={c.tagline} onChange={(e) => update(i, { tagline: e.target.value })} /></Field>
                <Field label="Short description in Urdu"><textarea dir="rtl" rows={2} className={urdu} value={c.taglineUr} onChange={(e) => update(i, { taglineUr: e.target.value })} /></Field>
                <div className="grid grid-cols-3 gap-3 sm:col-span-2">
                  <Field label="Icon (emoji)"><input className="input" value={c.icon} maxLength={8} onChange={(e) => update(i, { icon: e.target.value })} /></Field>
                  <Field label="Priced per (e.g. card)"><input className="input" value={c.unit} onChange={(e) => update(i, { unit: e.target.value })} /></Field>
                  <Field label="Unit in Urdu"><input dir="rtl" className={urdu} value={c.unitUr} onChange={(e) => update(i, { unitUr: e.target.value })} /></Field>
                </div>
                <Field label="Page address">
                  <div className="flex items-center gap-1 text-sm text-white/50">
                    /print/
                    <input className="input" value={c.slug} placeholder="from the name" onChange={(e) => update(i, { slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-") })} />
                  </div>
                </Field>
                <div className="flex items-end justify-end">
                  {isBuiltInCategory(c.id) ? (
                    <span className="text-xs text-white/40">Built-in category, hide it instead of deleting.</span>
                  ) : count(c.id) ? (
                    <span className="text-xs text-white/40">Move or delete its {count(c.id)} products to delete it.</span>
                  ) : (
                    <button type="button" onClick={() => setList(list.filter((x) => x.id !== c.id))} className="text-sm text-red-300">Delete category</button>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <button disabled={busy || !dirty} onClick={save} className="btn-gold rounded-xl px-6 py-3 text-sm disabled:opacity-50">{busy ? "Saving…" : "Save categories"}</button>
        {dirty ? <button onClick={() => { setList(categories); setMsg(""); }} className="text-sm text-white/60">Undo changes</button> : null}
        {msg ? <span className={`text-sm ${msg === "Saved" ? "text-emerald-300" : "text-red-300"}`}>{msg}</span> : null}
      </div>
    </div>
  );
}
