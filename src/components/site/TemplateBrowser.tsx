"use client";

import { useMemo, useState } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { catName, word } from "@/lib/i18n";
import { TEMPLATE_STYLES, type Category, type Template } from "@/lib/types";
import { TemplateTile } from "./TemplateTile";

const STYLES = ["all", ...TEMPLATE_STYLES];

export function TemplateBrowser({ templates, categories, currency }: { templates: Template[]; categories: Category[]; currency: string }) {
  const { lang, t } = useLang();
  const [cat, setCat] = useState("all");
  const [style, setStyle] = useState("all");
  const [price, setPrice] = useState<"all" | "free" | "premium">("all");
  const [q, setQ] = useState("");
  const catById = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);

  const list = templates.filter(
    (t) =>
      t.categoryIds.some((id) => catById[id]) &&
      (cat === "all" || t.categoryIds.includes(cat)) &&
      (style === "all" || t.style === style) &&
      (price === "all" || (price === "free" ? t.price === 0 : t.price > 0)) &&
      (!q || t.name.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <>
      <div className="glass mt-10 flex flex-col gap-3 rounded-2xl p-4 md:flex-row md:items-center">
        <input className="input md:max-w-xs" placeholder={t("Search templates…", "ڈیزائن تلاش کریں…")} value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input md:max-w-[200px]" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">{t("All events", "تمام تقریبات")}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.icon} {catName(lang, c)}</option>
          ))}
        </select>
        <select className="input md:max-w-[180px]" value={style} onChange={(e) => setStyle(e.target.value)}>
          {STYLES.map((s) => (
            <option key={s} value={s}>{s === "all" ? t("All styles", "تمام انداز") : lang === "ur" ? word(lang, s) : s[0].toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
        <div className="flex gap-1 rounded-xl bg-white/5 p-1">
          {(["all", "free", "premium"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPrice(p)}
              className={`rounded-lg px-3 py-1.5 text-sm capitalize transition ${price === p ? "bg-gold text-ink" : "text-white/70 hover:text-white"}`}
            >
              {p === "all" ? t("All", "سب") : p === "free" ? t("Free", "مفت") : t("Premium", "پریمیم")}
            </button>
          ))}
        </div>
        <div className="text-sm text-white/50 md:ms-auto">{t(`${list.length} designs`, `${list.length} ڈیزائن`)}</div>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
        {list.map((t) => {
          const c = catById[cat !== "all" ? cat : t.categoryIds.find((id) => catById[id])!];
          return <TemplateTile key={t.id} template={t} category={c} currency={currency} />;
        })}
      </div>
      {list.length === 0 ? <p className="mt-16 text-center text-white/50">{t("No templates match these filters.", "ان فلٹرز سے کوئی ڈیزائن نہیں ملا۔")}</p> : null}
    </>
  );
}
