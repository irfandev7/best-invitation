"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { useShowMore } from "@/components/site/useShowMore";
import { pick } from "@/lib/headerFooter";
import { lowestUnitPrice, money } from "@/lib/print";
import { artOf, PALETTES, shapesFor } from "@/lib/printArt";
import { findCategory, unitPlural } from "@/lib/printCategories";
import { cn } from "@/lib/utils";
import { DesignPreview } from "./DesignPreview";
import { ProductArt } from "./ProductArt";

/** Units of a product's category, e.g. { one: "card", many: "cards", ur: "کارڈ" }. */
export function unitsOf(categories, kind) {
  const c = findCategory(categories, kind);
  const unit = c?.unit || "piece";
  return { one: unit, many: unitPlural(unit, 2), ur: c?.unitUr || "عدد" };
}

/** A category's designs with style / colour filters and search (category tabs appear when it shows several). */
export function PrintCatalog({ products, categories, currency }) {
  const { lang, t } = useLang();
  const kinds = categories.filter((c) => products.some((p) => p.kind === c.id));
  const single = kinds.length === 1;
  const [kind, setKind] = useState(single ? kinds[0].id : "all");
  const [shape, setShape] = useState("all");
  const [palette, setPalette] = useState("all");
  const [q, setQ] = useState("");
  const [preview, setPreview] = useState(null);

  const withArt = useMemo(() => products.map((p) => ({ ...p, a: p.image || p.media ? null : artOf(p) })), [products]);
  const shapes = kind === "all" ? [] : Object.entries(shapesFor(kind)).filter(([k]) => withArt.some((p) => p.kind === kind && p.a?.shape === k));
  const palettes = Object.entries(PALETTES).filter(([k]) => withArt.some((p) => (kind === "all" || p.kind === kind) && p.a?.palette === k));

  const list = withArt.filter(
    (p) =>
      (kind === "all" || p.kind === kind) &&
      (shape === "all" || p.a?.shape === shape) &&
      (palette === "all" || p.a?.palette === palette) &&
      (!q || `${p.name} ${p.nameUr} ${p.description}`.toLowerCase().includes(q.toLowerCase())),
  );
  const { visible, more, sentinel, showMore } = useShowMore(list, 12, `${kind}|${shape}|${palette}|${q}`);

  const chip = (on) => cn("whitespace-nowrap rounded-full px-4 py-2 text-sm transition", on ? "bg-gold font-semibold text-snow shadow-sm" : "bg-snow text-white/70 ring-1 ring-white/10 hover:text-white");

  return (
    <div>
      <div className="glass sticky top-20 z-30 space-y-3 rounded-3xl p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          {!single ? (
            <div className="flex gap-1 overflow-x-auto rounded-full bg-ink-2 p-1">
              {[{ id: "all" }, ...kinds].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => { setKind(c.id); setShape("all"); setPalette("all"); }}
                  className={cn("whitespace-nowrap rounded-full px-4 py-1.5 text-sm transition", kind === c.id ? "bg-gold font-semibold text-snow" : "text-white/65 hover:text-white")}
                >
                  {c.id === "all" ? t("All", "سب") : pick(lang, c.name, c.nameUr)}
                </button>
              ))}
            </div>
          ) : null}
          <input className="input md:max-w-xs" placeholder={t("Search designs…", "ڈیزائن تلاش کریں…")} value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="text-sm text-white/50 md:ms-auto">{t(`${list.length} designs`, `${list.length} ڈیزائن`)}</div>
        </div>

        {palettes.length > 1 ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="me-1 text-xs text-white/45">{t("Colour", "رنگ")}</span>
            <button type="button" onClick={() => setPalette("all")} className={cn("rounded-full px-3 py-1 text-xs", palette === "all" ? "bg-gold text-snow" : "bg-white/5 text-white/65")}>{t("All", "سب")}</button>
            {palettes.map(([k, p]) => (
              <button
                key={k}
                type="button"
                title={pick(lang, p.name, p.ur)}
                aria-label={p.name}
                aria-pressed={palette === k}
                onClick={() => setPalette(palette === k ? "all" : k)}
                className={cn("h-7 w-7 rounded-full ring-offset-2 transition", palette === k ? "ring-2 ring-gold" : "ring-1 ring-white/15 hover:scale-110")}
                style={{ background: `linear-gradient(135deg, ${p.base} 55%, ${p.foil} 55%)` }}
              />
            ))}
          </div>
        ) : null}
      </div>

      {shapes.length > 1 ? (
        <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
          <button type="button" onClick={() => setShape("all")} className={chip(shape === "all")}>{t("All styles", "تمام انداز")}</button>
          {shapes.map(([k, s]) => (
            <button key={k} type="button" onClick={() => setShape(k)} className={chip(shape === k)}>{pick(lang, s.name, s.ur)}</button>
          ))}
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => <ProductCard key={p.id} p={p} units={unitsOf(categories, p.kind)} currency={currency} onPreview={() => setPreview(p)} />)}
      </div>
      {list.length === 0 ? <p className="py-16 text-center text-white/50">{t("No designs match these filters.", "ان فلٹرز سے کوئی ڈیزائن نہیں ملا۔")}</p> : null}
      {more ? (
        <div ref={sentinel} className="mt-8 text-center">
          <button type="button" onClick={showMore} className="btn-ghost rounded-full px-6 py-2.5 text-sm text-white">{t("Show more", "مزید دکھائیں")}</button>
        </div>
      ) : null}
      {preview ? (
        <DesignPreview
          product={preview}
          onClose={() => setPreview(null)}
          action={<Link href={`/print/order?product=${preview.id}`} className="btn-gold rounded-full px-5 py-2 text-sm">{t("Order this", "یہ آرڈر کریں")}</Link>}
        />
      ) : null}
    </div>
  );
}

