import { ShowcaseManager } from "@/components/admin/ShowcaseManager";
import { requireAdmin } from "@/lib/auth";
import { getShowcase } from "@/lib/db";

export const metadata = { title: "Home showcase" };

export default async function AdminShowcase() {
  await requireAdmin();
  return <ShowcaseManager showcase={await getShowcase()} />;
}
