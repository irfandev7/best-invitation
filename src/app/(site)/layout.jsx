import { Footer } from "@/components/site/Footer";
import { Navbar } from "@/components/site/Navbar";
import { Tracker } from "@/components/site/Tracker";
import { getCustomer } from "@/lib/customerAuth";
import { getContact } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }) {
  const [contact, me] = await Promise.all([getContact(), getCustomer()]);
  return (
    <>
      <Tracker />
      <Navbar user={me ? { name: me.name, avatar: me.avatar } : null} />
      <main className="min-h-screen">{children}</main>
      <Footer whatsapp={contact.whatsapp} />
    </>
  );
}