function ProductCard({ p, units, currency, onPreview }) {
  const { lang, t } = useLang();
  const min = p.minQty.toLocaleString("en-US");
  return (
    <article className="glass group flex flex-col overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(30,36,23,0.35)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-2">
        <Link href={`/print/order?product=${p.id}`} className="block h-full w-full" aria-label={pick(lang, p.name, p.nameUr)}>
          <ProductArt product={p} className="transition duration-500 group-hover:scale-105" />
        </Link>
        <span className="absolute start-3 top-3 rounded-full bg-snow/90 px-3 py-1 text-[11px] font-semibold text-gold shadow-sm backdrop-blur">
          {t(`Min. ${min} ${unitPlural(units.one, p.minQty)}`, `کم از کم ${min} ${units.ur}`)}
        </span>
        <span className="absolute end-3 top-3 rounded-full bg-snow/90 px-3 py-1 text-[11px] font-medium text-white/75 shadow-sm backdrop-blur">⏱ {t(`${p.deliveryDays} days`, `${p.deliveryDays} دن`)}</span>
        <button
          type="button"
          onClick={onPreview}
          className="absolute bottom-2.5 start-2.5 rounded-full bg-snow/90 px-3 py-1 text-[11px] font-semibold text-white shadow-sm backdrop-blur transition hover:bg-snow sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
        >
          👁 {t("Preview", "دیکھیں")}
        </button>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-semibold leading-snug text-white">{pick(lang, p.name, p.nameUr)}</h3>
        {p.description ? <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-white/55">{pick(lang, p.description, p.descriptionUr)}</p> : null}
        {p.tiers.length ? (
          <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
            <span className="rounded-full bg-ink-2 px-2.5 py-1 text-white/65">{p.minQty}+ · {money(p.price, currency)}</span>
            {p.tiers.map((tier) => (
              <span key={tier.minQty} className="rounded-full bg-emerald-300/10 px-2.5 py-1 text-emerald-300">{tier.minQty}+ · {money(tier.price, currency)}</span>
            ))}
          </div>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div className="text-xs text-white/50">
            {t("From", "صرف")} <span className="text-base font-semibold text-white">{money(lowestUnitPrice(p), currency)}</span> / {t(units.one, units.ur)}
          </div>
          <Link href={`/print/order?product=${p.id}`} className="btn-gold rounded-full px-5 py-2.5 text-sm">{t("Order now", "ابھی آرڈر کریں")}</Link>
        </div>
      </div>
    </article>
  );
}
