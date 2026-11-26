"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/LangProvider";

const blank = { name: "", email: "", phone: "", subject: "", message: "", website: "" };

export function ContactForm() {
  const t = useT();
  const [f, setF] = useState(blank);
  const [state, setState] = useState("idle"); // idle | sending | done | error
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const errors = {
    name: t("Please enter your name.", "براہ کرم اپنا نام لکھیں۔"),
    reach: t("Please give an email or phone number so we can reply.", "جواب کے لیے ای میل یا فون نمبر لکھیں۔"),
    email: t("That email address doesn't look right.", "ای میل درست نہیں لگ رہی۔"),
    message: t("Please write your message.", "براہ کرم اپنا پیغام لکھیں۔"),
  };

  async function submit(e) {
    e.preventDefault();
    if (!f.email.trim() && !f.phone.trim()) {
      setErr(errors.reach);
      setState("error");
      return;
    }
    setState("sending");
    setErr("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error);
      setState("done");
      setF(blank);
    } catch (e2) {
      setErr(errors[e2.message] ?? t("Could not send. Please try again or message us on WhatsApp.", "پیغام نہیں بھیجا جا سکا۔ دوبارہ کوشش کریں یا واٹس ایپ کریں۔"));
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="grid h-full place-items-center rounded-3xl border border-white/10 bg-snow p-10 text-center shadow-[0_30px_60px_-40px_rgba(30,36,23,0.55)]">
        <div>
          <div className="text-5xl">✅</div>
          <div className="mt-4 font-display text-2xl text-white">{t("Message sent!", "پیغام بھیج دیا گیا!")}</div>
          <p className="mt-2 text-sm text-white/60">{t("Thank you — we'll get back to you soon.", "شکریہ — ہم جلد آپ سے رابطہ کریں گے۔")}</p>
          <button onClick={() => setState("idle")} className="btn-ghost mt-6 rounded-full px-6 py-2.5 text-sm text-white">{t("Send another", "ایک اور پیغام")}</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-3xl border border-white/10 bg-snow p-6 shadow-[0_30px_60px_-40px_rgba(30,36,23,0.55)] md:p-10">
      <div className="mb-2 flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold/10 text-gold">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" />
          </svg>
        </span>
        <div>
          <div className="font-display text-3xl text-white">{t("Send us a message", "ہمیں پیغام بھیجیں")}</div>
          <p className="mt-1 text-sm text-white/55">{t("Tell us about your event. We usually reply within an hour.", "اپنی تقریب کے بارے میں بتائیں۔ ہم عموماً ایک گھنٹے میں جواب دیتے ہیں۔")}</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-field-1" className="label">{t("Your name *", "آپ کا نام *")}</label>
          <input id="contact-field-1" className="input" required maxLength={80} value={f.name} onChange={set("name")} />
        </div>
        <div>
          <label htmlFor="contact-field-2" className="label">{t("Subject", "موضوع")}</label>
          <input id="contact-field-2" className="input" maxLength={120} placeholder={t("e.g. Custom wedding card", "مثلاً اپنی پسند کا شادی کارڈ")} value={f.subject} onChange={set("subject")} />
        </div>
        <div>
          <label htmlFor="contact-field-3" className="label">{t("Email", "ای میل")}</label>
          <input id="contact-field-3" className="input" type="email" maxLength={120} value={f.email} onChange={set("email")} />
        </div>
        <div>
          <label htmlFor="contact-field-4" className="label">{t("Phone / WhatsApp", "فون / واٹس ایپ")}</label>
          <input id="contact-field-4" className="input" type="tel" maxLength={30} placeholder="03xx xxxxxxx" value={f.phone} onChange={set("phone")} />
        </div>
      </div>
      <div>
        <label htmlFor="contact-field-5" className="label">{t("Message *", "پیغام *")}</label>
        <textarea id="contact-field-5" dir="auto" className="input" required minLength={5} maxLength={2000} rows={5} value={f.message} onChange={set("message")} />
      </div>
      <input className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set("website")} />
      {err ? <p className="text-sm text-red-300">{err}</p> : null}
      <button disabled={state === "sending"} className="btn-gold w-full rounded-full py-3.5 text-sm disabled:opacity-60 sm:w-auto sm:px-10">
        {state === "sending" ? t("Sending…", "بھیجا جا رہا ہے…") : t("Send message", "پیغام بھیجیں")}
      </button>
    </form>
  );
}
