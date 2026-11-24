import { TemplatesManager } from "@/components/admin/TemplatesManager";
import { requireAdmin } from "@/lib/auth";
import { getAllTemplates, getCategories, getRequest, getSettings, invitationCountsBy, listCustomers } from "@/lib/db";

export default async function AdminTemplates({ searchParams }) {
  await requireAdmin();
  const { request: requestId } = await searchParams;
  const [templates, categories, usage, allCustomers, settings] = await Promise.all([
    getAllTemplates(),
    getCategories(true),
    invitationCountsBy("template_id"),
    listCustomers(),
    getSettings(),
  ]);
  const customers = allCustomers.sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ id: c.id, name: c.name, email: c.email }));

  // Opened from a customer's custom-design request: start a private template for them.
  const found = typeof requestId === "string" ? await getRequest(requestId) : null;
  const r = found?.kind === "design" && !found.templateId ? found : undefined;
  const fromRequest = r
    ? { requestId: r.id, customerId: r.customerId, categoryId: r.categoryId ?? "", message: r.message, images: r.images ?? [] }
    : null;

  return (
    <TemplatesManager
      templates={templates}
      categories={categories}
      usage={Object.fromEntries(templates.map((t) => [t.id, usage[t.id] ?? 0]))}
      currency={settings.currency}
      customers={customers}
      fromRequest={fromRequest}
    />
  );
}
