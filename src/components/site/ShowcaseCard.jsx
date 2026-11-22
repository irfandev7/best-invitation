"use client";

import { useLang } from "@/components/i18n/LangProvider";
import { word } from "@/lib/i18n";

/** Sample "Guest dashboard" card (Admin → Home showcase). Also used as the admin's live preview. */
export function ShowcaseCard({ s }) {
  const { t, lang } = useLang();
  // Longest bar fills ~99% of the track, so any numbers scale nicely.
  const max = Math.max(1, ...s.functions.map((f) => f.guests)) * 1.01;
  const stats = [
    [s.invited, t("invited", "مدعو"), "text-white"],
    [s.opened, t("opened", "کھولا"), "text-white"],
    [s.toRemind, t("to remind", "یاد دہانی"), "text-gold"],
  ];
  return (
    <div className="glass rounded-3xl p-6 shadow-2xl shadow-violet/20 [transform:rotateY(-8deg)_rotateX(4deg)]">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div dir="auto" className="truncate font-[family-name:var(--font-script)] text-3xl text-gold">{s.names}</div>
          <div className="text-xs text-white/50">{t("Guest dashboard", "مہمانوں کا ڈیش بورڈ")}</div>
        </div>
        {s.live ? (
          <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs text-emerald-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> {t("Live", "لائیو")}
          </span>
        ) : null}
      </div>
      <div className="mt-5 text-sm text-white/60">{t(`${s.familiesReplied} families replied`, `${s.familiesReplied} خاندانوں نے جواب دیا`)}</div>
      <div className="mt-4 space-y-3">
        {s.functions.map((f, i) => (
          <div key={`${f.name}-${i}`}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-white/80">{word(lang, f.name)}</span>
              <span className="font-semibold text-white">{f.guests} {t("guests", "مہمان")}</span>
            </div>
            <div className="h-2.5 rounded-full bg-white/5">
              <div className="h-2.5 rounded-full transition-all duration-500" style={{ width: `${(f.guests / max) * 100}%`, background: f.color }} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs">
        {stats.map(([v, label, color]) => (
          <div key={label} className="rounded-xl bg-white/5 p-3">
            <div className={`text-lg font-semibold ${color}`}>{v}</div>
            <div className="text-white/45">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
