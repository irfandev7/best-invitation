"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { playOpeningSound } from "@/lib/coverSounds";
import { InvitationCard } from "@/components/card/InvitationCard";
import { CoverOpener } from "@/components/cover/CoverOpener";
import { useLang } from "@/components/i18n/LangProvider";
import { ChipScroller } from "@/components/site/ChipScroller";
import { COVER_KINDS, COVERS, coverPalette, DEFAULT_COVER, FX, FX_LABEL, getCover, KIND_LABEL, OPEN_MS, type Cover, type CoverKind, type Fx } from "@/lib/covers";
import type { InvitationData, Template } from "@/lib/types";

const PAGE = 24;

/** Editor tab: choose the cover guests see first and how it opens, with a live preview. */
export function CoverPicker({
  value,
  onChange,
  sound,
  onSound,
  template,
  data,
}: {
  value: string;
  onChange: (id: string) => void;
  sound: boolean;
  onSound: (on: boolean) => void;
  template: Template;
  data: InvitationData;
}) {
  const { lang, t } = useLang();
  const [kind, setKind] = useState<CoverKind | "all">("all");
  const [shown, setShown] = useState(PAGE);
  const [preview, setPreview] = useState<string | null>(null);
  const current = getCover(value || DEFAULT_COVER);
  const initials = [data.name1, data.name2].filter(Boolean).map((n) => n.trim()[0]?.toUpperCase()).join("");
  const names = [data.name1, data.name2].filter(Boolean).join(" & ");
  const [effect, setEffect] = useState<Fx | "all">("all");
  const list = useMemo(() => COVERS.filter((c) => (kind === "all" || c.kind === kind) && (effect === "all" || c.fx === effect)), [kind, effect]);
  const kindName = (k: CoverKind) => KIND_LABEL[k][lang === "ur" ? 1 : 0];
  const fxName = (f: Fx) => FX_LABEL[f][lang === "ur" ? 1 : 0];
  const effects = FX.filter((f) => f !== "none" && COVERS.some((c) => c.fx === f));

  return (
    <div className="space-y-5">
      <div className="glass flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div className="w-28 shrink-0">
          <CoverOpener cover={current} p={coverPalette(current, template.palette)} initials={initials} names={names} opening={false} thumb card={<div className="h-full w-full" style={{ background: template.palette.bg }} />} />
        </div>
        <div className="flex-1">
          <div className="text-xs uppercase tracking-widest text-white/50">{t("Your cover", "آپ کا کور")}</div>
          <div className="mt-1 text-lg font-semibold text-white">{current.name}</div>
          <div className="text-sm text-white/55">
            {t("Opens with", "کھلنے کا انداز")}: {kindName(current.kind)}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button onClick={() => setPreview(current.id)} className="btn-gold rounded-full px-5 py-2 text-sm">
              ▶ {t("Preview opening", "کھلنا دیکھیں")}
            </button>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-white/80">
              <input type="checkbox" className="accent-[#e7c36a]" checked={sound} onChange={(e) => onSound(e.target.checked)} />
              🔊 {t("Opening sound", "کھلنے کی آواز")}
            </label>
          </div>
        </div>
      </div>

      <p className="text-xs text-white/50">
        {t(
          `${COVERS.length} animated covers with ${COVER_KINDS.length} opening animations and ${effects.length} live effects. Hover a cover to watch it open; guests see the cover first and tap to open it.`,
          `${COVERS.length} متحرک کور، ${COVER_KINDS.length} کھلنے کے انداز اور ${effects.length} لائیو ایفیکٹس۔ کور پر ماؤس لائیں اور کھلتا دیکھیں۔`,
        )}
      </p>

      <ChipScroller>
        {(["all", ...effects] as const).map((f) => (
          <button
            key={f}
            data-active={effect === f}
            onClick={() => {
              setEffect(f);
              setShown(PAGE);
            }}
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs ${effect === f ? "bg-gold font-semibold text-ink" : "bg-white/5 text-white/70 hover:text-white"}`}
          >
            {f === "all" ? `✨ ${t("All effects", "سب ایفیکٹس")}` : fxName(f)}
          </button>
        ))}
      </ChipScroller>

      <ChipScroller>
        {(["all", ...COVER_KINDS] as const).map((k) => (
          <button
            key={k}
            data-active={kind === k}
            onClick={() => {
              setKind(k);
              setShown(PAGE);
            }}
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs ${kind === k ? "bg-gold font-semibold text-ink" : "bg-white/5 text-white/70 hover:text-white"}`}
          >
            {k === "all" ? t("All", "سب") : kindName(k)}
          </button>
        ))}
      </ChipScroller>

      <div className={`grid grid-cols-3 gap-3 sm:grid-cols-4 ${preview ? "cvfx-paused" : ""}`}>
        {list.slice(0, shown).map((c) => {
          const on = c.id === current.id;
          return (
            <div key={c.id} className={`group rounded-xl p-1.5 ring-2 transition ${on ? "bg-gold/10 ring-gold" : "ring-transparent hover:ring-white/25"}`}>
              <button onClick={() => onChange(c.id)} className="block w-full" aria-label={c.name}>
                <LiveThumb cover={c} template={template} initials={initials} names={names} />
              </button>
              <div className="mt-1.5 flex items-start justify-between gap-1">
                <div className="min-w-0">
                  <div className="truncate text-[11px] text-white">{c.name}</div>
                  <div className="truncate text-[10px] text-white/45">{kindName(c.kind)}</div>
                  {c.fx !== "none" ? <div className="truncate text-[10px] text-gold/80">✨ {fxName(c.fx)}</div> : null}
                </div>
                <button onClick={() => setPreview(c.id)} className="shrink-0 rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] text-white/80 hover:bg-gold hover:text-ink" title={t("Preview opening", "کھلنا دیکھیں")}>
                  ▶
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {shown < list.length ? (
        <button onClick={() => setShown(shown + PAGE)} className="btn-ghost w-full rounded-xl py-3 text-sm text-white">
          {t(`Show more covers (${list.length - shown} more)`, `مزید کور دکھائیں (${list.length - shown})`)}
        </button>
      ) : null}

      {preview ? (
        <PreviewModal
          coverId={preview}
          template={template}
          data={data}
          initials={initials}
          names={names}
          selected={preview === current.id}
          sound={sound}
          onUse={() => {
            onChange(preview);
            setPreview(null);
          }}
          onClose={() => setPreview(null)}
        />
      ) : null}
    </div>
  );
}

/** A picker thumbnail with its live effect looping; hovering plays the opening on repeat, like a video preview. */
function LiveThumb({ cover, template, initials, names }: { cover: Cover; template: Template; initials: string; names: string }) {
  const [playing, setPlaying] = useState(false);
  const [opening, setOpening] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // While hovered: open, hold, close, repeat.
  useEffect(() => {
    if (!playing) return;
    let open = true;
    const tick = () => {
      setOpening(open);
      timer.current = setTimeout(() => {
        open = !open;
        tick();
      }, open ? OPEN_MS[cover.kind] + 700 : 900);
    };
    tick();
    return () => {
      if (timer.current) clearTimeout(timer.current);
      setOpening(false);
    };
  }, [playing, cover.kind]);

  return (
    <div className="relative flex aspect-[5/7] items-center" onMouseEnter={() => setPlaying(true)} onMouseLeave={() => setPlaying(false)}>
      <div className="w-full">
        <CoverOpener
          cover={cover}
          p={coverPalette(cover, template.palette)}
          initials={initials}
          names={names}
          opening={opening}
          thumb
          card={<div className="h-full w-full" style={{ background: `radial-gradient(100% 70% at 50% 0%, ${template.palette.bg2}, ${template.palette.bg} 75%)` }} />}
        />
      </div>
      {!playing ? <span className="pointer-events-none absolute bottom-1 right-1 z-[50] rounded-full bg-black/50 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-white/90 backdrop-blur-sm">▶ LIVE</span> : null}
    </div>
  );
}

function PreviewModal({
  coverId,
  template,
  data,
  initials,
  names,
  selected,
  sound,
  onUse,
  onClose,
}: {
  coverId: string;
  template: Template;
  data: InvitationData;
  initials: string;
  names: string;
  selected: boolean;
  sound: boolean;
  onUse: () => void;
  onClose: () => void;
}) {
  const { t } = useLang();
  const cover = getCover(coverId);
  const [stage, setStage] = useState<"closed" | "opening" | "open">("closed");

  // Each opening plays the cover's sound (when the customer has it switched on).
  useEffect(() => {
    if (stage === "opening" && sound) playOpeningSound(cover.kind);
  }, [stage, sound, cover.kind]);

  // Autoplay shortly after opening the preview.
  useEffect(() => {
    setStage("closed");
    const a = setTimeout(() => setStage("opening"), 900);
    const b = setTimeout(() => setStage("open"), 900 + OPEN_MS[cover.kind] + 400);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [coverId, cover.kind]);

  function replay() {
    setStage("closed");
    setTimeout(() => setStage("opening"), 500);
    setTimeout(() => setStage("open"), 500 + OPEN_MS[cover.kind] + 400);
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="flex max-h-full w-full max-w-md flex-col items-center gap-5 overflow-y-auto rounded-3xl p-6" style={{ background: `radial-gradient(100% 70% at 50% 0%, ${template.palette.bg2}, ${template.palette.bg} 75%)` }} onClick={(e) => e.stopPropagation()}>
        <div className="text-center">
          <div className="text-lg font-semibold text-white">{cover.name}</div>
          <div className="text-xs text-white/60">{KIND_LABEL[cover.kind][0]}</div>
        </div>
        <div className={cover.kind === "envelope" ? "w-[min(80vw,360px)] py-10" : "w-[min(70vw,280px)]"}>
          {stage === "open" ? (
            <div className="overflow-hidden rounded-xl" style={{ animation: "pvin .6s ease-out" }}>
              <InvitationCard template={template} data={data} />
            </div>
          ) : (
            <button className="block w-full" onClick={() => stage === "closed" && setStage("opening")}>
              <CoverOpener cover={cover} p={coverPalette(cover, template.palette)} initials={initials} names={names} opening={stage === "opening"} card={<InvitationCard template={template} data={data} />} />
            </button>
          )}
          <style>{`@keyframes pvin{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}`}</style>
        </div>
        <div className="flex w-full gap-2">
          <button onClick={replay} className="btn-ghost flex-1 rounded-xl py-3 text-sm text-white">
            ↺ {t("Replay", "دوبارہ چلائیں")}
          </button>
          <button onClick={onUse} className="btn-gold flex-1 rounded-xl py-3 text-sm">
            {selected ? t("✓ Selected", "✓ منتخب") : t("Use this cover", "یہ کور استعمال کریں")}
          </button>
        </div>
        <button onClick={onClose} className="text-xs text-white/60 underline">
          {t("Close", "بند کریں")}
        </button>
      </div>
    </div>
  );
}
