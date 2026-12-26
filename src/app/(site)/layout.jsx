import { Footer } from "@/components/site/Footer";
import { Navbar } from "@/components/site/Navbar";
import { SeasonEffect } from "@/components/site/SeasonEffect";
import { Tracker } from "@/components/site/Tracker";
import { getCustomer } from "@/lib/customerAuth";
import { getContact, getHeaderFooter, getSeasonState } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }) {
  const [contact, me, { header, footer }, season] = await Promise.all([getContact(), getCustomer(), getHeaderFooter(), getSeasonState()]);
  return (
    <>
      <Tracker />
      {/* Snow in winter, kites at Basant, flags for 14 August: the running season from Admin > Hero & seasons. */}
      <SeasonEffect effect={season.effect} />
      <Navbar user={me ? { name: me.name, avatar: me.avatar } : null} header={header} whatsapp={contact.whatsapp} />
      {/* Sections tilt in as they are scrolled to (Reveal); a tall one, tilted, is wider than a phone screen. */}
      <main className="min-h-screen overflow-x-clip">{children}</main>
      <Footer footer={footer} contact={contact} />
    </>
  );
}
