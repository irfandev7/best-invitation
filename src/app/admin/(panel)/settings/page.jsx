import { SettingsForm } from "@/components/admin/SettingsForm";
import { getSettings } from "@/lib/db";

export default async function AdminSettings() {
  return <SettingsForm settings={await getSettings()} />;
}
