import { RequestsManager } from "@/components/admin/RequestsManager";
import { requireAdmin } from "@/lib/auth";
import { getAllTemplates, getCategories, listCustomers, listInvitations, listRequests } from "@/lib/db";

export const metadata = { title: "Requests" };

export default async function RequestsPage() {
  await requireAdmin();
  const [requests, customers, templates, categories] = await Promise.all([listRequests(), listCustomers(), getAllTemplates(), getCategories(true)]);
  const invitations = await listInvitations({ slugs: [...new Set(requests.map((r) => r.invitationSlug).filter(Boolean))] });
  const list = requests
    .sort((a, b) => (a.status === b.status ? b.createdAt.localeCompare(a.createdAt) : a.status === "open" ? -1 : 1))
    .map((r) => {
      const c = customers.find((x) => x.id === r.customerId);
      const inv = r.invitationSlug ? invitations.find((i) => i.slug === r.invitationSlug) : undefined;
      const t = inv ? templates.find((x) => x.id === inv.templateId) : undefined;
      const cat = r.categoryId ? categories.find((x) => x.id === r.categoryId) : undefined;
      const made = r.templateId ? templates.find((x) => x.id === r.templateId) : undefined;
      return {
        ...r,
        customerName: c?.name ?? "Deleted customer",
        customerEmail: c?.email ?? "",
        customerPhone: c?.phone ?? "",
        invitationLabel: inv ? `${[inv.data.name1, inv.data.name2].filter(Boolean).join(" & ")} — ${inv.data.title} (${t?.name ?? "?"})` : "",
        categoryLabel: cat ? `${cat.icon} ${cat.name}` : "",
        templateName: made?.name ?? "",
      };
    });
  return <RequestsManager requests={list} />;
}
