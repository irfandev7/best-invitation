"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { ReceiptUpload } from "@/components/print/PrintOrderForm";
import { money, ORDER_STATUSES, ORDER_TRACK, PAYMENT_METHODS, shortDate } from "@/lib/print";
import { cn } from "@/lib/utils";

const TONES = {
  amber: "bg-amber-300/15 text-amber-300",
  sky: "bg-sky-300/15 text-sky-300",
  emerald: "bg-emerald-300/15 text-emerald-300",
  violet: "bg-violet-200/15 text-violet-200",
  red: "bg-red-300/15 text-red-300",
};

/** The customer's bulk print orders: progress, delivery date, paying later and cancelling. */
export function PrintOrders({ orders, accounts, currency, templateNames }) {
  const { t } = useLang();
  if (!orders.length) {
    return (
      <div className="glass rounded-3xl p-10 text-center">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gold/10 text-gold">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true"><path d="M4 8 12 4l8 4v8l-8 4-8-4V8Zm0 0 8 4 8-4M12 12v8" /></svg>
        </div>
        <div className="font-display text-2xl text-white">{t("No print orders yet", "ابھی کوئی پرنٹ آرڈر نہیں")}</div>
        <p className="mt-2 text-sm text-white/55">{t("Order printed cards and boxes in bulk, your own design or one of ours.", "چھپے ہوئے کارڈ اور ڈبے تھوک میں منگوائیں، اپنا ڈیزائن یا ہمارا۔")}</p>
        <Link href="/print" className="btn-gold mt-6 inline-block rounded-full px-6 py-3 text-sm">{t("See products", "مصنوعات دیکھیں")}</Link>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-white/55">{t(`${orders.length} order(s)`, `${orders.length} آرڈر`)}</div>
        <Link href="/print/order" className="btn-gold rounded-full px-5 py-2.5 text-sm">+ {t("New print order", "نیا پرنٹ آرڈر")}</Link>
      </div>
      {orders.map((o) => <OrderCard key={o.id} o={o} accounts={accounts} currency={currency} templateName={templateNames[o.templateId]} />)}
    </div>
  );
}

function OrderCard({ o, accounts, currency, templateName }) {
  const { lang, t } = useLang();
  const router = useRouter();
  const [paying, setPaying] = useState(false);
  const [method, setMethod] = useState(accounts[0]?.method ?? "jazzcash");
  const [ref, setRef] = useState("");
  const [proof, setProof] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const s = ORDER_STATUSES[o.status] ?? ORDER_STATUSES.awaiting_payment;
  const step = ORDER_TRACK.indexOf(o.status);
  const canPay = !o.paid && ["awaiting_payment", "payment_review"].includes(o.status);

  async function act(body) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/print/orders/${o.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong");
      setPaying(false);
      router.refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const labels = {
    awaiting_payment: t("Ordered", "آرڈر"),
    payment_review: t("Payment check", "ادائیگی کی جانچ"),
    confirmed: t("Confirmed", "تصدیق"),
    printing: t("Making", "تیاری"),
    shipped: t("On the way", "راستے میں"),
    delivered: t("Delivered", "پہنچ گیا"),
  };

  return (
    <div className="glass rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span dir="ltr" className="font-mono text-sm font-semibold text-gold">{o.orderNo}</span>
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${TONES[s.tone]}`}>{lang === "ur" ? s.ur : s.en}</span>
          </div>
          <div className="mt-1 font-semibold text-white">{o.productName}</div>
          <div className="text-sm text-white/55">
            {o.quantity.toLocaleString("en-US")} {t("pcs", "عدد")} · {o.designSource === "product" ? t("Design as shown", "دکھایا گیا ڈیزائن") : o.designSource === "template" ? `${t("Invitation design", "دعوت نامے کا ڈیزائن")}: ${templateName ?? "-"}` : t("Your design", "آپ کا ڈیزائن")} · {t("placed", "آرڈر")} {shortDate(o.createdAt)}
          </div>
        </div>
        <div className="text-end">
          <div className="font-display text-2xl text-white">{money(o.total, currency)}</div>
          {o.dueDate && o.status !== "cancelled" ? (
            <div className="text-xs text-white/55">{o.status === "delivered" ? t("Delivered", "پہنچ گیا") : t("Delivery by", "ترسیل تک")} <b className="text-gold">{shortDate(o.dueDate)}</b></div>
          ) : !o.paid && o.status !== "cancelled" ? (
            <div className="text-xs text-white/55">{t(`Ready ${o.deliveryDays} days after payment`, `ادائیگی کے ${o.deliveryDays} دن بعد تیار`)}</div>
          ) : null}
        </div>
      </div>

      {/* progress: a dot for each step, joined by a line that fills as the order moves on */}
      {o.status !== "cancelled" ? (
        <ol className="mt-6 grid grid-cols-6">
          {ORDER_TRACK.map((k, i) => (
            <li key={k} className="relative flex flex-col items-center text-center">
              {i ? <span aria-hidden="true" className={cn("absolute end-1/2 top-[9px] h-0.5 w-full", i <= step ? "bg-gold" : "bg-white/10")} /> : null}
              <span
                className={cn(
                  "relative grid h-5 w-5 place-items-center rounded-full border-2 text-[10px] font-bold",
                  i < step ? "border-gold bg-gold text-snow" : i === step ? "border-gold bg-snow text-gold ring-4 ring-gold/15" : "border-white/15 bg-snow text-white/30",
                )}
              >
                {i < step ? "✓" : ""}
              </span>
              <span className={cn("mt-1.5 hidden text-[11px] leading-tight sm:block", i === step ? "font-semibold text-white" : i < step ? "text-gold" : "text-white/35")}>{labels[k]}</span>
            </li>
          ))}
        </ol>
      ) : null}

      {o.adminNote ? (
        <div className="mt-4 rounded-2xl bg-gold/[0.07] px-4 py-3 text-sm text-white/80">
          <span className="font-semibold text-gold">{t("Message from Dastak Dai", "دستک دے کی طرف سے پیغام")}: </span>
          <span dir="auto" className="whitespace-pre-wrap">{o.adminNote}</span>
        </div>
      ) : null}
      {o.tracking ? <div className="mt-3 text-sm text-white/70">🚚 {t("Courier / tracking", "کورئیر / ٹریکنگ")}: <span dir="ltr" className="font-medium text-white">{o.tracking}</span></div> : null}
      {o.status === "payment_review" ? <p className="mt-4 text-sm text-sky-300">{t("Thanks! We're checking your payment, usually within a few hours.", "شکریہ! ہم آپ کی ادائیگی چیک کر رہے ہیں، عموماً چند گھنٹوں میں۔")}</p> : null}

      {canPay ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => setPaying((v) => !v)} className="btn-gold rounded-full px-5 py-2 text-sm">
            {o.status === "payment_review" ? t("Update payment details", "ادائیگی کی تفصیل بدلیں") : t("Add payment", "ادائیگی لگائیں")}
          </button>
          {o.status === "awaiting_payment" ? (
            <button disabled={busy} onClick={() => confirm(t("Cancel this order?", "یہ آرڈر منسوخ کریں؟")) && act({ action: "cancel" })} className="rounded-full px-4 py-2 text-sm text-red-300 hover:bg-red-300/10">
              {t("Cancel order", "آرڈر منسوخ کریں")}
            </button>
          ) : null}
        </div>
      ) : null}

      {paying ? (
        <div className="mt-4 space-y-4 rounded-2xl border border-white/10 p-4">
          <div className="grid gap-2 sm:grid-cols-2">
            {accounts.map((a, i) => (
              <div key={i} className="rounded-xl bg-ink-2 px-3 py-2 text-sm">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-gold">{PAYMENT_METHODS[a.method]}</div>
                <div className="text-white/65">{a.title}</div>
                <div dir="ltr" className="font-mono font-semibold text-white">{a.number}</div>
              </div>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">{t("Paid with", "ادائیگی کا طریقہ")}</label>
              <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
                {Object.entries(PAYMENT_METHODS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="label">{t("Transaction ID", "ٹرانزیکشن آئی ڈی")}</label>
              <input className="input" dir="ltr" value={ref} onChange={(e) => setRef(e.target.value)} />
            </div>
          </div>
          <ReceiptUpload value={proof} onChange={setProof} onError={setError} />
          <button disabled={busy || (!ref.trim() && !proof)} onClick={() => act({ action: "pay", paymentMethod: method, paymentRef: ref, paymentProof: proof })} className="btn-gold rounded-full px-6 py-2.5 text-sm disabled:opacity-50">
            {busy ? t("Sending…", "بھیجا جا رہا ہے…") : t(`Send payment of ${money(o.total, currency)}`, `${money(o.total, currency)} کی ادائیگی بھیجیں`)}
          </button>
        </div>
      ) : null}
      {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}
    </div>
  );
}
