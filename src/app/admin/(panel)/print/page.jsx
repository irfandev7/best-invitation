import { PrintManager } from "@/components/admin/PrintManager";
import { requireAdmin } from "@/lib/auth";
import { getAllTemplates, getPrintCategories, getPrintSettings, getSettings, listCustomers, listPrintOrders, listPrintProducts } from "@/lib/db";
import { orderSummary } from "@/lib/printServer";

export const metadata = { title: "Print orders" };

export default async function AdminPrint() {
  await requireAdmin();
  const [orders, products, settings, site, templates, categories, allCustomers] = await Promise.all([
    listPrintOrders(),
    listPrintProducts({ includeHidden: true }),
    getPrintSettings(),
    getSettings(),
    getAllTemplates(),
    getPrintCategories({ includeHidden: true }),
    listCustomers(),
  ]);
  const customers = allCustomers.map((c) => ({ id: c.id, name: c.name, email: c.email ?? "" })).sort((a, b) => a.name.localeCompare(b.name));
  const templateNames = Object.fromEntries(templates.filter((t) => orders.some((o) => o.templateId === t.id)).map((t) => [t.id, t.name]));
  return (
    <PrintManager
      orders={orders.map(orderSummary)}
      products={products}
      settings={settings}
      currency={site.currency}
      templateNames={templateNames}
      categories={categories}
      customers={customers}
    />
  );
}
