"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MY_KEY } from "@/components/editor/Editor";
import { useLang } from "@/components/i18n/LangProvider";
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
  const { t } = useLang();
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

const EASE = [0.65, 0, 0.35, 1];
/** Shortest the desktop card gets, so the picture side still looks good. */
const MIN_H = 560;

/**
 * Log in and Create account on one sliding card: the login form sits on the left and the sign-up
 * form on the right, and a picture panel slides across to cover whichever one is not in use.
 * Switching updates the address (/login ⇄ /register) without reloading, so the slide plays.
 * On phones the two forms slide past each other instead.
 */
export function AuthForm({ mode: initialMode, googleConfigured }) {
  const { lang, t } = useLang();
  const params = useSearchParams();
  const pathname = usePathname();
  const [mode, setMode] = useState(initialMode);
  // Only same-site paths: "//evil.com" or "https://…" would send the user to another website after login.
  const asked = params.get("next") ?? "";
  const next = /^\/(?![/\\])/.test(asked) ? asked : "/account";
  const urlErr = params.get("error");
  const login = mode === "login";
  const dir = lang === "ur" ? "rtl" : "ltr";

  // Measure both forms so the card can take the height of the one on show.
  const loginRef = useRef(null);
  const registerRef = useRef(null);
  const [heights, setHeights] = useState({});
  useLayoutEffect(() => {
    const els = { login: loginRef.current, register: registerRef.current };
    const measure = () => setHeights({ login: els.login?.offsetHeight ?? 0, register: els.register?.offsetHeight ?? 0 });
    measure();
    const ro = new ResizeObserver(measure);
    Object.values(els).forEach((el) => el && ro.observe(el));
    return () => ro.disconnect();
  }, []);

  // Back / forward between /login and /register slides too.
  useEffect(() => {
    if (pathname === "/login") setMode("login");
    else if (pathname === "/register") setMode("register");
  }, [pathname]);

  function go(m) {
    if (m === mode) return;
    setMode(m);
    const q = asked ? `?next=${encodeURIComponent(next)}` : "";
    window.history.pushState(null, "", `/${m}${q}`);
    document.title = `${m === "login" ? "Log in" : "Create account"} | Dastak Dai`;
  }

  return (
    <div className="relative px-4 pb-16 pt-28 md:px-6">
      <div className="absolute inset-0 -z-10 bg-aurora" />

      {/* ---------------- desktop & tablet: side by side with a sliding picture ---------------- */}
      {/* The card is as tall as the form on show (login is shorter), and grows or shrinks as it slides. */}
      <motion.div
        dir="ltr"
        className="relative mx-auto hidden max-w-5xl items-start overflow-hidden rounded-[2rem] border border-white/10 bg-snow shadow-[0_40px_90px_-40px_rgba(30,36,23,0.45)] md:grid md:grid-cols-2"
        initial={false}
        animate={heights[mode] ? { height: Math.max(heights[mode], MIN_H) } : {}}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <motion.div ref={loginRef} dir={dir} animate={{ opacity: login ? 1 : 0, x: login ? 0 : -60 }} transition={{ duration: 0.6, ease: EASE, delay: login ? 0.25 : 0 }} style={{ pointerEvents: login ? "auto" : "none" }} aria-hidden={!login}>
          <FormPane mode="login" next={next} urlErr={login ? urlErr : null} googleConfigured={googleConfigured} onSwitch={() => go("register")} />
        </motion.div>
        <motion.div ref={registerRef} dir={dir} animate={{ opacity: login ? 0 : 1, x: login ? 60 : 0 }} transition={{ duration: 0.6, ease: EASE, delay: login ? 0 : 0.25 }} style={{ pointerEvents: login ? "none" : "auto" }} aria-hidden={login}>
          <FormPane mode="register" next={next} urlErr={login ? null : urlErr} googleConfigured={googleConfigured} onSwitch={() => go("login")} />
        </motion.div>

        {/* the picture: on the right while logging in, slides left for sign-up */}
        <motion.div className="absolute inset-y-0 left-0 z-10 w-1/2 overflow-hidden" initial={false} animate={{ x: login ? "100%" : "0%" }} transition={{ duration: 0.9, ease: EASE }}>
          <ArtPanel login={login} onSwitch={() => go(login ? "register" : "login")} dir={dir} />
        </motion.div>
      </motion.div>

      {/* ---------------- phones: one form at a time, sliding ---------------- */}
      <div className="mx-auto max-w-md md:hidden">
        <div className="relative h-36 overflow-hidden rounded-t-3xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/hero/hero-poster.jpg" alt="" className="h-full w-full object-cover object-[72%_50%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2f3d18]/85 via-[#2f3d18]/30 to-transparent" />
          <div dir={dir} className="absolute inset-x-5 bottom-4 text-snow">
            <div className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#e6d9a8]">Dastak Dai · دستک دے</div>
            <div className="mt-1 font-display text-xl">{login ? t("Your invitations are waiting", "آپ کے دعوت نامے منتظر ہیں") : t("Join free in under a minute", "ایک منٹ میں مفت شامل ہوں")}</div>
          </div>
        </div>
        <div className="overflow-hidden rounded-b-3xl bg-snow shadow-[0_30px_60px_-30px_rgba(30,36,23,0.4)]">
          <div dir={dir} className="grid grid-cols-2 border-b border-white/10 text-sm">
            {["login", "register"].map((m) => (
              <button key={m} type="button" onClick={() => go(m)} className={`relative py-3.5 font-medium transition ${mode === m ? "text-gold" : "text-white/50"}`}>
                {m === "login" ? t("Log in", "لاگ ان") : t("Create account", "اکاؤنٹ بنائیں")}
                {mode === m ? <motion.span layoutId="auth-tab" className="absolute inset-x-6 bottom-0 h-0.5 rounded-full bg-gold" /> : null}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mode}
              dir={dir}
              initial={{ opacity: 0, x: login ? -40 : 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: login ? 40 : -40 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <FormPane mode={mode} next={next} urlErr={urlErr} googleConfigured={googleConfigured} onSwitch={() => go(login ? "register" : "login")} compact />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/** The picture side: the site's own cards, a greeting and the button to switch. */
function ArtPanel({ login, onSwitch, dir }) {
  const { t } = useLang();
  return (
    <div className="relative h-full w-full">
      <motion.img
        src="/hero/hero-poster.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        initial={false}
        animate={{ objectPosition: login ? "74% 50%" : "60% 50%", scale: login ? 1.08 : 1.15 }}
        transition={{ duration: 1.1, ease: EASE }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#1f2a0c] via-[#2f3d18]/70 to-[#3b4a1f]/10" />

      <div dir={dir} className="absolute inset-x-0 bottom-0 p-10 text-snow">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={login ? "l" : "r"} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.45, delay: 0.25 }}>
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-[#e6d9a8]">{login ? t("New to Dastak Dai?", "دستک دے پر نئے ہیں؟") : t("One of us already?", "پہلے سے اکاؤنٹ ہے؟")}</div>
            <div className="mt-3 font-display text-4xl leading-tight">
              {login ? t("Your celebration starts with one link", "آپ کی خوشی ایک لنک سے شروع ہوتی ہے") : t("Welcome back to your invitations", "اپنے دعوت ناموں پر واپس خوش آمدید")}
            </div>
            <ul className="mt-5 space-y-2 text-sm text-snow/85">
              {(login
                ? [t("Keep every design and invitation in one place", "ہر ڈیزائن اور دعوت نامہ ایک جگہ"), t("See who's coming to which function", "دیکھیں کون کس فنکشن میں آ رہا ہے"), t("Edit any time, every guest's link updates", "جب چاہیں بدلیں، ہر مہمان کا لنک اپ ڈیٹ")]
                : [t("Pick up where you left off", "جہاں چھوڑا تھا وہیں سے شروع کریں"), t("Your RSVPs and duas are waiting", "آپ کے جوابات اور دعائیں منتظر ہیں"), t("Invitations made on this phone are added for you", "اس فون پر بنے دعوت نامے خود شامل ہو جائیں گے")]
              ).map((x) => (
                <li key={x} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-snow/20 text-[10px]">✓</span>
                  {x}
                </li>
              ))}
            </ul>
            <button type="button" onClick={onSwitch} className="mt-7 rounded-full border border-snow/70 px-7 py-3 text-sm font-semibold text-snow transition hover:bg-snow hover:text-[#3b4a1f]">
              {login ? t("Create an account →", "اکاؤنٹ بنائیں ←") : t("← Log in", "→ لاگ ان کریں")}
            </button>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** One form (log in or create account). Each keeps its own fields. */
function FormPane({ mode, next, urlErr, googleConfigured, onSwitch, compact }) {
  const { t } = useLang();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const reg = mode === "register";
  const id = (n) => `${mode}-${compact ? "m" : "d"}-${n}`;

  const ERR = {
    invalid: t("Wrong email or password.", "ای میل یا پاس ورڈ غلط ہے۔"),
    locked: t("Too many attempts. Please try again in 15 minutes.", "بہت زیادہ کوششیں۔ 15 منٹ بعد دوبارہ کوشش کریں۔"),
    google: t("This account uses Google login, use the Google button.", "یہ اکاؤنٹ گوگل سے بنا ہے، گوگل بٹن استعمال کریں۔"),
    exists: t("An account with this email already exists. Please log in.", "اس ای میل سے اکاؤنٹ پہلے سے موجود ہے۔ لاگ ان کریں۔"),
    email: t("Please enter a valid email.", "درست ای میل لکھیں۔"),
    password: t("Password must be at least 6 characters.", "پاس ورڈ کم از کم 6 حروف کا ہو۔"),
    name: t("Please enter your name.", "اپنا نام لکھیں۔"),
    google_not_configured: t("Google login is not set up yet.", "گوگل لاگ ان ابھی سیٹ نہیں ہوا۔"),
    google_cancelled: t("Google login was cancelled.", "گوگل لاگ ان منسوخ ہو گیا۔"),
    google_state: t("Google login expired, please try again.", "گوگل لاگ ان کا وقت ختم ہو گیا، دوبارہ کوشش کریں۔"),
    google_failed: t("Google login failed, please try again.", "گوگل لاگ ان ناکام، دوبارہ کوشش کریں۔"),
  };

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const res = await fetch(`/api/account/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reg ? { name, email, phone, password } : { email, password }),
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

  const shown = err || (urlErr && ERR[urlErr]);

  return (
    <div className={`flex flex-col ${compact ? "p-6" : "px-12 py-12"}`}>
      {!compact ? (
        <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
          <span className="h-px w-8 bg-gold/50" />
          {reg ? t("Create account", "اکاؤنٹ بنائیں") : t("Log in", "لاگ ان")}
        </div>
      ) : null}
      <h1 className="font-display text-3xl text-white md:text-[2.4rem] md:leading-tight">{reg ? t("Create your account", "اپنا اکاؤنٹ بنائیں") : t("Welcome back", "خوش آمدید")}</h1>
      <p className="mt-2 text-sm text-white/55">
        {reg ? t("Free to join. Keep your designs, invitations and RSVPs together.", "مفت اکاؤنٹ۔ اپنے ڈیزائن، دعوت نامے اور جوابات ایک جگہ رکھیں۔") : t("Log in to edit your invitations and see who's coming.", "اپنے دعوت نامے بدلنے اور مہمانوں کے جواب دیکھنے کے لیے لاگ ان کریں۔")}
      </p>

      <form onSubmit={submit} className="mt-6 space-y-3.5">
        {reg ? (
          <div>
            <label htmlFor={id(1)} className="label">{t("Your name", "آپ کا نام")}</label>
            <IconInput id={id(1)} icon="user" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder={t("e.g. Ayesha Khan", "مثلاً عائشہ خان")} />
          </div>
        ) : null}
        <div>
          <label htmlFor={id(2)} className="label">{t("Email", "ای میل")}</label>
          <IconInput id={id(2)} icon="email" dir="ltr" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" />
        </div>
        {reg ? (
          <div>
            <label htmlFor={id(3)} className="label">{t("WhatsApp number (optional)", "واٹس ایپ نمبر (اختیاری)")}</label>
            <IconInput id={id(3)} icon="phone" dir="ltr" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03xx xxxxxxx" autoComplete="tel" />
          </div>
        ) : null}
        <div>
          <label htmlFor={id(4)} className="label">{t("Password", "پاس ورڈ")}</label>
          <IconInput
            id={id(4)}
            icon="lock"
            dir="ltr"
            type="password"
            placeholder={reg ? t("At least 6 characters", "کم از کم 6 حروف") : "••••••••"}
            showLabel={t("Show password", "پاس ورڈ دکھائیں")}
            hideLabel={t("Hide password", "پاس ورڈ چھپائیں")}
            required
            minLength={reg ? 6 : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={reg ? "new-password" : "current-password"}
          />
        </div>
        {shown ? <p className="rounded-xl bg-red-500/15 px-4 py-2 text-sm text-red-200">{shown}</p> : null}
        <button disabled={busy} className="btn-gold w-full rounded-xl py-3 disabled:opacity-60">
          {busy ? t("Please wait…", "انتظار کریں…") : reg ? t("Create account", "اکاؤنٹ بنائیں") : t("Log in", "لاگ ان")}
        </button>
      </form>

      {/* Google comes last, under the email form. */}
      <div className="my-5 flex items-center gap-3 text-xs text-white/40">
        <span className="h-px flex-1 bg-white/10" /> {t("or", "یا")} <span className="h-px flex-1 bg-white/10" />
      </div>
      <GoogleButton next={next} configured={googleConfigured} />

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

      {/* On desktop the picture panel holds the switch button. */}
      <p className={`mt-5 text-center text-sm text-white/55 ${compact ? "" : "hidden"}`}>
        {reg ? t("Already have an account?", "پہلے سے اکاؤنٹ ہے؟") : t("New here?", "نئے ہیں؟")}{" "}
        <button type="button" onClick={onSwitch} className="font-medium text-gold underline underline-offset-2">
          {reg ? t("Log in", "لاگ ان کریں") : t("Create an account", "اکاؤنٹ بنائیں")}
        </button>
      </p>
    </div>
  );
}
