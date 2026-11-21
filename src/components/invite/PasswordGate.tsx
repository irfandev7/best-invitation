"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { makeT, type Lang } from "@/lib/i18n";
import type { Palette } from "@/lib/types";

export function PasswordGate({ slug, p, names, lang = "en" }: { slug: string; p: Palette; names: string; lang?: Lang }) {
  const t = makeT(lang);
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const res = await fetch(`/api/invitations/${slug}/unlock`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    setBusy(false);
    if (res.ok) router.refresh();
    else setErr(t("That password isn't right. Please check with the family.", "پاس ورڈ درست نہیں۔ براہ کرم خاندان سے معلوم کریں۔"));
  }

  return (
    <div lang={lang} dir={lang === "ur" ? "rtl" : "ltr"} className="grid min-h-screen place-items-center px-5" style={{ background: `radial-gradient(100% 70% at 50% 0%, ${p.bg2}, ${p.bg} 70%)`, color: p.text }}>
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl p-8 text-center" style={{ background: `${p.bg2}88`, border: `1px solid ${p.primary}44` }}>
        <div className="text-4xl">🔒</div>
        <div className="mt-3 text-xs uppercase tracking-[0.35em]" style={{ color: p.primary }}>{t("Private invitation", "نجی دعوت نامہ")}</div>
        {names ? <div className="mt-2 font-[family-name:var(--font-script)] text-3xl" style={{ color: p.primary }}>{names}</div> : null}
        <p className="mt-3 text-sm opacity-80">{t("Please enter the password shared by the family.", "خاندان کا بتایا ہوا پاس ورڈ لکھیں۔")}</p>
        <input
          autoFocus
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-5 w-full rounded-xl px-4 py-3 text-center outline-none"
          style={{ background: `${p.bg}aa`, border: `1px solid ${p.primary}55`, color: p.text }}
        />
        {err ? <p className="mt-2 text-sm text-red-400">{err}</p> : null}
        <button disabled={busy || !password} className="mt-4 w-full rounded-xl py-3 font-semibold disabled:opacity-60" style={{ background: p.primary, color: p.bg }}>
          {busy ? t("Checking…", "جانچ ہو رہی ہے…") : t("Open invitation", "دعوت نامہ کھولیں")}
        </button>
      </form>
    </div>
  );
}
