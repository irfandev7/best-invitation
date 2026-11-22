import { ShowcaseManager } from "@/components/admin/ShowcaseManager";
import { getShowcase } from "@/lib/db";

export const metadata = { title: "Home showcase" };

export default async function AdminShowcase() {
  return <ShowcaseManager showcase={await getShowcase()} />;
}
