"use client";

import Link from "next/link";
import { InvitationCard } from "@/components/card/InvitationCard";
import { useLang } from "@/components/i18n/LangProvider";
import { catName } from "@/lib/i18n";
import { defaultData } from "@/lib/utils";

/**
 * The main events as large tiles, each showing one of its real card designs peeking out of the
 * tile. `items`: [{ category, template, count }].
 */
export function FeaturedEvents({ items }) {
  const { lang, t } = useLang();
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
      {items.map(({ category, template, count }, i) => (
        <Link
          key={category.id}
          href={`/categories/${category.slug}`}
          className="group relative block aspect-[4/5] overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-2 transition duration-500 hover:-translate-y-1 hover:border-gold/40 hover:shadow-[0_24px_50px_-28px_rgba(30,36,23,0.45)]"
        >
          <div
            className={`absolute left-1/2 top-[9%] w-[66%] -translate-x-1/2 transition duration-700 group-hover:-translate-y-2 group-hover:rotate-0 ${i % 2 ? "rotate-[3deg]" : "-rotate-[3deg]"}`}
          >
            <div className="overflow-hidden rounded-lg shadow-[0_18px_40px_-18px_rgba(30,36,23,0.5)]">
              <InvitationCard template={template} data={defaultData(category)} />
            </div>
          </div>
          {/* The card fades into the tile, under the event name. */}
          <div className="absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-ink-2 via-ink-2/95 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-6">
            <div className="min-w-0">
              <div className="font-display text-lg leading-tight text-white sm:text-2xl">{catName(lang, category)}</div>
              <div className="mt-0.5 text-xs text-white/55 sm:text-sm">{t(`${count} designs`, `${count} ڈیزائن`)}</div>
            </div>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gold/30 text-gold transition group-hover:bg-gold group-hover:text-ink">
              {lang === "ur" ? "←" : "→"}
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
