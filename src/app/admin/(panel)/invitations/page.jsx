import { InvitationsManager } from "@/components/admin/InvitationsManager";
import { requireAdmin } from "@/lib/auth";
import { getAllTemplates, getCategories, getSettings, listInvitations, toPublic } from "@/lib/db";

export default async function AdminInvitations() {
  await requireAdmin();
  const [invitations, templates, categories, settings] = await Promise.all([listInvitations({ children: true }), getAllTemplates(), getCategories(true), getSettings()]);
  return (
    <InvitationsManager
      // Photos and the password hash aren't needed in the list and would make the page huge.
      invitations={invitations.map((i) => ({ ...toPublic(i), data: { ...i.data, photoUrl: "", gallery: [], passwordHash: "" } }))}
      templates={templates.map((t) => ({ id: t.id, name: t.name }))}
      categories={categories.map((c) => ({ id: c.id, name: c.name, icon: c.icon }))}
      currency={settings.currency}
    />
  );
}
