"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { MY_KEY } from "@/components/editor/Editor";
import { useT } from "@/components/i18n/LangProvider";
import { IconInput } from "@/components/ui/IconInput";

/** Adds invitations created on this device to the freshly logged-in account. */
export async function claimDeviceInvitations() {
  try {
    const list = JSON.parse(localStorage.getItem(MY_KEY) || "[]");
    if (!list.length) return;
    await fetch("/api/account/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: list.map((i) => ({ slug: i.slug, token: i.token })) }),
    });
  } catch {}
}

export function GoogleButton({ next, configured }) {
  const t = useT();
  return (
    <div>
      <a
        href={`/api/auth/google?next=${encodeURIComponent(next)}`}
        aria-disabled={!configured}
        className={`flex w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-snow px-4 py-3 font-medium text-gray-800 transition hover:bg-gray-100 ${configured ? "" : "pointer-events-none opacity-50"}`}
      >
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden>
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        {t("Continue with Google", "گوگل کے ساتھ جاری رکھیں")}
      </a>
      {!configured ? <p className="mt-2 text-center text-xs text-white/40">{t("Google login is not set up yet.", "گوگل لاگ ان ابھی سیٹ نہیں ہوا۔")}</p> : null}
    </div>
  );
}

export function AuthForm({ mode, googleConfigured }) {
  const t = useT();
  const router = useRouter();
  const params = useSearchParams();
  // Only same-site paths: "//evil.com" or "https://…" would send the user to another website after login.
  const asked = params.get("next") ?? "";
  const next = /^\/(?![/\\])/.test(asked) ? asked : "/account";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const ERR = {
    invalid: t("Wrong email or password.", "ای میل یا پاس ورڈ غلط ہے۔"),
    locked: t("Too many attempts. Please try again in 15 minutes.", "بہت زیادہ کوششیں۔ 15 منٹ بعد دوبارہ کوشش کریں۔"),
    google: t("This account uses Google login — use the Google button.", "یہ اکاؤنٹ گوگل سے بنا ہے — گوگل بٹن استعمال کریں۔"),
    exists: t("An account with this email already exists. Please log in.", "اس ای میل سے اکاؤنٹ پہلے سے موجود ہے۔ لاگ ان کریں۔"),
    email: t("Please enter a valid email.", "درست ای میل لکھیں۔"),
    password: t("Password must be at least 6 characters.", "پاس ورڈ کم از کم 6 حروف کا ہو۔"),
    name: t("Please enter your name.", "اپنا نام لکھیں۔"),
    google_not_configured: t("Google login is not set up yet.", "گوگل لاگ ان ابھی سیٹ نہیں ہوا۔"),
    google_cancelled: t("Google login was cancelled.", "گوگل لاگ ان منسوخ ہو گیا۔"),
    google_state: t("Google login expired — please try again.", "گوگل لاگ ان کا وقت ختم ہو گیا — دوبارہ کوشش کریں۔"),
    google_failed: t("Google login failed — please try again.", "گوگل لاگ ان ناکام — دوبارہ کوشش کریں۔"),
  };
  const urlErr = params.get("error");

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const res = await fetch(`/api/account/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mode === "register" ? { name, email, phone, password } : { email, password }),
    });
    if (res.ok) {
      await claimDeviceInvitations();
      router.push(next);
      router.refresh();
    } else {
      const code = (await res.json().catch(() => ({}))).error;
      setErr(ERR[code] ?? t("Something went wrong.", "کچھ غلط ہو گیا۔"));
      setBusy(false);
    }
  }

  return (
    <div className="relative mx-auto max-w-md px-5 pb-16 pt-32">
      <div className="absolute inset-0 -z-10 bg-aurora" />
      <div className="glass rounded-3xl p-8">
        <h1 className="font-display text-3xl text-white">
          {mode === "login" ? t("Welcome back", "خوش آمدید") : t("Create your account", "اپنا اکاؤنٹ بنائیں")}
        </h1>
        <p className="mt-1 text-sm text-white/55">
          {t("See your designs, edit invitations and track RSVPs in one place.", "اپنے ڈیزائن دیکھیں، دعوت نامے بدلیں اور جوابات ایک جگہ دیکھیں۔")}
        </p>

        <div className="mt-6">
          <GoogleButton next={next} configured={googleConfigured} />
        </div>
        <div className="my-6 flex items-center gap-3 text-xs text-white/40">
          <span className="h-px flex-1 bg-white/10" /> {t("or with email", "یا ای میل سے")} <span className="h-px flex-1 bg-white/10" />
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === "register" ? (
            <div>
              <label htmlFor="auth-field-1" className="label">{t("Your name", "آپ کا نام")}</label>
              <IconInput id="auth-field-1" icon="user" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder={t("e.g. Ayesha Khan", "مثلاً عائشہ خان")} />
            </div>
          ) : null}
          <div>
            <label htmlFor="auth-field-2" className="label">{t("Email", "ای میل")}</label>
            <IconInput id="auth-field-2" icon="email" dir="ltr" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" />
          </div>
          {mode === "register" ? (
            <div>
              <label htmlFor="auth-field-3" className="label">{t("WhatsApp number (optional)", "واٹس ایپ نمبر (اختیاری)")}</label>
              <IconInput id="auth-field-3" icon="phone" dir="ltr" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03xx xxxxxxx" autoComplete="tel" />
            </div>
          ) : null}
          <div>
            <label htmlFor="auth-field-4" className="label">{t("Password", "پاس ورڈ")}</label>
            <IconInput id="auth-field-4"
              icon="lock"
              dir="ltr"
              type="password"
              placeholder={mode === "register" ? t("At least 6 characters", "کم از کم 6 حروف") : "••••••••"}
              showLabel={t("Show password", "پاس ورڈ دکھائیں")}
              hideLabel={t("Hide password", "پاس ورڈ چھپائیں")}
              required
              minLength={mode === "register" ? 6 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
            />
          </div>
          {err || (urlErr && ERR[urlErr]) ? <p className="rounded-xl bg-red-500/15 px-4 py-2 text-sm text-red-200">{err || ERR[urlErr]}</p> : null}
          <button disabled={busy} className="btn-gold w-full rounded-xl py-3 disabled:opacity-60">
            {busy ? t("Please wait…", "انتظار کریں…") : mode === "login" ? t("Log in", "لاگ ان") : t("Create account", "اکاؤنٹ بنائیں")}
          </button>
        </form>

        {/* Covers both the Google button and the email form. Opens in a new tab so the form isn't lost. */}
        <p className="mt-4 text-center text-xs text-white/45">
          {t("By continuing you agree to our ", "جاری رکھ کر آپ ہماری ")}
          <Link href="/terms" target="_blank" className="text-white/70 underline decoration-white/25 underline-offset-2 hover:text-gold">
            {t("Terms & Conditions", "شرائط و ضوابط")}
          </Link>
          {t(" and ", " اور ")}
          <Link href="/privacy" target="_blank" className="text-white/70 underline decoration-white/25 underline-offset-2 hover:text-gold">
            {t("Privacy Policy", "پرائیویسی پالیسی")}
          </Link>
          {t(".", " سے اتفاق کرتے ہیں۔")}
        </p>

        <p className="mt-6 text-center text-sm text-white/55">
          {mode === "login" ? (
            <>
              {t("New here?", "نئے ہیں؟")}{" "}
              <Link href={`/register?next=${encodeURIComponent(next)}`} className="text-gold underline">
                {t("Create an account", "اکاؤنٹ بنائیں")}
              </Link>
            </>
          ) : (
            <>
              {t("Already have an account?", "پہلے سے اکاؤنٹ ہے؟")}{" "}
              <Link href={`/login?next=${encodeURIComponent(next)}`} className="text-gold underline">
                {t("Log in", "لاگ ان کریں")}
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
