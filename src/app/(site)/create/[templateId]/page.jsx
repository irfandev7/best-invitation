import { notFound, redirect } from "next/navigation";
import { Editor } from "@/components/editor/Editor";
import { getCustomer } from "@/lib/customerAuth";
import { getCategory, getSettings, getTemplate, getTemplates, hasActivePlan, visibleTo } from "@/lib/db";
import { defaultData, siteUrl } from "@/lib/utils";
import { NO_INDEX } from "@/lib/seo";

export const metadata = { title: "Customise your invitation", ...NO_INDEX };

export default async function CreatePage({
  params,
  searchParams,
}) {
  const { templateId } = await params;
  const { category: catSlug, design } = await searchParams;
  const template = await getTemplate(templateId);
  if (!template || !template.active) notFound();
  const me = await getCustomer();
  // Private custom design: only its customer may use it.
  if (template.customerId && !me) redirect(`/login?next=/create/${template.id}`);
  if (!visibleTo(template, me?.id)) notFound();

  let category = catSlug ? await getCategory(catSlug) : null;
  if (!category || !template.categoryIds.includes(category.id)) category = await getCategory(template.categoryIds[0]);
  if (!category) notFound();

  const [templates, settings, planActive] = await Promise.all([getTemplates({ categoryId: category.id, customerId: me?.id }), getSettings(), hasActivePlan(me?.id)]);

  return (
    <Editor
      mode="create"
      category={category}
      templates={templates}
      initialTemplateId={template.id}
      initialData={defaultData(category)}
      currency={settings.currency}
      adminWhatsapp={settings.whatsappNumber}
      siteUrl={siteUrl()}
      owner={me ? { name: me.name, phone: me.phone } : null}
      planActive={planActive}
      fromDesign={design === "1"}
    />
  );
}
