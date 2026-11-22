"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/LangProvider";
import { Stars } from "./Stars";

const blank = { name: "", city: "", event: "", rating: 5, text: "", website: "" };

export function ReviewForm() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState(blank);
  const [state, setState] = useState("idle"); // idle | sending | done | error
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const errors = {
    name: t("Please enter your name.", "براہ کرم اپنا نام لکھیں۔"),
    text: t("Please write at least a sentence.", "براہ کرم کم از کم ایک جملہ لکھیں۔"),
    limit: t("You already have reviews waiting for approval.", "آپ کی آراء پہلے ہی منظوری کی منتظر ہیں۔"),
  };

  async function submit(e) {
    e.preventDefault();
    setState("sending");
    setErr("");
    try {
      const res = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error);
      setState("done");
      setF(blank);
    } catch (e2) {
      setErr(errors[e2.message] ?? t("Could not send. Please try again.", "بھیجا نہیں جا سکا۔ دوبارہ کوشش کریں۔"));
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="glass mx-auto max-w-2xl rounded-2xl p-6 text-center text-white/75">
        <div className="text-3xl">💛</div>
        <p className="mt-2">{t("Thank you! Your review will appear here once our team approves it.", "شکریہ! ہماری ٹیم کی منظوری کے بعد آپ کی رائے یہاں نظر آئے گی۔")}</p>
      </div>
    );
  }

  if (!open) {
    return (
      <div className="text-center">
        <button onClick={() => setOpen(true)} className="btn-ghost rounded-full px-7 py-3 text-sm text-white">
          ✍️ {t("Write a review", "اپنی رائے لکھیں")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="glass mx-auto max-w-2xl space-y-4 rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <div className="font-semibold text-white">{t("Share your experience", "اپنا تجربہ بتائیں")}</div>
        <Stars value={f.rating} onChange={(rating) => setF({ ...f, rating })} size="text-2xl" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <input className="input" required maxLength={60} placeholder={t("Your name *", "آپ کا نام *")} value={f.name} onChange={set("name")} />
        <input className="input" maxLength={60} placeholder={t("City", "شہر")} value={f.city} onChange={set("city")} />
        <input className="input" maxLength={60} placeholder={t("Event (e.g. Wedding)", "تقریب (مثلاً شادی)")} value={f.event} onChange={set("event")} />
      </div>
      <textarea dir="auto" className="input" required minLength={10} maxLength={800} rows={4} placeholder={t("How was your invitation? What did your guests say?", "آپ کا کارڈ کیسا رہا؟ مہمانوں نے کیا کہا؟")} value={f.text} onChange={set("text")} />
      {/* Honeypot for bots — hidden from people and screen readers. */}
      <input className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set("website")} />
      {err ? <p className="text-sm text-red-300">{err}</p> : null}
      <div className="flex flex-wrap items-center gap-3">
        <button disabled={state === "sending"} className="btn-gold rounded-full px-7 py-3 text-sm disabled:opacity-60">
          {state === "sending" ? t("Sending…", "بھیجا جا رہا ہے…") : t("Submit review", "رائے بھیجیں")}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="text-sm text-white/50 hover:text-white">{t("Cancel", "منسوخ")}</button>
        <span className="text-xs text-white/40">{t("Reviews are shown after approval.", "رائے منظوری کے بعد دکھائی جاتی ہے۔")}</span>
      </div>
    </form>
  );
}
