import { FaqManager } from "@/components/admin/FaqManager";
import { getFaqs } from "@/lib/db";

export const metadata = { title: "FAQs" };

export default async function AdminFaqs() {
  return <FaqManager faqs={await getFaqs({ includeHidden: true })} />;
}
