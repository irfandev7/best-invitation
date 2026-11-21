"use client";

import { useState } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { LANG_LABEL, wordingsFor, type Wording, type WordingLang } from "@/lib/wording";

export function WordingPicker({ categoryId, onApply }: { categoryId: string; onApply: (w: Wording) => void }) {
  const { lang: siteLang, t } = useLang();
  const all = wordingsFor(categoryId);
  const langs = (["en", "ur", "roman"] as WordingLang[]).filter((l) => all.some((w) => w.lang === l));
  const [lang, setLang] = useState<WordingLang>(siteLang === "ur" && langs.includes("ur") ? "ur" : langs[0] ?? "en");
  const [applied, setApplied] = useState<string | null>(null);
  const list = all.filter((w) => w.lang === lang);

  return (
    <div>
      <div className="mb-3 flex gap-1 rounded-xl bg-white/5 p-1">
        {langs.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLang(l)}
            className={`flex-1 rounded-lg px-3 py-1.5 text-sm transition ${lang === l ? "bg-gold font-semibold text-ink" : "text-white/70 hover:text-white"}`}
          >
            {LANG_LABEL[l]}
          </button>
        ))}
      </div>
      <div className="scrollbar-thin grid max-h-72 gap-2 overflow-y-auto pr-1">
        {list.map((w) => (
          <div key={w.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-gold">{w.label}</div>
              <button
                type="button"
                onClick={() => {
                  onApply(w);
                  setApplied(w.id);
                  setTimeout(() => setApplied(null), 1500);
                }}
                className="shrink-0 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-ink"
              >
                {applied === w.id ? t("Applied ✓", "لگ گیا ✓") : t("Use this", "یہ لگائیں")}
              </button>
            </div>
            <div dir={w.lang === "ur" ? "rtl" : undefined} className={`mt-2 text-sm text-white/75 ${w.lang === "ur" ? "font-[family-name:var(--font-urdu)] leading-loose" : ""}`}>
              <span className="text-white">{w.hostLine}</span> — {w.message}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
