import { redirect } from "next/navigation";
import { AccountDashboard } from "@/components/account/AccountDashboard";
import { getCustomer, publicCustomer } from "@/lib/customerAuth";
import { getAllTemplates, getCategories, getPrintCategories, getPrintSettings, getSettings, invitationStats, listInvitations, listPlans, listPrintOrders, listPrintProducts, listRequests, listSubscriptions } from "@/lib/db";
import { subscriptionState } from "@/lib/plans";
import { publicOrder } from "@/lib/printServer";
import { defaultData, siteUrl } from "@/lib/utils";

export const metadata = { title: "My account", robots: { index: false } };

export default async function AccountPage({ searchParams }) {
  const { tab } = await searchParams;
  const me = await getCustomer();
  if (!me) redirect("/login?next=/account");
  const [mine, templates, allCategories, myRequests, settings, myPrintOrders, printSettings, myPrintProducts, printCategories, plans, mySubscriptions] = await Promise.all([
    listInvitations({ customerId: me.id }),
    getAllTemplates(),
    getCategories(true),
    listRequests({ customerId: me.id }),
    getSettings(),
    listPrintOrders({ customerId: me.id }),
    getPrintSettings(),
    listPrintProducts({ forCustomer: me.id }),
    getPrintCategories(),
    listPlans(),
    listSubscriptions({ customerId: me.id }),
  ]);
  const stats = await invitationStats(mine.map((i) => i.id));
  const now = Date.now();
  // While a plan is running, premium cards need no payment of their own.
  const planActive = mySubscriptions.some((s) => subscriptionState(s, now) === "active");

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
          covered: i.price > 0 && !i.paid && planActive,
          paidAt: i.paidAt ?? null,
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

  // Printed cards / boxes the team designed for this customer only, with how far their latest order has got.
  const printDesigns = myPrintProducts
    .filter((p) => p.customerId === me.id)
    .flatMap((p) => {
      const category = printCategories.find((c) => c.id === p.kind);
      if (!category) return [];
      const orders = myPrintOrders.filter((o) => o.productId === p.id);
      return [
        {
          product: { id: p.id, kind: p.kind, name: p.name, nameUr: p.nameUr, description: p.description, descriptionUr: p.descriptionUr, image: p.image, art: p.art, media: p.media },
          price: Math.min(p.price, ...p.tiers.map((t) => t.price)),
          minQty: p.minQty,
          deliveryDays: p.deliveryDays,
          categoryName: category.name,
          categoryNameUr: category.nameUr,
          categoryIcon: category.icon,
          unit: category.unit || "piece",
          unitUr: category.unitUr || "",
          orders: orders.length,
          lastStatus: orders[0]?.status ?? "",
        },
      ];
    });

  return (
    <AccountDashboard
      me={publicCustomer(me)}
      invitations={invitations}
      requests={requests}
      customDesigns={customDesigns}
      printDesigns={printDesigns}
      categories={categories.map((c) => ({ id: c.id, name: c.name, nameUr: c.nameUr ?? "", icon: c.icon }))}
      siteUrl={siteUrl()}
      currency={settings.currency}
      adminWhatsapp={settings.whatsappNumber}
      plans={plans.map((p) => ({ id: p.id, name: p.name, nameUr: p.nameUr, description: p.description, descriptionUr: p.descriptionUr, period: p.period, price: p.price, perks: p.perks ?? [], perksUr: p.perksUr ?? [], highlight: p.highlight }))}
      subscriptions={mySubscriptions.map((x) => ({
        id: x.id,
        planId: x.planId,
        planName: x.planName,
        planNameUr: x.planNameUr,
        period: x.period,
        price: x.price,
        status: x.status,
        paymentMethod: x.paymentMethod,
        paymentRef: x.paymentRef,
        startsAt: x.startsAt,
        expiresAt: x.expiresAt,
        adminNote: x.adminNote,
        createdAt: x.createdAt,
      }))}
      now={now}
      printOrders={myPrintOrders.map(publicOrder)}
      printAccounts={printSettings.accounts}
      printTemplateNames={Object.fromEntries(templates.filter((t) => myPrintOrders.some((o) => o.templateId === t.id)).map((t) => [t.id, t.name]))}
      initialTab={["print", "custom", "plan"].includes(tab) ? tab : undefined}
    />
  );
}
