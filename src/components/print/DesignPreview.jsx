"use client";

import { useEffect } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { pick } from "@/lib/headerFooter";
import { MEDIA_TYPES, mediaUrl } from "@/lib/printMedia";
import { ProductArt } from "./ProductArt";

/**
 * The HTML design is isolated by the CSP sandbox header that /api/print/media sends with it.
 * Full-screen look at a product's design: the image, the video with sound, the PDF, or the working HTML design. */
export function DesignPreview({ product, onClose, action }) {
  const { lang, t } = useLang();
  const m = product.media;

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  let view;
  if (m?.type === "video") view = <video src={mediaUrl(m.id)} poster={m.cover ? mediaUrl(m.cover) : undefined} controls autoPlay playsInline className="max-h-full max-w-full rounded-xl bg-black" />;
  else if (m?.type === "pdf") view = <iframe src={`${mediaUrl(m.id)}#view=FitH`} title={product.name} className="h-full w-full rounded-xl bg-snow" />;
  else if (m?.type === "html") view = <iframe src={mediaUrl(m.id)} title={product.name} className="h-full w-full rounded-xl border-0 bg-snow" />;
  // eslint-disable-next-line @next/next/no-img-element
  else if (m?.type === "image") view = <img src={mediaUrl(m.id)} alt={product.name} className="max-h-full max-w-full rounded-xl object-contain" />;
  else view = <div className="aspect-[4/3] w-full max-w-3xl overflow-hidden rounded-xl"><ProductArt product={product} /></div>;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-black/85 p-3 backdrop-blur-sm sm:p-6" role="dialog" aria-modal="true" aria-label={product.name} onClick={onClose}>
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 pb-3 text-snow" onClick={(e) => e.stopPropagation()}>
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{pick(lang, product.name, product.nameUr)}</div>
          {m ? <div className="text-xs text-snow/60">{MEDIA_TYPES[m.type].icon} {t(MEDIA_TYPES[m.type].en, MEDIA_TYPES[m.type].ur)}</div> : null}
        </div>
        {m?.type === "pdf" || m?.type === "html" ? (
          <a href={mediaUrl(m.id)} target="_blank" rel="noopener noreferrer" className="rounded-full bg-snow/10 px-4 py-2 text-sm hover:bg-snow/20">
            {t("Open full screen ↗", "پوری اسکرین پر کھولیں ↗")}
          </a>
        ) : null}
        {action}
        <button type="button" onClick={onClose} aria-label={t("Close", "بند کریں")} className="grid h-10 w-10 place-items-center rounded-full bg-snow/10 text-xl hover:bg-snow/20">×</button>
      </div>
      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center" onClick={(e) => e.stopPropagation()}>
        {view}
      </div>
    </div>
  );
}
