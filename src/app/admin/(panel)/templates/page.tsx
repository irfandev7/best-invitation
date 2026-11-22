import { TemplatesManager, type DesignRequestContext } from "@/components/admin/TemplatesManager";
import { readDB } from "@/lib/db";

export default async function AdminTemplates({ searchParams }: { searchParams: Promise<{ request?: string }> }) {
  const { request: requestId } = await searchParams;
  const db = await readDB();
  const usage = Object.fromEntries(db.templates.map((t) => [t.id, db.invitations.filter((i) => i.templateId === t.id).length]));
  const customers = [...db.customers].sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ id: c.id, name: c.name, email: c.email }));

  // Opened from a customer's custom-design request: start a private template for them.
  const r = requestId ? db.requests.find((x) => x.id === requestId && x.kind === "design" && !x.templateId) : undefined;
  const fromRequest: DesignRequestContext | null = r
    ? { requestId: r.id, customerId: r.customerId, categoryId: r.categoryId ?? "", message: r.message, images: r.images ?? [] }
    : null;

  return (
    <TemplatesManager
      templates={db.templates}
      categories={[...db.categories].sort((a, b) => a.order - b.order)}
      usage={usage}
      currency={db.settings.currency}
      customers={customers}
      fromRequest={fromRequest}
    />
  );
}
