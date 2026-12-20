import { redirect } from "next/navigation";
import { PrintOrderForm } from "@/components/print/PrintOrderForm";
import { getCustomer } from "@/lib/customerAuth";
import { getCategories, getContact, getPrintCategories, getPrintSettings, getSettings, getTemplates, listPrintProducts } from "@/lib/db";

export const metadata = { title: "Bulk print order", robots: { index: false } };

export default async function PrintOrderPage({ searchParams }) {
  const { product = "", design = "" } = await searchParams;
  const me = await getCustomer();
  if (!me) redirect(`/login?next=${encodeURIComponent(`/print/order${product ? `?product=${product}${design ? `&design=${design}` : ""}` : ""}`)}`);

  const [settings, all, site, contact, printCategories] = await Promise.all([getPrintSettings(), listPrintProducts({ forCustomer: me.id }), getSettings(), getContact(), getPrintCategories()]);
  // Only products of categories shown on the site can be ordered.
  const products = all.filter((p) => printCategories.some((c) => c.id === p.kind));
  if (!settings.enabled || !products.length) redirect("/print");
  const [templates, categories] = await Promise.all([getTemplates({ customerId: me.id }), getCategories()]);

  return (
    <PrintOrderForm
      products={products}
      printCategories={printCategories}
      initialDesign={design}
      initialProductId={products.some((p) => p.id === product) ? product : products[0].id}
      templates={templates}
      categories={categories}
      settings={{ deliveryFee: settings.deliveryFee, paymentNote: settings.paymentNote, paymentNoteUr: settings.paymentNoteUr, accounts: settings.accounts }}
      currency={site.currency}
      whatsapp={contact.whatsapp}
      me={{ name: me.name, phone: me.phone }}
    />
  );
}
