"use client";

import Link from "next/link";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { InvitationCard } from "@/components/card/InvitationCard";
import { fileToDataUrl } from "@/components/editor/Editor";
import { useLang } from "@/components/i18n/LangProvider";
import { price } from "@/lib/i18n";
import type { AccountCategory, AccountCustomDesign, AccountRequest } from "./AccountDashboard";

const MAX_REFS = 3;

/** Customer's private custom designs + the form to request a new one. */
export function CustomDesigns({
  designs,
  categories,
  requests,
  currency,
}: {
  designs: AccountCustomDesign[];
  categories: AccountCategory[];
  requests: AccountRequest[];
  currency: string;
}) {
  const { lang, t } = useLang();
  const router = useRouter();
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [message, setMessage] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const catName = (c: { name: string; nameUr: string }) => (lang === "ur" && c.nameUr ? c.nameUr : c.name);
  const designHref = (d: AccountCustomDesign) => `/create/${d.template.id}?category=${d.categoryId}`;

  async function addImages(files: FileList | null) {
    if (!files) return;
    const picked = Array.from(files).slice(0, MAX_REFS - images.length);
    const urls = await Promise.all(picked.map((f) => fileToDataUrl(f, 1200, 0.82).catch(() => "")));
    setImages((prev) => [...prev, ...urls.filter(Boolean)].slice(0, MAX_REFS));
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const res = await fetch("/api/account/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "design", categoryId, message, images }),
    });
    if (res.ok) {
      setMessage("");
      setImages([]);
      setState("sent");
      router.refresh();
    } else setState("error");
  }

  return (
    <div className="mt-6 space-y-8">
      {/* designs made for this customer */}
      <div>
        <div className="font-semibold text-white">{t("Designs made just for you", "صرف آپ کے لیے بنائے گئے ڈیزائن")}</div>
        <p className="mb-4 mt-1 text-xs text-white/50">{t("Only you can see and use these designs.", "یہ ڈیزائن صرف آپ دیکھ اور استعمال کر سکتے ہیں۔")}</p>
        {designs.length === 0 ? (
          <div className="glass rounded-3xl p-8 text-center text-sm text-white/60">
            <div className="text-4xl">🎨</div>
            <p className="mt-3">{t("No custom designs yet. Send us your idea below and we'll create it for you.", "ابھی کوئی خصوصی ڈیزائن نہیں۔ نیچے اپنا خیال بھیجیں، ہم آپ کے لیے بنا دیں گے۔")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {designs.map((d) => (
              <div key={d.template.id} className="glass overflow-hidden rounded-2xl">
                <Link href={designHref(d)} className="block">
                  <InvitationCard template={d.template} data={d.sample} />
                </Link>
                <div className="space-y-2 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="truncate text-sm font-medium text-white">{d.template.name}</div>
                    <div className="shrink-0 text-xs text-gold">{price(lang, d.template.price, currency)}</div>
                  </div>
                  <div className="text-[11px] text-white/45">
                    <CategoryIcon id={d.categoryId} emoji={d.categoryIcon} color={d.categoryColor} className="me-1 inline-block h-3.5 w-3.5 align-[-2px]" />
                    {catName({ name: d.categoryName, nameUr: d.categoryNameUr })} • 🔒 {t("Private", "نجی")}
                  </div>
                  <Link href={designHref(d)} className="btn-gold block rounded-full px-4 py-2 text-center text-sm">
                    {t("Use this design", "یہ ڈیزائن استعمال کریں")}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        {/* request form */}
        <form onSubmit={send} className="glass h-fit space-y-4 rounded-3xl p-6">
          <div>
            <div className="font-semibold text-white">{t("Request a custom card design", "خصوصی کارڈ ڈیزائن کی درخواست")}</div>
            <p className="mt-1 text-xs text-white/50">
              {t(
                "Send us your card design or idea. Our team will create it and add it to your Custom designs. Only you will be able to use it.",
                "اپنا کارڈ ڈیزائن یا خیال بھیجیں۔ ہماری ٹیم اسے بنا کر آپ کے خصوصی ڈیزائن میں شامل کر دے گی۔ اسے صرف آپ استعمال کر سکیں گے۔",
              )}
            </p>
          </div>
          <div>
            <label className="label">{t("Event", "تقریب")}</label>
            <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {catName(c)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{t("Describe your design", "اپنے ڈیزائن کی تفصیل")}</label>
            <textarea
              dir="auto"
              required
              className="input min-h-28"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t("e.g. Maroon and gold, our family crest on top, floral border like the attached picture.", "مثلاً میرون اور سنہری رنگ، اوپر خاندانی نشان، تصویر جیسا پھولوں والا بارڈر۔")}
            />
          </div>
          <div>
            <label className="label">{t(`Your design / reference pictures (up to ${MAX_REFS})`, `آپ کا ڈیزائن / حوالہ تصاویر (${MAX_REFS} تک)`)}</label>
            <div className="flex flex-wrap items-center gap-3">
              {images.map((src, i) => (
                <div key={i} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-20 w-16 rounded-lg object-cover ring-1 ring-white/20" />
                  <button
                    type="button"
                    aria-label={t("Remove", "ہٹائیں")}
                    onClick={() => setImages(images.filter((_, j) => j !== i))}
                    className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-red-500 text-xs text-white"
                  >
                    ×
                  </button>
                </div>
              ))}
              {images.length < MAX_REFS ? (
                <label className="grid h-20 w-16 cursor-pointer place-items-center rounded-lg border border-dashed border-white/25 text-2xl text-white/50 hover:border-gold hover:text-gold">
                  +
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      addImages(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>
              ) : null}
            </div>
          </div>
          {state === "sent" ? <p className="rounded-xl bg-emerald-500/15 px-4 py-2 text-sm text-emerald-200">{t("Sent! We'll let you know when your design is ready.", "بھیج دیا! ڈیزائن تیار ہوتے ہی ہم آپ کو بتائیں گے۔")}</p> : null}
          {state === "error" ? <p className="rounded-xl bg-red-500/15 px-4 py-2 text-sm text-red-200">{t("Couldn't send. Please try again.", "نہیں بھیجا جا سکا۔ دوبارہ کوشش کریں۔")}</p> : null}
          <button disabled={state === "sending" || !categoryId} className="btn-gold w-full rounded-xl py-3 disabled:opacity-60">
            {state === "sending" ? t("Sending…", "بھیجا جا رہا ہے…") : t("Send design request", "ڈیزائن کی درخواست بھیجیں")}
          </button>
        </form>

        {/* request history */}
        <div className="space-y-3">
          <div className="font-semibold text-white">{t("Your design requests", "آپ کی ڈیزائن درخواستیں")}</div>
          {requests.length === 0 ? <p className="text-sm text-white/50">{t("No design requests yet.", "ابھی کوئی ڈیزائن درخواست نہیں۔")}</p> : null}
          {requests.map((r) => {
            const cat = categories.find((c) => c.id === r.categoryId);
            const ready = r.templateId ? designs.find((d) => d.template.id === r.templateId) : undefined;
            return (
              <div key={r.id} className="glass rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs text-white/50">{cat ? `${cat.icon} ${catName(cat)}` : t("Custom design", "خصوصی ڈیزائن")}</div>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] ${r.status === "open" ? "bg-amber-500/15 text-amber-300" : "bg-emerald-500/15 text-emerald-300"}`}>
                    {r.status === "open" ? t("Being designed", "ڈیزائن ہو رہا ہے") : ready ? t("Ready", "تیار") : t("Done", "مکمل")}
                  </span>
                </div>
                <p dir="auto" className="mt-2 whitespace-pre-line text-sm text-white/85">{r.message}</p>
                {r.images.length ? (
                  <div className="mt-3 flex gap-2">
                    {r.images.map((src, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={i} src={src} alt="" className="h-16 w-12 rounded-md object-cover ring-1 ring-white/15" />
                    ))}
                  </div>
                ) : null}
                {r.reply ? (
                  <div className="mt-3 rounded-xl border border-gold/30 bg-gold/10 p-3 text-sm">
                    <div className="mb-1 text-xs font-semibold text-gold">{t("Reply from Best Invitation", "بیسٹ انویٹیشن کا جواب")}</div>
                    <p dir="auto" className="whitespace-pre-line text-white/85">{r.reply}</p>
                  </div>
                ) : null}
                {ready ? (
                  <Link href={designHref(ready)} className="btn-gold mt-3 inline-block rounded-full px-4 py-2 text-sm">
                    {t("Use my design", "میرا ڈیزائن استعمال کریں")} →
                  </Link>
                ) : null}
                <div className="mt-2 text-[11px] text-white/35">{new Date(r.createdAt).toLocaleString(lang === "ur" ? "ur-PK" : "en-GB")}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
