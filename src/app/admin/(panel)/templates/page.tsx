import { TemplatesManager } from "@/components/admin/TemplatesManager";
import { readDB } from "@/lib/db";

export default async function AdminTemplates() {
  const db = await readDB();
  const usage = Object.fromEntries(db.templates.map((t) => [t.id, db.invitations.filter((i) => i.templateId === t.id).length]));
  return <TemplatesManager templates={db.templates} categories={[...db.categories].sort((a, b) => a.order - b.order)} usage={usage} currency={db.settings.currency} />;
}
