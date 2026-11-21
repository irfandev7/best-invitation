"use client";

import { useLang } from "@/components/i18n/LangProvider";
import { word } from "@/lib/i18n";
import type { EventFunction, InvitationData } from "@/lib/types";

const SUGGESTIONS = ["Dholki", "Mayun", "Mehndi", "Nikah", "Barat", "Rukhsati", "Walima", "Reception", "Qawwali Night", "Bridal Shower"];

type Props = {
  data: InvitationData;
  set: <K extends keyof InvitationData>(k: K, v: InvitationData[K]) => void;
};

export function FunctionsEditor({ data, set }: Props) {
  const { lang, t } = useLang();
  const fns = data.functions;
  const update = (i: number, patch: Partial<EventFunction>) => set("functions", fns.map((f, k) => (k === i ? { ...f, ...patch } : f)));
  const add = (name = "") => {
    const ids = new Set(fns.map((f) => f.id));
    let n = fns.length + 1;
    while (ids.has(`f${n}`)) n++;
    const last = fns[fns.length - 1] ?? data;
    let date = last.date;
    if (date) {
      const d = new Date(date + "T00:00:00");
      d.setDate(d.getDate() + 1);
      date = d.toISOString().slice(0, 10);
    }
    set("functions", [...fns, { id: `f${n}`, name, date, time: last.time, venue: last.venue, address: last.address, mapUrl: "", dressCode: "" }]);
  };
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= fns.length) return;
    const copy = [...fns];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    set("functions", copy);
  };

  return (
    <div className="space-y-4">
      {/* main function */}
      <FnFields
        badge="1"
        name={data.mainFunctionName}
        namePlaceholder={data.title || t("Main function", "پہلا فنکشن")}
        onName={(v) => set("mainFunctionName", v)}
        fn={data}
        onChange={(patch) => {
          (Object.keys(patch) as (keyof typeof patch)[]).forEach((k) => set(k, patch[k] as never));
        }}
        required
      />

      {fns.map((f, i) => (
        <FnFields
          key={f.id}
          badge={String(i + 2)}
          name={f.name}
          namePlaceholder={t("e.g. Mehndi", "مثلاً مہندی")}
          onName={(v) => update(i, { name: v })}
          fn={f}
          onChange={(patch) => update(i, patch)}
          actions={
            <div className="flex gap-1">
              <IconBtn onClick={() => move(i, -1)} label={t("Move up", "اوپر")}>↑</IconBtn>
              <IconBtn onClick={() => move(i, 1)} label={t("Move down", "نیچے")}>↓</IconBtn>
              <IconBtn onClick={() => set("functions", fns.filter((_, k) => k !== i))} label={t("Remove", "ہٹائیں")} danger>✕</IconBtn>
            </div>
          }
        />
      ))}

      {fns.length < 8 ? (
        <div className="rounded-2xl border border-dashed border-white/15 p-4">
          <div className="mb-2 text-sm text-white/70">{t("Add another function (each gets its own date, venue & RSVP):", "ایک اور فنکشن شامل کریں (ہر ایک کی اپنی تاریخ، جگہ اور جواب):")}</div>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.filter((s) => s !== data.mainFunctionName && !fns.some((f) => f.name === s)).map((s) => (
              <button key={s} type="button" onClick={() => add(lang === "ur" ? word(lang, s) : s)} className="rounded-full bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:bg-gold/20 hover:text-gold">
                + {word(lang, s)}
              </button>
            ))}
            <button type="button" onClick={() => add("")} className="rounded-full bg-gold/15 px-3 py-1.5 text-xs text-gold">{t("+ Custom", "+ اپنا نام")}</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

type FnLike = Pick<EventFunction, "date" | "time" | "venue" | "address" | "mapUrl" | "dressCode">;

function FnFields({
  badge,
  name,
  namePlaceholder,
  onName,
  fn,
  onChange,
  actions,
  required,
}: {
  badge: string;
  name: string;
  namePlaceholder: string;
  onName: (v: string) => void;
  fn: FnLike;
  onChange: (patch: Partial<FnLike>) => void;
  actions?: React.ReactNode;
  required?: boolean;
}) {
  const { t } = useLang();
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="mb-3 flex items-center gap-3">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold/20 text-xs font-bold text-gold">{badge}</span>
        <input dir="auto" className="input !py-2 font-semibold" placeholder={namePlaceholder} value={name} onChange={(e) => onName(e.target.value)} />
        {actions}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label">{t("Date", "تاریخ")}{required ? " *" : ""}</label>
          <input className="input" type="date" value={fn.date} onChange={(e) => onChange({ date: e.target.value })} />
        </div>
        <div>
          <label className="label">{t("Time", "وقت")}</label>
          <input className="input" type="time" value={fn.time} onChange={(e) => onChange({ time: e.target.value })} />
        </div>
        <div>
          <label className="label">{t("Venue", "جگہ")}{required ? " *" : ""}</label>
          <input className="input" value={fn.venue} placeholder={t("e.g. Royal Palm Marquee", "مثلاً رائل پام مارکی")} onChange={(e) => onChange({ venue: e.target.value })} />
        </div>
        <div>
          <label className="label">{t("Address", "پتہ")}</label>
          <input className="input" value={fn.address} onChange={(e) => onChange({ address: e.target.value })} />
        </div>
        <div>
          <label className="label">{t("Google Maps link", "گوگل میپس لنک")}</label>
          <input dir="ltr" className="input" value={fn.mapUrl} placeholder="https://maps.app.goo.gl/…" onChange={(e) => onChange({ mapUrl: e.target.value })} />
        </div>
        <div>
          <label className="label">{t("Dress code", "ڈریس کوڈ")}</label>
          <input className="input" value={fn.dressCode} placeholder={t("e.g. Yellow & green", "مثلاً پیلا اور سبز")} onChange={(e) => onChange({ dressCode: e.target.value })} />
        </div>
      </div>
    </div>
  );
}

function IconBtn({ children, onClick, label, danger }: { children: React.ReactNode; onClick: () => void; label: string; danger?: boolean }) {
  return (
    <button type="button" title={label} aria-label={label} onClick={onClick} className={`grid h-8 w-8 place-items-center rounded-lg text-sm ${danger ? "bg-red-500/10 text-red-300" : "bg-white/5 text-white/70 hover:bg-white/10"}`}>
      {children}
    </button>
  );
}
