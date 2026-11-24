"use client";

import { useLang } from "@/components/i18n/LangProvider";
import { Reveal } from "./Reveal";
import { TemplateTile } from "./TemplateTile";
import { useShowMore } from "./useShowMore";

/**
 * Template cards, 12 at a time. Every card is a large SVG artwork, so rendering hundreds at once
 * made pages heavy and slow; "View more" adds the next 12.
 * Pass `category` (all cards in one event) or `categoryOf(template)`.
 */
export function TemplateGrid({ templates, category, categoryOf, currency, reveal = false, className = "mt-10" }) {
  const { t } = useLang();
  const { visible, shown, more, showMore } = useShowMore(templates, 12, "", false);

  return (
    <>
      <div className={`grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4 ${className}`}>
        {visible.map((tpl, i) => {
          const tile = <TemplateTile template={tpl} category={category ?? categoryOf(tpl)} currency={currency} />;
          return reveal ? (
            <Reveal key={tpl.id} delay={(i % 4) * 0.07}>
              {tile}
            </Reveal>
          ) : (
            <div key={tpl.id}>{tile}</div>
          );
        })}
      </div>
      {more ? (
        <div className="mt-12 flex flex-col items-center gap-3">
          <button type="button" onClick={showMore} className="btn-gold rounded-full px-8 py-3 text-sm">
            {t("View more", "مزید دیکھیں")}
          </button>
          <div className="text-xs text-white/45">
            {t(`Showing ${shown} of ${templates.length} designs`, `${templates.length} میں سے ${shown} ڈیزائن`)}
          </div>
        </div>
      ) : null}
    </>
  );
}
