import { LegalPage } from "@/components/site/LegalPage";
import { getContact, getSettings } from "@/lib/db";
import { getT } from "@/lib/i18n-server";
import { PRIVACY } from "@/lib/legal";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Privacy Policy",
  description: "What Dastak Dai collects when you create or open an invitation, why, the cookies we use, who we share data with and how to have it deleted.",
  path: "/privacy",
});

export default async function PrivacyPage() {
  const [contact, settings, { t, lang }] = await Promise.all([getContact(), getSettings(), getT()]);
  return (
    <LegalPage
      doc={PRIVACY}
      path="/privacy"
      lang={lang}
      t={t}
      contact={contact}
      settings={settings}
      related={{ href: "/terms", label: t("Terms & Conditions", "شرائط و ضوابط") }}
    />
  );
}
