import { InvitationsManager } from "@/components/admin/InvitationsManager";
import { readDB, toPublic } from "@/lib/db";

export default async function AdminInvitations() {
  const db = await readDB();
  const list = [...db.invitations].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(toPublic);
  return (
    <InvitationsManager
      invitations={list}
      templates={db.templates.map((t) => ({ id: t.id, name: t.name }))}
      categories={db.categories.map((c) => ({ id: c.id, name: c.name, icon: c.icon }))}
      currency={db.settings.currency}
    />
  );
}
