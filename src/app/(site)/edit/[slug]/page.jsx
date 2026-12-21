import Link from "next/link";
import { Editor } from "@/components/editor/Editor";
import { getCategory, getInvitation, getSettings, getTemplates, hasActivePlan } from "@/lib/db";
import { getT } from "@/lib/i18n-server";
import { siteUrl } from "@/lib/utils";

export const metadata = { title: "Edit invitation", robots: { index: false } };

export default async function EditPage({
  params,
  searchParams,
}) {
  const { slug } = await params;
  const { token, new: isNew } = await searchParams;
  const inv = await getInvitation(slug);
  const { t } = await getT();

  if (!inv || !token || inv.editToken !== token) {
    return (
      <div className="mx-auto max-w-md px-5 pt-40 text-center">
        <div className="text-5xl">🔒</div>
        <h1 className="mt-4 font-display text-3xl text-white">{t("Edit link not valid", "ایڈٹ لنک درست نہیں")}</h1>
        <p className="mt-3 text-white/55">
          {t("This edit link is incorrect or expired. Open it from ", "یہ ایڈٹ لنک غلط ہے یا ختم ہو چکا ہے۔ اسے ")}
          <Link href="/my-invitations" className="text-gold underline">{t("My Invitations", "میرے دعوت نامے")}</Link>
          {t(" on the device you created it on, or contact support.", " سے اسی ڈیوائس پر کھولیں جہاں بنایا تھا، یا ہم سے رابطہ کریں۔")}
        </p>
      </div>
    );
  }

  const category = await getCategory(inv.categoryId);
  const [templates, settings, planActive] = await Promise.all([
    getTemplates({ categoryId: inv.categoryId, includeInactive: false, customerId: inv.customerId }),
    getSettings(),
    hasActivePlan(inv.customerId),
  ]);
  // Make sure the current template is selectable even if admin deactivated it later.
  const all = templates.some((t) => t.id === inv.templateId)
    ? templates
    : [...(await getTemplates({ includeInactive: true, customerId: inv.customerId })).filter((t) => t.id === inv.templateId), ...templates];

  if (!category) return null;

  return (
    <Editor
      mode="edit"
      category={category}
      templates={all}
      initialTemplateId={inv.templateId}
      initialData={{ ...inv.data, passwordHash: inv.data.passwordHash ? "set" : "" }}
      currency={settings.currency}
      adminWhatsapp={settings.whatsappNumber}
      siteUrl={siteUrl()}
      slug={inv.slug}
      token={token}
      paid={inv.paid}
      planActive={planActive}
      rsvps={inv.rsvps}
      guests={inv.guests}
      wishes={inv.wishes}
      views={inv.views}
      justCreated={isNew === "1"}
    />
  );
}
