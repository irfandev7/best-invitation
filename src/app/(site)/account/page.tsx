import { redirect } from "next/navigation";
import { AccountDashboard, type AccountCustomDesign, type AccountInvitation, type AccountRequest } from "@/components/account/AccountDashboard";
import { getCustomer, publicCustomer } from "@/lib/customerAuth";
import { readDB } from "@/lib/db";
import { defaultData, siteUrl } from "@/lib/utils";

export const metadata = { title: "My account", robots: { index: false } };

export default async function AccountPage() {
  const me = await getCustomer();
  if (!me) redirect("/login?next=/account");
  const db = await readDB();

  const invitations: AccountInvitation[] = db.invitations
    .filter((i) => i.customerId === me.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .flatMap((i) => {
      const template = db.templates.find((t) => t.id === i.templateId);
      const category = db.categories.find((c) => c.id === i.categoryId);
      if (!template || !category) return [];
      return [
        {
          slug: i.slug,
          editToken: i.editToken,
          data: { ...i.data, passwordHash: "" },
          template,
          categoryName: category.name,
          categoryNameUr: category.nameUr ?? "",
          categoryIcon: category.icon,
          categoryId: category.id,
          categoryColor: category.color,
          price: i.price,
          paid: i.paid,
          status: i.status,
          views: i.views,
          rsvps: i.rsvps.length,
          guestsComing: i.rsvps.reduce((s, r) => s + (r.attending ? r.guests : 0), 0),
          guests: i.guests.length,
          pendingWishes: i.wishes.filter((w) => !w.approved).length,
          createdAt: i.createdAt,
          updatedAt: i.updatedAt,
        },
      ];
    });

  const requests: AccountRequest[] = db.requests
    .filter((r) => r.customerId === me.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((r) => ({
      id: r.id,
      invitationSlug: r.invitationSlug,
      message: r.message,
      status: r.status,
      reply: r.reply,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      kind: r.kind ?? "change",
      categoryId: r.categoryId ?? "",
      images: r.images ?? [],
      templateId: r.templateId ?? "",
    }));

  // Private designs the team made for this customer only.
  const categories = [...db.categories].filter((c) => c.active).sort((a, b) => a.order - b.order);
  const customDesigns: AccountCustomDesign[] = db.templates
    .filter((t) => t.customerId === me.id && t.active)
    .flatMap((t) => {
      const category = categories.find((c) => t.categoryIds.includes(c.id));
      if (!category) return [];
      return [{ template: t, categoryId: category.id, categoryName: category.name, categoryNameUr: category.nameUr ?? "", categoryIcon: category.icon, categoryColor: category.color, sample: defaultData(category) }];
    });

  return (
    <AccountDashboard
      me={publicCustomer(me)}
      invitations={invitations}
      requests={requests}
      customDesigns={customDesigns}
      categories={categories.map((c) => ({ id: c.id, name: c.name, nameUr: c.nameUr ?? "", icon: c.icon }))}
      siteUrl={siteUrl()}
      currency={db.settings.currency}
      adminWhatsapp={db.settings.whatsappNumber}
    />
  );
}
