"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MY_KEY, type MyInvite } from "@/components/editor/Editor";
import { useT } from "@/components/i18n/LangProvider";

export default function MyInvitationsPage() {
  const t = useT();
  const [list, setList] = useState<MyInvite[] | null>(null);
  useEffect(() => {
    try {
      setList(JSON.parse(localStorage.getItem(MY_KEY) || "[]"));
    } catch {
      setList([]);
    }
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-5 pb-10 pt-32">
      <h1 className="font-display text-4xl text-white">{t("My Invitations", "میرے دعوت نامے")}</h1>
      <p className="mt-2 text-white/55">{t("Invitations created on this device. Keep your edit links safe.", "اس ڈیوائس پر بنائے گئے دعوت نامے۔ اپنے ایڈٹ لنک محفوظ رکھیں۔")}</p>
      <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-gold/30 bg-gold/10 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-white/80">
          {t("Create a free account to see your designs on any phone or computer, and request changes.", "مفت اکاؤنٹ بنائیں تاکہ اپنے ڈیزائن کسی بھی فون یا کمپیوٹر پر دیکھ سکیں اور تبدیلی کی درخواست بھیج سکیں۔")}
        </p>
        <Link href="/account" className="btn-gold shrink-0 rounded-full px-5 py-2 text-sm">{t("My account", "میرا اکاؤنٹ")}</Link>
      </div>
      {list === null ? null : list.length === 0 ? (
        <div className="glass mt-10 rounded-3xl p-10 text-center">
          <div className="text-5xl">💌</div>
          <p className="mt-4 text-white/70">{t("You haven't created any invitations yet.", "آپ نے ابھی تک کوئی دعوت نامہ نہیں بنایا۔")}</p>
          <Link href="/categories" className="btn-gold mt-6 inline-block rounded-full px-6 py-3">{t("Create your first invitation", "اپنا پہلا دعوت نامہ بنائیں")}</Link>
        </div>
      ) : (
        <div className="mt-8 space-y-3">
          {list.map((i) => (
            <div key={i.slug} className="glass flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-semibold text-white">{i.names || i.title}</div>
                <div className="text-sm text-white/50">{i.title} • /i/{i.slug}</div>
              </div>
              <div className="flex gap-2">
                <Link href={`/i/${i.slug}`} target="_blank" className="btn-ghost rounded-full px-4 py-2 text-sm text-white">{t("View", "دیکھیں")}</Link>
                <Link href={`/edit/${i.slug}?token=${i.token}`} className="btn-gold rounded-full px-4 py-2 text-sm">{t("Edit & Share", "ترمیم اور شیئر")}</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
