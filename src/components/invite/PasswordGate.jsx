"use client";

import { useRouter } from "next/navigation";
import { LineIcon } from "./LineIcon";
import { useState } from "react";
import { Icon } from "@/components/ui/IconInput";
import { makeT } from "@/lib/i18n";

export function PasswordGate({ slug, p, names, lang = "en" }) {
  const t = makeT(lang);
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const res = await fetch(`/api/invitations/${slug}/unlock`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      if (res.ok) router.refresh();
      else if (res.status === 429) setErr(t("Too many tries. Please wait a few minutes.", "بہت زیادہ کوششیں۔ چند منٹ انتظار کریں۔"));
      else setErr(t("That password isn't right. Please check with the family.", "پاس ورڈ درست نہیں۔ براہ کرم خاندان سے معلوم کریں۔"));
    } catch {
      setErr(t("No connection. Please try again.", "انٹرنیٹ دستیاب نہیں۔ دوبارہ کوشش کریں۔"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div lang={lang} dir={lang === "ur" ? "rtl" : "ltr"} className="native-colors grid min-h-screen place-items-center px-5" style={{ background: `radial-gradient(100% 70% at 50% 0%, ${p.bg2}, ${p.bg} 70%)`, color: p.text }}>
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl p-8 text-center" style={{ background: `${p.bg2}88`, border: `1px solid ${p.primary}44` }}>
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, ${p.bg2}, ${p.bg})`, border: `1px solid ${p.primary}88`, boxShadow: `0 0 24px ${p.primary}55`, color: p.primary }}>
          <LineIcon name="lock" className="h-8 w-8" />
        </div>
        <div className="mt-3 text-xs uppercase tracking-[0.35em]" style={{ color: p.primary }}>{t("Private invitation", "نجی دعوت نامہ")}</div>
        {names ? <div className="mt-2 font-[family-name:var(--font-script)] text-3xl" style={{ color: p.primary }}>{names}</div> : null}
        <p className="mt-3 text-sm opacity-80">{t("Please enter the password shared by the family.", "خاندان کا بتایا ہوا پاس ورڈ لکھیں۔")}</p>
        <div className="relative mt-5" dir="ltr">
          <span className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center" style={{ color: p.primary }}>
            <Icon name="lock" />
          </span>
          <input
            autoFocus
            type={show ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            aria-label={t("Invitation password", "دعوت نامے کا پاس ورڈ")}
            className="w-full rounded-xl px-11 py-3 text-center outline-none"
            style={{ background: `${p.bg}aa`, border: `1px solid ${p.primary}55`, color: p.text }}
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? t("Hide password", "پاس ورڈ چھپائیں") : t("Show password", "پاس ورڈ دکھائیں")}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center opacity-70 hover:opacity-100"
            style={{ color: p.primary }}
          >
            <Icon name={show ? "eyeOff" : "eye"} />
          </button>
        </div>
        {err ? <p className="mt-2 text-sm text-red-400">{err}</p> : null}
        <button disabled={busy || !password} className="mt-4 w-full rounded-xl py-3 font-semibold disabled:opacity-60" style={{ background: p.primary, color: p.bg }}>
          {busy ? t("Checking…", "جانچ ہو رہی ہے…") : t("Open invitation", "دعوت نامہ کھولیں")}
        </button>
      </form>
    </div>
  );
}
