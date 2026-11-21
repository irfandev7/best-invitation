"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/LangProvider";
import type { Wish } from "@/lib/types";

export function WishesManager({ slug, token, wishes, onWishes }: { slug: string; token: string; wishes: Wish[]; onWishes: (w: Wish[]) => void }) {
  const t = useT();
  const [busy, setBusy] = useState<string | null>(null);

  async function call(method: string, body: object, id: string) {
    setBusy(id);
    const res = await fetch(`/api/invitations/${slug}/wishes`, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, ...body }) });
    const json = await res.json();
    setBusy(null);
    if (res.ok) onWishes(json.wishes);
  }

  const pending = wishes.filter((w) => !w.approved);
  const approved = wishes.filter((w) => w.approved);

  const Item = ({ w }: { w: Wish }) => (
    <div className="flex items-start justify-between gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm">
      <div className="min-w-0">
        <div className="font-medium text-white">{w.name}</div>
        <div dir="auto" className="text-white/65">{w.text}</div>
      </div>
      <div className="flex shrink-0 gap-1.5">
        <button
          disabled={busy === w.id}
          onClick={() => call("PATCH", { id: w.id, approved: !w.approved }, w.id)}
          className={`rounded-lg px-2.5 py-1.5 text-xs ${w.approved ? "bg-white/5 text-white/80" : "bg-emerald-500/20 text-emerald-200"}`}
        >
          {w.approved ? t("Hide", "چھپائیں") : t("Approve", "منظور کریں")}
        </button>
        <button disabled={busy === w.id} onClick={() => call("DELETE", { id: w.id }, w.id)} className="rounded-lg bg-red-500/10 px-2.5 py-1.5 text-xs text-red-300">
          ✕
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="glass rounded-2xl p-5">
        <div className="mb-1 font-semibold text-white">{t("Waiting for approval", "منظوری کے منتظر")} ({pending.length})</div>
        <p className="mb-3 text-xs text-white/50">{t("Guests' duas and wishes appear on your invitation only after you approve them.", "مہمانوں کی دعائیں آپ کی منظوری کے بعد ہی کارڈ پر نظر آئیں گی۔")}</p>
        {pending.length === 0 ? <p className="text-sm text-white/45">{t("Nothing new.", "کوئی نئی دعا نہیں۔")}</p> : <div className="space-y-2">{[...pending].reverse().map((w) => <Item key={w.id} w={w} />)}</div>}
      </div>
      <div className="glass rounded-2xl p-5">
        <div className="mb-3 font-semibold text-white">{t("Shown on invitation", "کارڈ پر نظر آنے والی")} ({approved.length})</div>
        {approved.length === 0 ? <p className="text-sm text-white/45">{t("No approved wishes yet.", "ابھی کوئی منظور شدہ دعا نہیں۔")}</p> : <div className="space-y-2">{[...approved].reverse().map((w) => <Item key={w.id} w={w} />)}</div>}
      </div>
    </div>
  );
}
