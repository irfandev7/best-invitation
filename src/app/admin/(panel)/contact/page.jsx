import { ContactManager } from "@/components/admin/ContactManager";
import { readDB } from "@/lib/db";

export const metadata = { title: "Contact page" };

export default async function AdminContact() {
  const db = await readDB();
  const messages = [...db.messages].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return <ContactManager contact={db.contact} messages={messages} settingsWhatsapp={db.settings.whatsappNumber} />;
}
