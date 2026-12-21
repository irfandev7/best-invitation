import { PlansManager } from "@/components/admin/PlansManager";
import { requireAdmin } from "@/lib/auth";
import { getSettings, listCustomers, listPlans, listSubscriptions } from "@/lib/db";

export const metadata = { title: "Plans" };

export default async function PlansPage() {
  await requireAdmin();
  const [plans, subscriptions, customers, settings] = await Promise.all([listPlans({ includeHidden: true }), listSubscriptions(), listCustomers(), getSettings()]);
  const people = Object.fromEntries(customers.map((c) => [c.id, { name: c.name, email: c.email, phone: c.phone }]));
  return (
    <PlansManager
      plans={plans}
      subscriptions={subscriptions.map((s) => ({ ...s, customer: people[s.customerId] ?? { name: "Deleted customer", email: "", phone: "" } }))}
      customers={customers.map((c) => ({ id: c.id, name: c.name, email: c.email })).sort((a, b) => a.name.localeCompare(b.name))}
      currency={settings.currency}
    />
  );
}
