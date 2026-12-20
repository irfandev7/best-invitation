"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { InvitationCard } from "@/components/card/InvitationCard";
import { useLang } from "@/components/i18n/LangProvider";
import { useShowMore } from "@/components/site/useShowMore";
import { WhatsIcon } from "@/components/site/WhatsIcon";
import { imageFileToDataUrl } from "@/components/ui/imageFile";
import { pick } from "@/lib/headerFooter";
import { catName } from "@/lib/i18n";
import { MAX_DESIGN_FILES, MAX_QTY, money, orderTotals, PAYMENT_METHODS } from "@/lib/print";
import { findCategory, unitPlural } from "@/lib/printCategories";
import { unitsOf } from "./PrintCatalog";
import { cn, defaultData } from "@/lib/utils";
import { DesignPreview } from "./DesignPreview";
import { ProductArt } from "./ProductArt";

const STEPS = [
  ["Product", "پروڈکٹ"],
  ["Design", "ڈیزائن"],
  ["Delivery", "ترسیل"],
  ["Payment", "ادائیگی"],
];

export function PrintOrderForm({ products, printCategories, initialProductId, initialDesign, templates, categories, settings, currency, whatsapp, me }) {
  const { lang, t } = useLang();
  const [step, setStep] = useState(0);
  const [productId, setProductId] = useState(initialProductId);
  const product = products.find((p) => p.id === productId) ?? products[0];
  const [qty, setQty] = useState(product.minQty);
  // A catalogue design is ordered "as shown" (with the customer's text); boxes can't use invitation designs.
  const [designSource, setDesignSource] = useState(initialDesign === "own" ? "own" : "product");
  const [files, setFiles] = useState([]);
  const [link, setLink] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [cardText, setCardText] = useState("");
  const [d, setD] = useState({ name: me.name, phone: me.phone, city: "", address: "", notes: "" });
  const [payNow, setPayNow] = useState(true);
  const [method, setMethod] = useState(settings.accounts[0]?.method ?? "jazzcash");
  const [ref, setRef] = useState("");
  const [proof, setProof] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const category = findCategory(printCategories, product.kind);
  const U = unitsOf(printCategories, product.kind);
  /** "250 cards" / "250 کارڈ" */
  const qtyText = (n) => t(`${Number(n).toLocaleString("en-US")} ${unitPlural(U.one, n)}`, `${Number(n).toLocaleString("en-US")} ${U.ur}`);
  const qtyStep = product.minQty >= 100 ? 50 : product.minQty >= 20 ? 10 : 1;
  const qtyOk = Number.isInteger(qty) && qty >= product.minQty && qty <= MAX_QTY;
  const totals = orderTotals(product, qtyOk ? qty : product.minQty, settings.deliveryFee);
  const nextTier = product.tiers.find((tier) => tier.minQty > qty);
  const template = templates.find((x) => x.id === templateId);

  function chooseProduct(p) {
    setProductId(p.id);
    setQty((q) => Math.max(Number(q) || 0, p.minQty));
    if (p.kind !== "card" && designSource === "template") setDesignSource("product");
  }

  /** Message for the first thing missing in this step, or "". */
  function problem(s) {
    if (s === 0 && !qtyOk) return t(`Minimum order is ${qtyText(product.minQty)}.`, `کم از کم آرڈر ${qtyText(product.minQty)} ہے۔`);
    if (s === 1 && designSource === "own" && !files.length && !/^https:\/\/\S+$/.test(link.trim()))
      return t("Upload your design, or paste a https:// link to it.", "اپنا ڈیزائن اپ لوڈ کریں، یا اس کا https:// لنک لگائیں۔");
    if (s === 1 && designSource === "product" && !cardText.trim())
      return t("Tell us the text to print (names, date, venue…).", "چھپنے والی عبارت لکھیں (نام، تاریخ، جگہ…)۔");
    if (s === 1 && designSource === "template" && !templateId) return t("Pick one of our designs.", "ہمارا کوئی ڈیزائن منتخب کریں۔");
    if (s === 2 && (!d.name.trim() || d.phone.replace(/\D/g, "").length < 10 || !d.city.trim() || !d.address.trim()))
      return t("Please fill in name, phone, city and full address.", "نام، فون، شہر اور مکمل پتہ لکھیں۔");
    if (s === 3 && payNow && !ref.trim() && !proof) return t("Add the transaction ID or receipt — or choose “Pay later”.", "ٹرانزیکشن آئی ڈی یا رسید لگائیں — یا ”بعد میں ادائیگی“ چنیں۔");
    return "";
  }

  function next() {
    const p = problem(step);
    setError(p);
    if (!p) {
      setStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function addFiles(list) {
    setError("");
    const picked = Array.from(list ?? []).slice(0, MAX_DESIGN_FILES - files.length);
    const urls = await Promise.all(picked.map((f) => imageFileToDataUrl(f, 2000, 0.88).catch(() => "")));
    if (urls.some((u) => !u)) setError(t("Only pictures (JPG, PNG, WebP) can be uploaded. For PDF / AI files, add a Google Drive link.", "صرف تصاویر (JPG، PNG، WebP) اپ لوڈ ہو سکتی ہیں۔ PDF / AI فائل کے لیے گوگل ڈرائیو لنک لگائیں۔"));
    setFiles((prev) => [...prev, ...urls.filter(Boolean)].slice(0, MAX_DESIGN_FILES));
  }

  async function submit() {
    const p = problem(3);
    setError(p);
    if (p) return;
    setBusy(true);
    try {
      const res = await fetch("/api/print/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          quantity: qty,
          designSource,
          designFiles: designSource === "own" ? files : [],
          designLink: designSource === "own" ? link.trim() : "",
          templateId: designSource === "template" ? templateId : "",
          cardText,
          ...d,
          paymentMethod: payNow ? method : "",
          paymentRef: payNow ? ref : "",
          paymentProof: payNow ? proof : "",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error === "auth" ? t("Please log in again.", "دوبارہ لاگ ان کریں۔") : json.error || "Something went wrong");
      setDone({ ...json, paid: payNow });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (done) return <Success done={done} product={product} qty={qty} qtyText={qtyText} totals={totals} currency={currency} whatsapp={whatsapp} />;

  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 -z-10 h-[420px] bg-aurora" />
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-28">
        <Link href={category ? `/print/${category.slug}` : "/print"} className="text-sm text-white/55 hover:text-gold">
          ← {category ? pick(lang, category.name, category.nameUr) : t("Printing", "پرنٹنگ")}
        </Link>
        <h1 className="mt-2 font-display text-3xl text-white md:text-5xl">{t("Place a bulk order", "تھوک آرڈر دیں")}</h1>

        {/* stepper */}
        <ol className="mt-8 grid grid-cols-4 gap-2">
          {STEPS.map(([en, ur], i) => (
            <li key={en}>
              <button
                type="button"
                disabled={i > step}
                onClick={() => i < step && setStep(i)}
                className={cn("w-full text-start", i < step ? "cursor-pointer" : "cursor-default")}
              >
                <div className={cn("h-1.5 rounded-full transition-colors", i <= step ? "bg-gold" : "bg-white/10")} />
                <div className={cn("mt-2 flex items-center gap-2 text-xs sm:text-sm", i === step ? "font-semibold text-white" : i < step ? "text-gold" : "text-white/40")}>
                  <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px]", i < step ? "bg-gold text-snow" : i === step ? "border border-gold text-gold" : "border border-white/20")}>
                    {i < step ? "✓" : i + 1}
                  </span>
                  <span className="hidden sm:inline">{t(en, ur)}</span>
                </div>
              </button>
            </li>
          ))}
        </ol>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_340px]">
          <div className="glass rounded-3xl p-5 sm:p-7">
            {/* ---------- 1. product ---------- */}
            {step === 0 ? (
              <div className="space-y-6">
                <SectionTitle title={t("What would you like printed?", "آپ کیا چھپوانا چاہتے ہیں؟")} />
                <ProductPicker products={products} categories={printCategories} selected={product} onSelect={chooseProduct} currency={currency} />

                <div>
                  <label className="label">{t(`Quantity (${U.many})`, `تعداد (${U.ur})`)}</label>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center overflow-hidden rounded-xl border border-white/15 bg-snow">
                      <button type="button" onClick={() => setQty((q) => Math.max(product.minQty, (Number(q) || 0) - qtyStep))} className="px-4 py-2.5 text-lg text-white/60 hover:bg-ink-2">−</button>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={product.minQty}
                        max={MAX_QTY}
                        value={Number.isFinite(qty) ? qty : ""}
                        onChange={(e) => setQty(e.target.value === "" ? NaN : Math.round(Number(e.target.value)))}
                        className="w-28 border-x border-white/10 bg-transparent py-2.5 text-center font-semibold text-white outline-none"
                      />
                      <button type="button" onClick={() => setQty((q) => (Number(q) || 0) + qtyStep)} className="px-4 py-2.5 text-lg text-white/60 hover:bg-ink-2">+</button>
                    </div>
                    {[product.minQty, ...product.tiers.map((x) => x.minQty)].map((n) => (
                      <button key={n} type="button" onClick={() => setQty(n)} className={cn("rounded-full px-3 py-1.5 text-xs transition", qty === n ? "bg-gold text-snow" : "bg-white/5 text-white/70 hover:bg-white/10")}>
                        {n.toLocaleString("en-US")}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-white/50">{t(`Minimum order: ${qtyText(product.minQty)}.`, `کم از کم آرڈر: ${qtyText(product.minQty)}۔`)}</p>
                  {qtyOk && nextTier ? (
                    <p className="mt-3 rounded-xl bg-emerald-400/10 px-4 py-2.5 text-sm text-emerald-300">
                      💡 {t(
                        `Order ${nextTier.minQty.toLocaleString("en-US")}+ and pay only ${money(nextTier.price, currency)} per ${U.one}.`,
                        `${nextTier.minQty.toLocaleString("en-US")}+ آرڈر کریں اور صرف ${money(nextTier.price, currency)} فی ${U.ur} دیں۔`,
                      )}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* ---------- 2. design ---------- */}
            {step === 1 ? (
              <div className="space-y-6">
                <SectionTitle title={t("Your design", "آپ کا ڈیزائن")} />
                <div className={cn("grid gap-3", product.kind === "card" ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
                  <Choice active={designSource === "product"} onClick={() => setDesignSource("product")} icon="★" title={t("Use this design", "یہی ڈیزائن")} text={t("As shown, with your text", "جیسا دکھایا، آپ کی عبارت کے ساتھ")} />
                  <Choice active={designSource === "own"} onClick={() => setDesignSource("own")} icon="⬆" title={t("I have my own design", "میرے پاس اپنا ڈیزائن ہے")} text={t("Upload pictures or share a Drive link", "تصاویر اپ لوڈ کریں یا ڈرائیو لنک دیں")} />
                  {product.kind === "card" ? (
                    <Choice active={designSource === "template"} onClick={() => setDesignSource("template")} icon="✦" title={t("Use an invitation design", "دعوت نامے کا ڈیزائن")} text={t(`${templates.length}+ ready-made card designs`, `${templates.length}+ تیار کارڈ ڈیزائن`)} />
                  ) : null}
                </div>

                {designSource === "product" ? (
                  <div className="flex flex-col gap-4 rounded-2xl bg-ink-2 p-3 sm:flex-row sm:items-center">
                    <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl sm:w-48"><ProductArt product={product} /></div>
                    <div className="text-sm text-white/70">
                      <div className="font-semibold text-white">{pick(lang, product.name, product.nameUr)}</div>
                      <p className="mt-1">{t("We print this design with your names and details. You can ask for colour or small changes in the notes.", "ہم یہ ڈیزائن آپ کے ناموں اور تفصیلات کے ساتھ چھاپیں گے۔ رنگ یا چھوٹی تبدیلی نوٹ میں لکھ دیں۔")}</p>
                    </div>
                  </div>
                ) : designSource === "own" ? (
                  <div className="space-y-4">
                    <div>
                      <label className="label">{t("Design files", "ڈیزائن فائلیں")} ({files.length}/{MAX_DESIGN_FILES})</label>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {files.map((f, i) => (
                          <div key={i} className="relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-ink-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={f} alt="" className="h-full w-full object-cover" />
                            <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="absolute end-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-snow/90 text-xs text-red-300 shadow">✕</button>
                          </div>
                        ))}
                        {files.length < MAX_DESIGN_FILES ? (
                          <label className="grid aspect-square cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-gold/30 bg-gold/[0.03] text-center transition hover:border-gold hover:bg-gold/[0.06]">
                            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
                            <span>
                              <span className="block text-2xl text-gold">＋</span>
                              <span className="mt-1 block px-2 text-xs text-white/60">{t("Add picture", "تصویر لگائیں")}</span>
                            </span>
                          </label>
                        ) : null}
                      </div>
                    </div>
                    <div>
                      <label className="label">{t("…or a link to your files (optional)", "…یا اپنی فائلوں کا لنک (اختیاری)")}</label>
                      <input className="input" dir="ltr" placeholder="https://drive.google.com/…" value={link} onChange={(e) => setLink(e.target.value)} />
                      <p className="mt-1 text-xs text-white/45">{t("For print-ready PDF / AI / CDR files, share a Google Drive or WeTransfer link.", "پرنٹ کے لیے تیار PDF / AI / CDR فائلوں کے لیے گوگل ڈرائیو یا وی ٹرانسفر لنک دیں۔")}</p>
                    </div>
                  </div>
                ) : (
                  <TemplatePicker templates={templates} categories={categories} selected={templateId} onSelect={setTemplateId} />
                )}

                <div>
                  <label className="label">{t("Text to print (names, date, venue, wording)", "چھپنے والی عبارت (نام، تاریخ، جگہ، الفاظ)")}</label>
                  <textarea dir="auto" rows={4} className="input" value={cardText} onChange={(e) => setCardText(e.target.value)} placeholder={t("e.g. Ayesha & Ahmed — Barat, Saturday 12 March, Grand Marquee Lahore…", "مثلاً عائشہ اور احمد — بارات، ہفتہ 12 مارچ، گرینڈ مارکی لاہور…")} />
                  <p className="mt-1 text-xs text-white/45">{t("We'll send you a proof on WhatsApp before printing.", "چھپائی سے پہلے ہم واٹس ایپ پر نمونہ بھیجیں گے۔")}</p>
                </div>
              </div>
            ) : null}

            {/* ---------- 3. delivery ---------- */}
            {step === 2 ? (
              <div className="space-y-5">
                <SectionTitle title={t("Where should we deliver?", "ہم کہاں پہنچائیں؟")} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t("Full name", "پورا نام")}><input className="input" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} /></Field>
                  <Field label={t("Phone / WhatsApp", "فون / واٹس ایپ")}><input className="input" dir="ltr" inputMode="tel" placeholder="0300 1234567" value={d.phone} onChange={(e) => setD({ ...d, phone: e.target.value })} /></Field>
                  <Field label={t("City", "شہر")}><input className="input" value={d.city} onChange={(e) => setD({ ...d, city: e.target.value })} /></Field>
                  <div className="sm:col-span-2">
                    <Field label={t("Full delivery address", "مکمل پتہ")}><textarea rows={2} className="input" value={d.address} onChange={(e) => setD({ ...d, address: e.target.value })} /></Field>
                  </div>
                  <div className="sm:col-span-2">
                    <Field label={t("Notes for us (optional)", "ہمارے لیے نوٹ (اختیاری)")}><textarea rows={2} className="input" value={d.notes} onChange={(e) => setD({ ...d, notes: e.target.value })} placeholder={t("Event date, preferred colours, packing…", "تقریب کی تاریخ، پسندیدہ رنگ، پیکنگ…")} /></Field>
                  </div>
                </div>
              </div>
            ) : null}

            {/* ---------- 4. payment ---------- */}
            {step === 3 ? (
              <div className="space-y-6">
                <SectionTitle title={t("Payment", "ادائیگی")} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Choice active={payNow} onClick={() => setPayNow(true)} icon="✓" title={t("I've paid / paying now", "میں نے ادائیگی کر دی / ابھی کر رہا ہوں")} text={t("Add transaction ID & receipt", "ٹرانزیکشن آئی ڈی اور رسید لگائیں")} />
                  <Choice active={!payNow} onClick={() => setPayNow(false)} icon="⏳" title={t("Pay later", "بعد میں ادائیگی")} text={t("Place the order, pay from My account", "آرڈر دیں، ادائیگی میرے اکاؤنٹ سے")} />
                </div>

                {settings.accounts.length ? (
                  <div>
                    {settings.paymentNote ? <p className="mb-3 text-sm text-white/65">{pick(lang, settings.paymentNote, settings.paymentNoteUr)}</p> : null}
                    <div className="grid gap-3 sm:grid-cols-2">
                      {settings.accounts.map((a, i) => (
                        <AccountCard key={i} account={a} active={payNow && method === a.method} onClick={() => { setMethod(a.method); setPayNow(true); }} />
                      ))}
                    </div>
                  </div>
                ) : null}

                {payNow ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={t("Paid with", "ادائیگی کا طریقہ")}>
                      <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
                        {Object.entries(PAYMENT_METHODS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </Field>
                    <Field label={t("Transaction ID", "ٹرانزیکشن آئی ڈی")}>
                      <input className="input" dir="ltr" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. 0123456789" />
                    </Field>
                    <div className="sm:col-span-2">
                      <ReceiptUpload value={proof} onChange={setProof} onError={setError} />
                    </div>
                  </div>
                ) : (
                  <p className="rounded-2xl bg-amber-300/10 px-4 py-3 text-sm text-amber-300">
                    {t("We start working on your order once the payment is confirmed. You can add the payment later from My account → Print orders.", "ادائیگی کی تصدیق کے بعد ہم آپ کے آرڈر پر کام شروع کریں گے۔ ادائیگی بعد میں ”میرا اکاؤنٹ ← پرنٹ آرڈر“ سے لگا سکتے ہیں۔")}
                  </p>
                )}
              </div>
            ) : null}

            {error ? <p className="mt-5 rounded-xl bg-red-400/10 px-4 py-2.5 text-sm text-red-300">{error}</p> : null}

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-5">
              {step > 0 ? (
                <button type="button" onClick={() => { setError(""); setStep(step - 1); }} className="btn-ghost rounded-full px-5 py-2.5 text-sm text-white">← {t("Back", "واپس")}</button>
              ) : <span />}
              {step < 3 ? (
                <button type="button" onClick={next} className="btn-gold rounded-full px-7 py-3 text-sm">{t("Continue", "آگے")} →</button>
              ) : (
                <button type="button" onClick={submit} disabled={busy} className="btn-gold rounded-full px-7 py-3 text-sm disabled:opacity-60">
                  {busy ? t("Placing order…", "آرڈر بھیجا جا رہا ہے…") : t(`Place order · ${money(totals.total, currency)}`, `آرڈر دیں · ${money(totals.total, currency)}`)}
                </button>
              )}
            </div>
          </div>

          {/* summary */}
          <aside className="glass rounded-3xl p-5 lg:sticky lg:top-24">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t("Order summary", "آرڈر کا خلاصہ")}</div>
            <div className="mt-4 flex gap-3">
              <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-ink-2"><ProductArt product={product} compact /></div>
              <div>
                <div className="text-sm font-semibold text-white">{pick(lang, product.name, product.nameUr)}</div>
                <div className="text-xs text-white/55">{qtyOk ? qtyText(qty) : "—"} × {money(totals.unitPrice, currency)}</div>
              </div>
            </div>
            {designSource === "product" ? (
              <div className="mt-4 text-xs text-white/60">{t("Design: as shown, with your text", "ڈیزائن: جیسا دکھایا، آپ کی عبارت کے ساتھ")}</div>
            ) : designSource === "template" && template ? (
              <div className="mt-4 flex items-center gap-3 rounded-xl bg-ink-2 p-2">
                <div className="w-10 shrink-0 overflow-hidden rounded-md"><InvitationCard template={template} data={defaultData(categories.find((c) => template.categoryIds.includes(c.id)) ?? categories[0])} /></div>
                <div className="text-xs text-white/70">{t("Design", "ڈیزائن")}: <span className="font-medium text-white">{template.name}</span></div>
              </div>
            ) : designSource === "own" && files.length ? (
              <div className="mt-4 text-xs text-white/60">{t(`${files.length} design file(s) attached`, `${files.length} ڈیزائن فائل لگی ہیں`)}</div>
            ) : null}
            <dl className="mt-5 space-y-2 border-t border-white/[0.07] pt-4 text-sm">
              <Row label={t("Subtotal", "ذیلی کل")} value={money(totals.subtotal, currency)} />
              <Row label={t("Delivery", "ترسیل")} value={settings.deliveryFee ? money(settings.deliveryFee, currency) : t("Free", "مفت")} />
              <div className="flex items-baseline justify-between border-t border-white/[0.07] pt-3">
                <dt className="font-semibold text-white">{t("Total", "کل")}</dt>
                <dd className="font-display text-2xl text-gold">{money(totals.total, currency)}</dd>
              </div>
            </dl>
            <div className="mt-4 rounded-xl bg-gold/[0.07] px-3 py-2.5 text-xs leading-relaxed text-white/70">
              🚚 {t(`Made and delivered within ${product.deliveryDays} days after your payment is confirmed.`, `ادائیگی کی تصدیق کے بعد ${product.deliveryDays} دن کے اندر تیار کر کے پہنچا دیا جائے گا۔`)}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

/** The chosen product, and a searchable list to switch to another of the (many) designs. */
function ProductPicker({ products, categories, selected, onSelect, currency }) {
  const { lang, t } = useLang();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState(selected.kind);
  const [q, setQ] = useState("");
  const [preview, setPreview] = useState(false);
  const kinds = categories.filter((c) => products.some((p) => p.kind === c.id));
  const cat = findCategory(categories, selected.kind);
  const U = unitsOf(categories, selected.kind);
  const list = products.filter((p) => (kind === "all" || p.kind === kind) && (!q || `${p.name} ${p.nameUr}`.toLowerCase().includes(q.toLowerCase())));
  const { visible, more, showMore } = useShowMore(list, 24, `${kind}|${q}`, false);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-4 rounded-2xl border border-gold/40 bg-gold/[0.04] p-3 sm:flex-row sm:items-center">
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-ink-2 sm:w-44">
          <ProductArt product={selected} />
          <button type="button" onClick={() => setPreview(true)} className="absolute bottom-2 start-2 rounded-full bg-snow/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
            👁 {t("Preview", "دیکھیں")}
          </button>
        </div>
        {preview ? <DesignPreview product={selected} onClose={() => setPreview(false)} /> : null}
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-gold">{cat ? pick(lang, cat.name, cat.nameUr) : selected.kind}</div>
          <div className="mt-0.5 font-semibold text-white">{pick(lang, selected.name, selected.nameUr)}</div>
          {selected.description ? <p className="mt-1 line-clamp-2 text-sm text-white/55">{pick(lang, selected.description, selected.descriptionUr)}</p> : null}
          <div className="mt-1.5 text-xs text-white/60">
            {money(selected.price, currency)} / {t(U.one, U.ur)} · {t(`min ${selected.minQty}`, `کم از کم ${selected.minQty}`)} · ⏱ {t(`${selected.deliveryDays} days`, `${selected.deliveryDays} دن`)}
          </div>
        </div>
        <button type="button" onClick={() => setOpen((o) => !o)} className="btn-ghost shrink-0 rounded-full px-4 py-2 text-sm text-white">
          {open ? t("Close", "بند کریں") : t("Change design", "ڈیزائن بدلیں")}
        </button>
      </div>

      {open ? (
        <div className="space-y-3 rounded-2xl border border-white/10 p-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <select className="input !py-2 sm:max-w-[16rem]" value={kind} onChange={(e) => setKind(e.target.value)} aria-label={t("Category", "قسم")}>
              <option value="all">{t("All categories", "تمام اقسام")}</option>
              {kinds.map((c) => <option key={c.id} value={c.id}>{c.icon} {pick(lang, c.name, c.nameUr)}</option>)}
            </select>
            <input className="input !py-2" placeholder={t("Search…", "تلاش…")} value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="grid max-h-[26rem] grid-cols-2 gap-2 overflow-y-auto pe-1 sm:grid-cols-3">
            {visible.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => { onSelect(p); setOpen(false); }}
                className={cn("overflow-hidden rounded-xl border text-start transition", p.id === selected.id ? "border-gold ring-1 ring-gold" : "border-white/10 hover:border-gold/50")}
              >
                <div className="aspect-[4/3] bg-ink-2"><ProductArt product={p} compact /></div>
                <div className="p-2">
                  <div className="line-clamp-2 text-xs font-medium text-white">{pick(lang, p.name, p.nameUr)}</div>
                  <div className="text-[11px] text-white/50">{money(p.price, currency)} · {t(`min ${p.minQty}`, `کم از کم ${p.minQty}`)}</div>
                </div>
              </button>
            ))}
            {more ? (
              <button type="button" onClick={showMore} className="col-span-full rounded-xl bg-white/5 py-2 text-xs text-white/70">{t("Show more", "مزید")}</button>
            ) : null}
          </div>
          {list.length === 0 ? <p className="text-center text-sm text-white/50">{t("Nothing found.", "کچھ نہیں ملا۔")}</p> : null}
        </div>
      ) : null}
    </div>
  );
}

function SectionTitle({ title }) {
  return <h2 className="font-display text-2xl text-white">{title}</h2>;
}

function Field({ label, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <dt className="text-white/60">{label}</dt>
      <dd className="text-white">{value}</dd>
    </div>
  );
}

function Choice({ active, onClick, icon, title, text }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn("flex items-start gap-3 rounded-2xl border p-4 text-start transition", active ? "border-gold bg-gold/[0.06] ring-1 ring-gold" : "border-white/10 hover:border-gold/40")}
    >
      <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm", active ? "bg-gold text-snow" : "bg-white/5 text-white/60")}>{icon}</span>
      <span>
        <span className="block text-sm font-semibold text-white">{title}</span>
        <span className="block text-xs text-white/55">{text}</span>
      </span>
    </button>
  );
}

function AccountCard({ account, active, onClick }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={cn("rounded-2xl border p-4 transition", active ? "border-gold bg-gold/[0.05]" : "border-white/10")}>
      <button type="button" onClick={onClick} className="block w-full text-start">
        <div className="text-xs font-semibold uppercase tracking-wider text-gold">{PAYMENT_METHODS[account.method]}</div>
        <div className="mt-1 text-sm text-white/70">{account.title}</div>
      </button>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span dir="ltr" className="font-mono text-sm font-semibold text-white">{account.number}</span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(account.number.replace(/\s/g, "")).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            });
          }}
          className="rounded-lg bg-white/5 px-2.5 py-1 text-xs text-white/70 hover:bg-white/10"
        >
          {copied ? "✓" : "Copy"}
        </button>
      </div>
    </div>
  );
}

