"use client";

import Link from "next/link";
import { ChipScroller } from "./ChipScroller";
import { CategoryIcon } from "./CategoryIcon";
import { useState } from "react";
import { useT } from "@/components/i18n/LangProvider";
import { LANG_LABEL, WORDINGS, type WordingLang } from "@/lib/wording";

export function WordingLibrary({ categories }: { categories: { id: string; name: string; icon: string; color?: string }[] }) {
  const t = useT();
  const withWording = categories.filter((c) => WORDINGS.some((w) => w.categoryIds.includes(c.id)));
  const [cat, setCat] = useState(withWording[0]?.id ?? "wedding");
  const [lang, setLang] = useState<WordingLang | "all">("all");
  const [copied, setCopied] = useState<string | null>(null);
  const list = WORDINGS.filter((w) => w.categoryIds.includes(cat) && (lang === "all" || w.lang === lang));

  return (
    <div className="mt-10">
      <ChipScroller>
        {withWording.map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id)}
            data-active={cat === c.id}
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm transition ${cat === c.id ? "btn-gold" : "btn-ghost text-white/75 hover:text-white"}`}
          >
            <CategoryIcon id={c.id} emoji={c.icon} color={c.color ?? "#e7c36a"} className="h-5 w-5" /> {c.name}
          </button>
        ))}
      </ChipScroller>
      <div className="mt-4 flex justify-center">
        <div className="flex gap-1 rounded-xl bg-white/5 p-1">
          {(["all", "en", "ur", "roman"] as const).map((l) => (
            <button key={l} onClick={() => setLang(l)} className={`rounded-lg px-4 py-1.5 text-sm ${lang === l ? "bg-gold font-semibold text-ink" : "text-white/70"}`}>
              {l === "all" ? t("All", "سب") : LANG_LABEL[l]}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {list.map((w) => {
          const text = [w.quote, w.hostLine, w.message].filter(Boolean).join("\n\n");
          const ur = w.lang === "ur";
          return (
            <div key={w.id} className="glass flex flex-col rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gold">{w.label}</span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] text-white/60">{LANG_LABEL[w.lang]}</span>
              </div>
              <div dir={ur ? "rtl" : undefined} className={`mt-4 flex-1 whitespace-pre-line text-white/85 ${ur ? "font-[family-name:var(--font-urdu)] leading-[2.3]" : "leading-relaxed"}`}>
                <div className="text-center text-gold">{w.quote}</div>
                <div className="mt-3 font-semibold text-white">{w.hostLine}</div>
                <div className="mt-1">{w.message}</div>
              </div>
              <div className="mt-5 flex gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(text);
                    setCopied(w.id);
                    setTimeout(() => setCopied(null), 1500);
                  }}
                  className="btn-ghost rounded-full px-4 py-2 text-xs text-white"
                >
                  {copied === w.id ? t("Copied ✓", "کاپی ہو گیا ✓") : t("Copy text", "عبارت کاپی کریں")}
                </button>
                <Link href={`/categories/${cat}`} className="btn-gold rounded-full px-4 py-2 text-xs">
                  {t("Use on a card →", "کارڈ پر لگائیں ←")}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
