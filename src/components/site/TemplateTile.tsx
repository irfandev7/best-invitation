"use client";

import Link from "next/link";
import { useLang } from "@/components/i18n/LangProvider";
import { price, word } from "@/lib/i18n";
import { InvitationCard } from "@/components/card/InvitationCard";
import type { Category, Template } from "@/lib/types";
import { defaultData } from "@/lib/utils";
import { TiltCard } from "./TiltCard";

export function TemplateTile({
  template,
  category,
  currency = "Rs",
}: {
  template: Template;
  category: Category;
  currency?: string;
}) {
  const { lang, t } = useLang();
  const data = defaultData(category);
  return (
    <Link href={`/create/${template.id}?category=${category.slug}`} className="group block">
      <TiltCard max={10}>
        <div className="relative overflow-hidden rounded-2xl card-shadow">
          <InvitationCard template={template} data={data} />
          <div className="absolute inset-0 z-20 flex items-end justify-center bg-gradient-to-t from-black/70 via-black/0 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <span className="btn-gold rounded-full px-5 py-2 text-sm">{t("Customise this card", "یہ کارڈ اپنا بنائیں")}</span>
          </div>
          {template.featured ? (
            <span className="absolute start-3 top-3 z-20 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold backdrop-blur">
              ★ {t("Bestseller", "مقبول")}
            </span>
          ) : null}
        </div>
      </TiltCard>
      <div className="mt-3 flex items-center justify-between px-1">
        <div>
          <div className="font-medium text-white">{template.name}</div>
          <div className="text-xs capitalize text-white/50">{t(`${template.style} style`, `${word(lang, template.style)} انداز`)}</div>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            template.price === 0 ? "bg-emerald-400/15 text-emerald-300" : "bg-gold/15 text-gold"
          }`}
        >
          {price(lang, template.price, currency)}
        </span>
      </div>
    </Link>
  );
}
