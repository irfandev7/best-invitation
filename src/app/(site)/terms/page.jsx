import { LegalPage } from "@/components/site/LegalPage";
import { getContact, getSettings } from "@/lib/db";
import { getT } from "@/lib/i18n-server";
import { TERMS } from "@/lib/legal";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Terms & Conditions",
  description: "The rules for using Dastak Dai: accounts, acceptable use, your content, premium designs, payment on WhatsApp, refunds and more.",
  path: "/terms",
});

export default async function TermsPage() {
  const [contact, settings, { t, lang }] = await Promise.all([getContact(), getSettings(), getT()]);
  return (
    <LegalPage
      doc={TERMS}
      path="/terms"
      lang={lang}
      t={t}
      contact={contact}
      settings={settings}
      related={{ href: "/privacy", label: t("Privacy Policy", "پرائیویسی پالیسی") }}
    />
  );
}
