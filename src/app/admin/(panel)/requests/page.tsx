import { RequestsManager, type AdminRequest } from "@/components/admin/RequestsManager";
import { readDB } from "@/lib/db";

export const metadata = { title: "Change requests" };

export default async function RequestsPage() {
  const db = await readDB();
  const list: AdminRequest[] = [...db.requests]
    .sort((a, b) => (a.status === b.status ? b.createdAt.localeCompare(a.createdAt) : a.status === "open" ? -1 : 1))
    .map((r) => {
      const c = db.customers.find((x) => x.id === r.customerId);
      const inv = r.invitationSlug ? db.invitations.find((i) => i.slug === r.invitationSlug) : undefined;
      const t = inv ? db.templates.find((x) => x.id === inv.templateId) : undefined;
      return {
        ...r,
        customerName: c?.name ?? "Deleted customer",
        customerEmail: c?.email ?? "",
        customerPhone: c?.phone ?? "",
        invitationLabel: inv ? `${[inv.data.name1, inv.data.name2].filter(Boolean).join(" & ")} — ${inv.data.title} (${t?.name ?? "?"})` : "",
      };
    });
  return <RequestsManager requests={list} />;
}