export function ReceiptUpload({ value, onChange, onError }) {
  const { t } = useLang();
  return (
    <div>
      <label className="label">{t("Receipt screenshot", "رسید کا اسکرین شاٹ")}</label>
      {value ? (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="h-24 w-24 rounded-xl border border-white/10 object-cover" />
          <button type="button" onClick={() => onChange("")} className="text-sm text-red-300">{t("Remove", "ہٹائیں")}</button>
        </div>
      ) : (
        <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-gold/30 bg-gold/[0.03] px-4 py-4 transition hover:border-gold">
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try {
                onChange(await imageFileToDataUrl(f, 1400, 0.82));
              } catch {
                onError(t("Please choose a picture (JPG / PNG).", "تصویر (JPG / PNG) منتخب کریں۔"));
              }
            }}
          />
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold/10 text-gold">⬆</span>
          <span className="text-sm text-white/65">{t("Upload the payment screenshot", "ادائیگی کا اسکرین شاٹ اپ لوڈ کریں")}</span>
        </label>
      )}
    </div>
  );
}

function TemplatePicker({ templates, categories, selected, onSelect }) {
  const { lang, t } = useLang();
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const catById = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);
  const list = templates.filter(
    (x) => x.categoryIds.some((id) => catById[id]) && (cat === "all" || x.categoryIds.includes(cat)) && (!q || x.name.toLowerCase().includes(q.toLowerCase())),
  );
  const { visible, more, showMore } = useShowMore(list, 12, `${cat}|${q}`, false);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input className="input" placeholder={t("Search designs…", "ڈیزائن تلاش کریں…")} value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input sm:max-w-[220px]" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">{t("All events", "تمام تقریبات")}</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{catName(lang, c)}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {visible.map((x) => {
          const c = catById[cat] ?? catById[x.categoryIds.find((id) => catById[id])];
          const on = x.id === selected;
          return (
            <button key={x.id} type="button" onClick={() => onSelect(x.id)} className="group text-start">
              <div className={cn("relative overflow-hidden rounded-xl transition", on ? "ring-[3px] ring-gold ring-offset-2" : "ring-1 ring-white/10 group-hover:ring-gold/50")}>
                <InvitationCard template={x} data={defaultData(c)} />
                {on ? <span className="absolute end-2 top-2 z-30 grid h-7 w-7 place-items-center rounded-full bg-gold text-sm text-snow shadow">✓</span> : null}
              </div>
              <div className={cn("mt-1.5 truncate text-xs", on ? "font-semibold text-gold" : "text-white/70")}>{x.name}</div>
            </button>
          );
        })}
      </div>
      {list.length === 0 ? <p className="text-center text-sm text-white/50">{t("No designs match.", "کوئی ڈیزائن نہیں ملا۔")}</p> : null}
      {more ? (
        <div className="text-center">
          <button type="button" onClick={showMore} className="btn-ghost rounded-full px-5 py-2 text-sm text-white">{t("Show more designs", "مزید ڈیزائن")}</button>
        </div>
      ) : null}
    </div>
  );
}

