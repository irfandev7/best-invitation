import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/db";

export default async function AdminSettings() {
  await requireAdmin();
  return <SettingsForm settings={await getSettings()} />;
}
