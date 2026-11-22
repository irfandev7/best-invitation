"use client";

import { useCallback, type PointerEvent as ReactPointerEvent } from "react";
import { defaultLayout, FIELD_LABELS, fieldId, MAX_FIELDS, newField } from "@/lib/layout";
import { FIELD_KEYS, type FieldKey, type HeadingFont, type Palette, type TextField } from "@/lib/types";

const FONTS: HeadingFont[] = ["script", "serif", "classic", "elegant", "round", "sans"];
const clamp = (n: number, min = 0, max = 100) => Math.min(max, Math.max(min, Math.round(n * 10) / 10));

/**
 * Drag support for the live preview: returns the handler to pass to
 * <InvitationCard editor={{ selected, onPointerDown }} />.
 */
export function useFieldDrag(setLayout: (fn: (l: TextField[]) => TextField[]) => void, select: (id: string) => void) {
  return useCallback(
    (id: string, e: ReactPointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      select(id);
      const card = e.currentTarget.closest(".invite-card")?.getBoundingClientRect();
      if (!card) return;
      const startX = e.clientX;
      const startY = e.clientY;
      let origin: { x: number; y: number } | null = null;
      const move = (ev: PointerEvent) => {
        const dx = ((ev.clientX - startX) / card.width) * 100;
        const dy = ((ev.clientY - startY) / card.height) * 100;
        setLayout((l) =>
          l.map((f) => {
            if (f.id !== id) return f;
            origin ??= { x: f.x, y: f.y };
            let x = clamp(origin.x + dx);
            // Snap to the vertical centre line.
            if (Math.abs(x - 50) < 1.2) x = 50;
            return { ...f, x, y: clamp(origin.y + dy) };
          }),
        );
      };
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    },
    [setLayout, select],
  );
}