function Success({ done, product, qty, qtyText, totals, currency, whatsapp }) {
  const { lang, t } = useLang();
  const msg = `Salam! I placed print order ${done.orderNo} — ${product.name}, ${qty} pcs, total ${money(totals.total, currency)}.`;
  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 -z-10 h-[420px] bg-aurora" />
      <div className="mx-auto max-w-xl px-5 pb-20 pt-32 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gold text-4xl text-snow shadow-[0_20px_40px_-15px_rgba(59,74,31,0.6)]">✓</div>
        <h1 className="mt-6 font-display text-4xl text-white">{t("Order placed!", "آرڈر موصول ہو گیا!")}</h1>
        <p className="mt-3 text-white/65">
          {t("Your order number is", "آپ کا آرڈر نمبر ہے")} <span dir="ltr" className="font-mono font-semibold text-gold">{done.orderNo}</span>
        </p>
        <div className="glass mt-8 rounded-3xl p-6 text-start text-sm">
          <Row label={pick(lang, product.name, product.nameUr)} value={qtyText(qty)} />
          <div className="mt-2"><Row label={t("Total", "کل")} value={money(totals.total, currency)} /></div>
          <p className="mt-4 border-t border-white/[0.07] pt-4 text-white/65">
            {done.paid
              ? t(`We're checking your payment. Once confirmed, your order is made and delivered within ${product.deliveryDays} days.`, `ہم آپ کی ادائیگی چیک کر رہے ہیں۔ تصدیق کے بعد ${product.deliveryDays} دن میں آرڈر تیار کر کے پہنچا دیا جائے گا۔`)
              : t("Pay whenever you're ready from My account → Print orders. We start once the payment is confirmed.", "جب چاہیں ”میرا اکاؤنٹ ← پرنٹ آرڈر“ سے ادائیگی کریں۔ تصدیق کے بعد کام شروع ہوگا۔")}
          </p>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/account?tab=print" className="btn-gold rounded-full px-6 py-3 text-sm">{t("Track my order", "اپنا آرڈر دیکھیں")}</Link>
          {whatsapp ? (
            <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer" className="btn-ghost inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm text-white">
              <WhatsIcon className="h-4 w-4 text-emerald-300" /> {t("Send on WhatsApp", "واٹس ایپ پر بھیجیں")}
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
