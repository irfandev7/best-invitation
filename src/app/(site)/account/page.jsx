import { redirect } from "next/navigation";
import { AccountDashboard } from "@/components/account/AccountDashboard";
import { getCustomer, publicCustomer } from "@/lib/customerAuth";
import { getAllTemplates, getCategories, getPrintSettings, getSettings, invitationStats, listInvitations, listPrintOrders, listRequests } from "@/lib/db";
import { publicOrder } from "@/lib/printServer";
import { defaultData, siteUrl } from "@/lib/utils";

export const metadata = { title: "My account", robots: { index: false } };

export default async function AccountPage({ searchParams }) {
  const { tab } = await searchParams;
  const me = await getCustomer();
  if (!me) redirect("/login?next=/account");
  const [mine, templates, allCategories, myRequests, settings, myPrintOrders, printSettings] = await Promise.all([
    listInvitations({ customerId: me.id }),
    getAllTemplates(),
    getCategories(true),
    listRequests({ customerId: me.id }),
    getSettings(),
    listPrintOrders({ customerId: me.id }),
    getPrintSettings(),
  ]);
  const stats = await invitationStats(mine.map((i) => i.id));

  const invitations = mine
    .flatMap((i) => {
      const template = templates.find((t) => t.id === i.templateId);
      const category = allCategories.find((c) => c.id === i.categoryId);
      if (!template || !category) return [];
      const s = stats.get(i.id);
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
          rsvps: s.rsvps,
          guestsComing: s.guestsComing,
          guests: s.guests,
          pendingWishes: s.pendingWishes,
          createdAt: i.createdAt,
          updatedAt: i.updatedAt,
        },
      ];
    });

  const requests = myRequests.map((r) => ({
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
  const categories = allCategories.filter((c) => c.active);
  const customDesigns = templates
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
      currency={settings.currency}
      adminWhatsapp={settings.whatsappNumber}
      printOrders={myPrintOrders.map(publicOrder)}
      printAccounts={printSettings.accounts}
      printTemplateNames={Object.fromEntries(templates.filter((t) => myPrintOrders.some((o) => o.templateId === t.id)).map((t) => [t.id, t.name]))}
      initialTab={tab === "print" ? "print" : undefined}
    />
  );
}
