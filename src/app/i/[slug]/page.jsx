import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InviteView } from "@/components/invite/InviteView";
import { PasswordGate } from "@/components/invite/PasswordGate";
import { getCategory, getInvitation, getTemplate, hasActivePlan, toGuestView } from "@/lib/db";
import { makeT } from "@/lib/i18n";
import { unlockCookieName, unlockCookieValue } from "@/lib/owner";
import { formatDateParts, formatTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const inv = await getInvitation((await params).slug);
  if (!inv) return { title: "Invitation" };
  const names = [inv.data.name1, inv.data.name2].filter(Boolean).join(" & ");
  const title = `You're invited - ${names} • ${inv.data.title}`;
  const locked = inv.data.privacy === "personal" || !!inv.data.passwordHash;
  const description = locked
    ? "Tap to open your invitation."
    : `${formatDateParts(inv.data.date).full}${inv.data.time ? " at " + formatTime(inv.data.time) : ""} • ${inv.data.venue}`;
  return { title: { absolute: title }, description, openGraph: { title, description, type: "website" }, robots: { index: false, follow: false } };
}

function Notice({ icon, title, text, lang }) {
  const t = makeT(lang);
  return (
    <div lang={lang} dir={lang === "ur" ? "rtl" : "ltr"} className="grid min-h-screen place-items-center bg-ink px-5 text-center">
      <div className="max-w-md">
        <div className="text-5xl">{icon}</div>
        <h1 className="mt-4 font-display text-3xl text-white">{title}</h1>
        <p className="mt-3 text-white/60">{text}</p>
        <Link href="/" className="btn-gold mt-6 inline-block rounded-full px-6 py-3">
          {t("Create your own invitation", "اپنا دعوت نامہ بنائیں")}
        </Link>
      </div>
    </div>
  );
}

export default async function InvitePage({ params, searchParams }) {
  const { slug } = await params;
  const { g } = await searchParams;
  const inv = await getInvitation(slug);
  if (!inv) notFound();
  const [template, category] = await Promise.all([getTemplate(inv.templateId), getCategory(inv.categoryId)]);
  if (!template || !category) notFound();

  const lang = inv.data.uiLang === "ur" ? "ur" : "en";
  const t = makeT(lang);
  if (inv.status !== "active") return <Notice lang={lang} icon="💌" title={t("This invitation is no longer available", "یہ دعوت نامہ اب دستیاب نہیں")} text="" />;

  const guestRec = g ? inv.guests.find((x) => x.code === g) : undefined;
  const guest = guestRec ? { code: guestRec.code, name: guestRec.name, functionIds: guestRec.functionIds, maxPeople: guestRec.maxPeople } : null;

  if (inv.data.privacy === "personal" && !guest) {
    return (
      <Notice
        lang={lang}
        icon="🔒"
        title={t("This is a private invitation", "یہ ایک نجی دعوت نامہ ہے")}
        text={t("It can only be opened from the personal link the family sent you on WhatsApp.", "یہ صرف اس ذاتی لنک سے کھلتا ہے جو خاندان نے آپ کو واٹس ایپ پر بھیجا ہے۔")}
      />
    );
  }

  // Personal links skip the password; everyone else must unlock once.
  if (inv.data.passwordHash && !guest) {
    const cookie = (await cookies()).get(unlockCookieName(slug))?.value;
    if (cookie !== unlockCookieValue(slug, inv.data.passwordHash)) {
      return <PasswordGate lang={lang} slug={slug} p={template.palette} names={[inv.data.name1, inv.data.name2].filter(Boolean).join(" & ")} />;
    }
  }

  // A premium card needs no payment of its own while its owner's plan is running.
  const watermark = inv.price > 0 && !inv.paid && !(await hasActivePlan(inv.customerId));
  return <InviteView invitation={toGuestView(inv)} template={template} categoryIcon={category.icon} categoryId={category.id} categoryColor={category.color} watermark={watermark} guest={guest} />;
}