/** Controls for a full template's text fields: list, add/remove and style of the selected field. */
export function LayoutPanel({
  layout,
  palette,
  selected,
  onSelect,
  onChange,
}: {
  layout: TextField[];
  palette: Palette;
  selected: string | null;
  onSelect: (id: string | null) => void;
  onChange: (layout: TextField[]) => void;
}) {
  const f = layout.find((x) => x.id === selected) ?? null;
  const set = (patch: Partial<TextField>) => f && onChange(layout.map((x) => (x.id === f.id ? { ...x, ...patch } : x)));
  const swatches = Array.from(new Set([palette.primary, palette.accent, palette.text, palette.bg, "#ffffff", "#000000"]));

  function add(key: FieldKey) {
    if (layout.length >= MAX_FIELDS) return;
    const nf = newField(key, palette, 50);
    onChange([...layout, nf]);
    onSelect(nf.id);
  }

  return (
    <div className="space-y-4 rounded-xl border border-purple-400/25 bg-purple-500/5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-white">Text fields</div>
          <p className="text-[11px] text-white/50">Drag fields on the preview to place them. Customers fill in the values; “Fixed text” stays as you type it.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!layout.length || confirm("Replace all fields with the starter layout?")) {
              onChange(defaultLayout(palette));
              onSelect(null);
            }
          }}
          className="rounded-md bg-white/5 px-2 py-1 text-[11px] text-white/70 hover:bg-white/10"
        >
          Reset to starter layout
        </button>
      </div>

      {/* field chips */}
      <div className="flex flex-wrap gap-1.5">
        {layout.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => onSelect(x.id)}
            className={`rounded-full px-2.5 py-1 text-[11px] ${x.id === selected ? "bg-purple-400 text-ink" : "bg-white/5 text-white/75 hover:bg-white/10"}`}
          >
            {x.key === "text" ? `“${(x.text || "").slice(0, 14)}”` : FIELD_LABELS[x.key]}
          </button>
        ))}
        <select
          className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-white"
          value=""
          onChange={(e) => e.target.value && add(e.target.value as FieldKey)}
          disabled={layout.length >= MAX_FIELDS}
        >
          <option value="">+ Add field</option>
          {FIELD_KEYS.map((k) => (
            <option key={k} value={k}>
              {FIELD_LABELS[k]}
            </option>
          ))}
        </select>
      </div>

      {/* selected field */}
      {f ? (
        <div className="space-y-3 rounded-lg bg-black/20 p-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Shows</label>
              <select className="input" value={f.key} onChange={(e) => set({ key: e.target.value as FieldKey, text: e.target.value === "text" ? f.text ?? "Your text" : undefined })}>
                {FIELD_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {FIELD_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>
            {f.key !== "photo" ? (
              <div>
                <label className="label">Font</label>
                <select className="input capitalize" value={f.font} onChange={(e) => set({ font: e.target.value as HeadingFont })}>
                  {FONTS.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>

          {f.key === "text" ? (
            <div>
              <label className="label">Fixed text</label>
              <textarea dir="auto" className="input min-h-14" value={f.text ?? ""} onChange={(e) => set({ text: e.target.value.slice(0, 200) })} />
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            {f.key !== "photo" ? (
              <Slider label="Size" value={f.size} min={1} max={20} step={0.1} onChange={(v) => set({ size: v })} />
            ) : null}
            <Slider label={f.key === "photo" ? "Diameter" : "Box width"} value={f.w} min={5} max={100} step={0.5} onChange={(v) => set({ w: v })} />
            <Slider label="Left ↔ right" value={f.x} min={0} max={100} step={0.1} onChange={(v) => set({ x: v })} />
            <Slider label="Top ↕ bottom" value={f.y} min={0} max={100} step={0.1} onChange={(v) => set({ y: v })} />
            {f.key !== "photo" ? <Slider label="Letter spacing" value={f.spacing} min={0} max={0.8} step={0.01} onChange={(v) => set({ spacing: v })} /> : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input type="color" value={f.color} onChange={(e) => set({ color: e.target.value })} className="h-8 w-10 cursor-pointer rounded border border-white/10 bg-transparent" title="Colour" />
            {swatches.map((c) => (
              <button key={c} type="button" title={c} onClick={() => set({ color: c })} className={`h-6 w-6 rounded-full ring-1 ${f.color === c ? "ring-2 ring-purple-300" : "ring-white/25"}`} style={{ background: c }} />
            ))}
          </div>

          {f.key !== "photo" ? (
            <div className="flex flex-wrap gap-1.5">
              {(["left", "center", "right"] as const).map((a) => (
                <Toggle key={a} on={f.align === a} onClick={() => set({ align: a })}>
                  {a === "left" ? "⟸ Left" : a === "center" ? "Centre" : "Right ⟹"}
                </Toggle>
              ))}
              <Toggle on={f.bold} onClick={() => set({ bold: !f.bold })}>
                <b>B</b>
              </Toggle>
              <Toggle on={f.italic} onClick={() => set({ italic: !f.italic })}>
                <i>I</i>
              </Toggle>
              <Toggle on={f.upper} onClick={() => set({ upper: !f.upper })}>
                AA
              </Toggle>
            </div>
          ) : null}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                const copy = { ...f, id: fieldId(), y: clamp(f.y + 5) };
                onChange([...layout, copy]);
                onSelect(copy.id);
              }}
              disabled={layout.length >= MAX_FIELDS}
              className="rounded-md bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:bg-white/10"
            >
              Duplicate
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(layout.filter((x) => x.id !== f.id));
                onSelect(null);
              }}
              className="rounded-md bg-red-500/10 px-3 py-1.5 text-xs text-red-300"
            >
              Remove field
            </button>
          </div>
        </div>
      ) : (
        <p className="text-xs text-white/45">Click a field on the preview (or above) to style it.</p>
      )}
    </div>
  );
}

function Slider({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="flex justify-between text-[11px] text-white/55">
        <span>{label}</span>
        <span>{value}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-purple-400" />
    </label>
  );
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={`rounded-md px-2.5 py-1 text-xs ${on ? "bg-purple-400 text-ink" : "bg-white/5 text-white/75 hover:bg-white/10"}`}>
      {children}
    </button>
  );
}
