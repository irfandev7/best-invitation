"use client";

import { toPng } from "html-to-image";
import { useMemo, useRef, useState } from "react";
import { useLang, useT } from "@/components/i18n/LangProvider";
import { WhatsIcon } from "@/components/site/WhatsIcon";
import { TiltCard } from "@/components/site/TiltCard";
import { GREETING_OCCASIONS, GREETINGS, GROUP_LABEL, type Greeting, type GreetingGroup } from "@/lib/greetings";
import { ChipScroller } from "@/components/site/ChipScroller";
import { GreetingCard } from "./GreetingCard";

const PAGE = 24;

export function GreetingStudio() {
  const { lang, t } = useLang();
  const [active, setActive] = useState<Greeting | null>(null);
  const [group, setGroup] = useState<GreetingGroup | "all">("all");
  const [occasion, setOccasion] = useState<string>("all");
  const [shown, setShown] = useState(PAGE);
  const occasions = GREETING_OCCASIONS.filter((o) => group === "all" || o.group === group);
  const list = useMemo(
    () => GREETINGS.filter((g) => (group === "all" || g.group === group) && (occasion === "all" || g.occasion === occasion)),
    [group, occasion],
  );
  const seedOf = (gr: Greeting) => GREETINGS.indexOf(gr) + 3;

  return (
    <>
      <div className="mt-10 space-y-4">
        <div className="flex flex-wrap justify-center gap-1.5">
          {(["all", ...(Object.keys(GROUP_LABEL) as GreetingGroup[])] as const).map((g) => (
            <button
              key={g}
              onClick={() => {
                setGroup(g);
                setOccasion("all");
                setShown(PAGE);
              }}
              className={`rounded-full px-4 py-2 text-sm transition ${group === g ? "btn-gold" : "btn-ghost text-white/75 hover:text-white"}`}
            >
              {g === "all" ? t(`All cards (${GREETINGS.length})`, `تمام کارڈ (${GREETINGS.length})`) : GROUP_LABEL[g][lang === "ur" ? 1 : 0]}
            </button>
          ))}
        </div>
        <ChipScroller>
          {[{ id: "all", title: t("Every occasion", "ہر موقع"), urdu: "ہر موقع" }, ...occasions].map((o) => (
            <button
              key={o.id}
              data-active={occasion === o.id}
              onClick={() => {
                setOccasion(o.id);
                setShown(PAGE);
              }}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs transition ${occasion === o.id ? "bg-gold font-semibold text-ink" : "bg-white/5 text-white/70 hover:text-white"}`}
            >
              {o.id === "all" ? o.title : lang === "ur" ? o.urdu : o.title}
            </button>
          ))}
        </ChipScroller>
        <p className="text-center text-xs text-white/45">{t(`${list.length} free cards`, `${list.length} مفت کارڈ`)}</p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
        {list.slice(0, shown).map((gr) => (
          <button key={gr.id} onClick={() => setActive(gr)} className="group text-left">
            <TiltCard max={10}>
              <div className="card-shadow overflow-hidden rounded-2xl">
                <GreetingCard greeting={gr} seed={seedOf(gr)} />
              </div>
            </TiltCard>
            <div className="mt-3 flex items-center justify-between gap-2 px-1">
              <div className="truncate font-medium text-white">{lang === "ur" ? gr.urdu : gr.title}</div>
              <span className="shrink-0 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-300">{t("Free", "مفت")}</span>
            </div>
          </button>
        ))}
      </div>
      {shown < list.length ? (
        <div className="mt-10 text-center">
          <button onClick={() => setShown(shown + PAGE)} className="btn-ghost rounded-full px-8 py-3 text-sm text-white">
            {t(`Show more cards (${list.length - shown} more)`, `مزید کارڈ دکھائیں (${list.length - shown})`)}
          </button>
        </div>
      ) : null}
      {active ? <Studio greeting={active} seed={seedOf(active)} onClose={() => setActive(null)} /> : null}
    </>
  );
}

function Studio({ greeting, seed, onClose }: { greeting: Greeting; seed: number; onClose: () => void }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState(greeting.message);
  const [busy, setBusy] = useState(false);

  async function render() {
    await document.fonts.ready;
    return toPng(ref.current!, { pixelRatio: 3, cacheBust: true });
  }

  async function download() {
    setBusy(true);
    try {
      const url = await render();
      const a = document.createElement("a");
      a.href = url;
      a.download = `${greeting.id}-card.png`;
      a.click();
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    setBusy(true);
    try {
      const url = await render();
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], `${greeting.id}-card.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: greeting.title });
      } else {
        // Desktop: download the image, then open WhatsApp so it can be attached.
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        window.open(`https://wa.me/?text=${encodeURIComponent(`${greeting.title} ✨`)}`, "_blank");
      }
    } catch {
      /* user cancelled share */
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm" onMouseDown={onClose}>
      <div className="my-10 grid w-full max-w-4xl gap-8 rounded-3xl border border-white/10 bg-ink-2 p-6 md:grid-cols-[1fr_340px]" onMouseDown={(e) => e.stopPropagation()}>
        <div className="mx-auto w-full max-w-sm">
          <div className="card-shadow overflow-hidden rounded-2xl">
            <GreetingCard ref={ref} greeting={greeting} message={message} from={from} seed={seed} />
          </div>
        </div>
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <h2 className="font-display text-2xl text-white">{greeting.title}</h2>
            <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full bg-white/5 text-white/70">✕</button>
          </div>
          <div>
            <label className="label">{t("Your name", "آپ کا نام")}</label>
            <input className="input" placeholder={t("e.g. The Khan Family", "مثلاً خان فیملی")} value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="label">{t("Message", "پیغام")}</label>
            <textarea dir="auto" className="input min-h-32" value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>
          <button disabled={busy} onClick={share} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3 font-semibold text-white disabled:opacity-60">
            <WhatsIcon /> {t("Share on WhatsApp", "واٹس ایپ پر بھیجیں")}
          </button>
          <button disabled={busy} onClick={download} className="btn-gold w-full rounded-xl py-3 disabled:opacity-60">
            {busy ? t("Preparing…", "تیار ہو رہا ہے…") : t("⬇ Download image (HD)", "⬇ تصویر ڈاؤن لوڈ کریں (HD)")}
          </button>
          <p className="text-xs text-white/45">{t("Free forever — no sign-up needed.", "ہمیشہ مفت — کسی اکاؤنٹ کی ضرورت نہیں۔")}</p>
        </div>
      </div>
    </div>
  );
}
