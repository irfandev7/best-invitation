import { FaqManager } from "@/components/admin/FaqManager";
import { requireAdmin } from "@/lib/auth";
import { getFaqs } from "@/lib/db";

export const metadata = { title: "FAQs" };

export default async function AdminFaqs() {
  await requireAdmin();
  return <FaqManager faqs={await getFaqs({ includeHidden: true })} />;
}
