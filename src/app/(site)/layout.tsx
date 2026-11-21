import { Footer } from "@/components/site/Footer";
import { Navbar } from "@/components/site/Navbar";
import { Tracker } from "@/components/site/Tracker";
import { getSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <Tracker />
      <Navbar />
      <main className="min-h-screen">{children}</main>
      <Footer whatsapp={settings.whatsappNumber} />
    </>
  );
}
