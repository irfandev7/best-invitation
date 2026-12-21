import { Footer } from "@/components/site/Footer";
import { Navbar } from "@/components/site/Navbar";
import { Tracker } from "@/components/site/Tracker";
import { getCustomer } from "@/lib/customerAuth";
import { getContact, getHeaderFooter } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }) {
  const [contact, me, { header, footer }] = await Promise.all([getContact(), getCustomer(), getHeaderFooter()]);
  return (
    <>
      <Tracker />
      <Navbar user={me ? { name: me.name, avatar: me.avatar } : null} header={header} whatsapp={contact.whatsapp} />
      {/* Sections tilt in as they are scrolled to (Reveal); a tall one, tilted, is wider than a phone screen. */}
      <main className="min-h-screen overflow-x-clip">{children}</main>
      <Footer footer={footer} contact={contact} />
    </>
  );
}
