import { HeaderFooterManager } from "@/components/admin/HeaderFooterManager";
import { requireAdmin } from "@/lib/auth";
import { getHeaderFooter } from "@/lib/db";

export const metadata = { title: "Header & footer" };

export default async function AdminHeaderFooter() {
  await requireAdmin();
  const { header, footer } = await getHeaderFooter();
  return <HeaderFooterManager header={header} footer={footer} />;
}
