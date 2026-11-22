"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { InvitationCard } from "@/components/card/InvitationCard";
import { fileToDataUrl } from "@/components/editor/Editor";
import { PALETTES } from "@/lib/palettes";
import { TEMPLATE_STYLES, type Category, type HeadingFont, type Template, type TemplateStyle, type TextField } from "@/lib/types";
import { defaultData, formatPrice } from "@/lib/utils";
import { defaultLayout } from "@/lib/layout";
import { LayoutPanel, useFieldDrag } from "./LayoutPanel";
import { api, Modal } from "./Modal";

const STYLES = TEMPLATE_STYLES;
const FONTS: HeadingFont[] = ["script", "serif", "classic", "elegant", "round", "sans"];

type Draft = Omit<Template, "id" | "createdAt"> & { id?: string };

export type AdminCustomerOption = { id: string; name: string; email: string };

/** A customer's custom-design request the admin is turning into a private template. */
export type DesignRequestContext = { requestId: string; customerId: string; categoryId: string; message: string; images: string[] };

const blank = (catId?: string): Draft => ({
  name: "",
  categoryIds: catId ? [catId] : [],
  style: "royal",
  headingFont: "script",
  palette: { ...PALETTES.royalGold },
  price: 499,
  featured: false,
  active: true,
});

