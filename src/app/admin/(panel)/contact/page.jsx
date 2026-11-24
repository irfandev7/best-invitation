import { ContactManager } from "@/components/admin/ContactManager";
import { requireAdmin } from "@/lib/auth";
import { getSiteContent, listMessages } from "@/lib/db";

export const metadata = { title: "Contact page" };

export default async function AdminContact() {
  await requireAdmin();
  const [site, messages] = await Promise.all([getSiteContent(), listMessages()]);
  return <ContactManager contact={site.contact} messages={messages} settingsWhatsapp={site.settings.whatsappNumber} />;
}