export function TemplatesManager({
  templates,
  categories,
  usage,
  currency,
  customers,
  fromRequest,
}: {
  templates: Template[];
  categories: Category[];
  usage: Record<string, number>;
  currency: string;
  customers: AdminCustomerOption[];
  fromRequest: DesignRequestContext | null;
}) {
  const router = useRouter();
  const [cat, setCat] = useState("all");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [request, setRequest] = useState<DesignRequestContext | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [selField, setSelField] = useState<string | null>(null);
  const setLayout = useCallback((fn: (l: TextField[]) => TextField[]) => setDraft((d) => (d ? { ...d, layout: fn(d.layout ?? []) } : d)), []);
  const dragField = useFieldDrag(setLayout, setSelField);
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c]));
  const customerMap = Object.fromEntries(customers.map((c) => [c.id, c]));

  // Opened from a design request: start a private template for that customer.
  useEffect(() => {
    if (!fromRequest) return;
    setRequest(fromRequest);
    setErr("");
    setDraft({ ...blank(fromRequest.categoryId || undefined), name: `${customerMap[fromRequest.customerId]?.name ?? "Custom"} design`, customerId: fromRequest.customerId });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromRequest]);

  function close() {
    setDraft(null);
    if (request) {
      setRequest(null);
      router.replace("/admin/templates");
    }
  }

  const list = templates.filter((t) => (cat === "all" ? true : cat === "custom" ? !!t.customerId : t.categoryIds.includes(cat)));
  const previewCat = draft ? catMap[draft.categoryIds[0]] ?? categories[0] : categories[0];

  async function save() {
    if (!draft) return;
    if (!draft.name.trim() || draft.categoryIds.length === 0) {
      setErr("Name and at least one category are required.");
      return;
    }
    setSaving(true);
    setErr("");
    try {
      // Send "" so clearing the customer / artwork is saved.
      const body = { ...draft, customerId: draft.customerId ?? "", bgImage: draft.bgImage ?? "", layout: draft.layout ?? [] };
      if (draft.id) await api(`/api/admin/templates/${draft.id}`, "PUT", body);
      else await api(`/api/admin/templates`, "POST", { ...body, requestId: request?.requestId });
      close();
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function quick(t: Template, patch: Partial<Template>) {
    await api(`/api/admin/templates/${t.id}`, "PUT", { ...t, ...patch });
    router.refresh();
  }

  async function remove(t: Template) {
    if (!confirm(`Delete template "${t.name}" permanently?`)) return;
    try {
      await api(`/api/admin/templates/${t.id}`, "DELETE");
      router.refresh();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-white">Templates</h1>
          <p className="text-sm text-white/50">
            {templates.length} designs • {templates.filter((t) => t.active).length} live • {templates.filter((t) => t.customerId).length} private custom
          </p>
        </div>
        <div className="flex gap-3">
          <select className="input" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="all">All categories</option>
            <option value="custom">🔒 Custom designs (private)</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </select>
          <button onClick={() => { setErr(""); setDraft(blank(cat !== "all" && cat !== "custom" ? cat : undefined)); }} className="btn-gold shrink-0 rounded-xl px-5 py-2.5 text-sm">+ New template</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-5">
        {list.map((t) => {
          const c = catMap[cat !== "all" && cat !== "custom" ? cat : t.categoryIds[0]] ?? categories[0];
          return (
            <div key={t.id} className={`glass overflow-hidden rounded-2xl ${t.active ? "" : "opacity-50"}`}>
              <button onClick={() => { setErr(""); setDraft({ ...t, palette: { ...t.palette } }); }} className="block w-full">
                <InvitationCard template={t} data={defaultData(c)} />
              </button>
              <div className="space-y-2 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="truncate text-sm font-medium text-white">{t.name}</div>
                  <div className="shrink-0 text-xs text-gold">{formatPrice(t.price, currency)}</div>
                </div>
                <div className="text-[11px] text-white/45">{t.categoryIds.map((id) => catMap[id]?.icon).join(" ")} • {usage[t.id] ?? 0} sold</div>
                {t.customerId ? (
                  <div className="truncate rounded-md bg-purple-500/15 px-2 py-1 text-[11px] text-purple-200" title={customerMap[t.customerId]?.email}>
                    🔒 Only {customerMap[t.customerId]?.name ?? "deleted customer"}
                  </div>
                ) : null}
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => quick(t, { active: !t.active })} className="rounded-md bg-white/5 px-2 py-1 text-[11px] text-white/80 hover:bg-white/10">{t.active ? "Hide" : "Publish"}</button>
                  <button onClick={() => quick(t, { featured: !t.featured })} className={`rounded-md px-2 py-1 text-[11px] ${t.featured ? "bg-gold/20 text-gold" : "bg-white/5 text-white/80"}`}>★ {t.featured ? "Featured" : "Feature"}</button>
                  <button onClick={() => remove(t)} className="rounded-md bg-red-500/10 px-2 py-1 text-[11px] text-red-300">Delete</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={!!draft} onClose={close} title={draft?.id ? "Edit template" : request ? "New custom design" : "New template"} wide>
        {draft ? (
          <div className="grid gap-6 md:grid-cols-[1fr_360px]">
            <div className="space-y-4">
              {request ? (
                <div className="rounded-xl border border-purple-400/30 bg-purple-500/10 p-4 text-sm">
                  <div className="mb-1 text-xs font-semibold text-purple-200">Design request from {customerMap[request.customerId]?.name ?? "customer"}</div>
                  <p dir="auto" className="whitespace-pre-line text-white/85">{request.message}</p>
                  {request.images.length ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {request.images.map((src, i) => (
                        <a key={i} href={src} target="_blank" rel="noreferrer" title="Open full size">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={src} alt="" className="h-20 w-16 rounded-md object-cover ring-1 ring-white/20" />
                        </a>
                      ))}
                      <button type="button" onClick={() => setDraft({ ...draft, bgImage: request.images[0] })} className="self-end rounded-md bg-white/10 px-2 py-1 text-[11px] text-white/80 hover:bg-white/15">
                        Use 1st picture as artwork
                      </button>
                    </div>
                  ) : null}
                  <p className="mt-2 text-[11px] text-white/50">Saving links this design to the request, marks it done and tells the customer.</p>
                </div>
              ) : null}
              <div>
                <label className="label">Template name</label>
                <input className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              </div>
              <div>
                <label className="label">Categories</label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => {
                    const on = draft.categoryIds.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setDraft({ ...draft, categoryIds: on ? draft.categoryIds.filter((x) => x !== c.id) : [...draft.categoryIds, c.id] })}
                        className={`rounded-full px-3 py-1.5 text-xs ${on ? "bg-gold text-ink" : "bg-white/5 text-white/70"}`}
                      >
                        {c.icon} {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Layout style</label>
                  <select className="input capitalize" value={draft.style} onChange={(e) => setDraft({ ...draft, style: e.target.value as TemplateStyle })}>
                    {STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Heading font</label>
                  <select className="input capitalize" value={draft.headingFont} onChange={(e) => setDraft({ ...draft, headingFont: e.target.value as HeadingFont })}>
                    {FONTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Palette presets</label>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(PALETTES).map(([k, p]) => (
                    <button key={k} type="button" title={k} onClick={() => setDraft({ ...draft, palette: { ...p } })} className="h-8 w-8 overflow-hidden rounded-full ring-1 ring-white/20 hover:ring-gold">
                      <span className="block h-full w-full" style={{ background: `conic-gradient(${p.bg} 0 33%, ${p.primary} 0 66%, ${p.accent} 0)` }} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {(["bg", "bg2", "primary", "accent", "text"] as const).map((k) => (
                  <label key={k} className="text-center">
                    <input type="color" value={draft.palette[k]} onChange={(e) => setDraft({ ...draft, palette: { ...draft.palette, [k]: e.target.value } })} className="h-10 w-full cursor-pointer rounded-lg border border-white/10 bg-transparent" />
                    <span className="text-[10px] uppercase text-white/50">{k}</span>
                  </label>
                ))}
              </div>
              <div>
                <label className="label">Visible to</label>
                <select className="input" value={draft.customerId ?? ""} onChange={(e) => setDraft({ ...draft, customerId: e.target.value || undefined })}>
                  <option value="">Everyone (public catalogue)</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      🔒 Only {c.name} ({c.email})
                    </option>
                  ))}
                </select>
                {draft.customerId ? <p className="mt-1 text-[11px] text-white/45">Private custom design: hidden from the site; only this customer sees it in their account.</p> : null}
              </div>
              <div>
                <label className="label">Custom artwork (optional, replaces the layout decorations)</label>
                <div className="flex items-center gap-3">
                  {draft.bgImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={draft.bgImage} alt="" className="h-20 w-14 rounded-md object-cover ring-1 ring-white/20" />
                  ) : null}
                  <label className="cursor-pointer rounded-lg bg-white/5 px-3 py-2 text-sm text-white/80 hover:bg-white/10">
                    {draft.bgImage ? "Replace artwork" : "Upload artwork"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (file) setDraft({ ...draft, bgImage: await fileToDataUrl(file, 1400, 0.86) });
                      }}
                    />
                  </label>
                  {draft.bgImage ? (
                    <button type="button" onClick={() => setDraft({ ...draft, bgImage: undefined })} className="text-sm text-red-300">
                      Remove
                    </button>
                  ) : null}
                </div>
                <p className="mt-1 text-[11px] text-white/45">Portrait 5:7 (e.g. 1000×1400 px). Leave out the names/date; customers fill those in.</p>
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm text-white/85">
                  <input
                    type="checkbox"
                    className="accent-[#c084fc]"
                    checked={!!draft.layout?.length}
                    onChange={(e) => {
                      setSelField(null);
                      setDraft({ ...draft, layout: e.target.checked ? defaultLayout(draft.palette) : undefined });
                    }}
                  />
                  Full template: place each text field myself
                </label>
                <p className="ml-6 text-[11px] text-white/45">Off = text is centred automatically using the layout style. On = you choose the exact position, font, size and colour of every field.</p>
              </div>
              {draft.layout?.length ? (
                <LayoutPanel layout={draft.layout} palette={draft.palette} selected={selField} onSelect={setSelField} onChange={(layout) => setDraft({ ...draft, layout })} />
              ) : null}
              <div className="grid grid-cols-3 items-end gap-4">
                <div>
                  <label className="label">Price ({currency})</label>
                  <input className="input" type="number" min={0} value={draft.price} onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })} />
                </div>
                <label className="flex items-center gap-2 pb-3 text-sm text-white/80">
                  <input type="checkbox" className="accent-[#e7c36a]" checked={draft.featured} onChange={(e) => setDraft({ ...draft, featured: e.target.checked })} /> Featured
                </label>
                <label className="flex items-center gap-2 pb-3 text-sm text-white/80">
                  <input type="checkbox" className="accent-[#e7c36a]" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} /> Live
                </label>
              </div>
              {err ? <p className="text-sm text-red-300">{err}</p> : null}
              <div className="flex gap-3">
                <button disabled={saving} onClick={save} className="btn-gold rounded-xl px-6 py-3 text-sm disabled:opacity-60">{saving ? "Saving…" : "Save template"}</button>
                <button onClick={close} className="btn-ghost rounded-xl px-6 py-3 text-sm text-white">Cancel</button>
              </div>
            </div>
            <div className="self-start md:sticky md:top-0">
              <div className="label">Live preview{draft.layout?.length ? " — drag the text to place it" : ""}</div>
              <div className="overflow-hidden rounded-2xl card-shadow">
                {previewCat ? (
                  <InvitationCard
                    template={{ ...draft, id: draft.id ?? "t999" }}
                    data={defaultData(previewCat)}
                    editor={draft.layout?.length ? { selected: selField, onPointerDown: dragField } : undefined}
                  />
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
