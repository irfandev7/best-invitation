import { ReviewsManager } from "@/components/admin/ReviewsManager";
import { requireAdmin } from "@/lib/auth";
import { getReviews } from "@/lib/db";

export const metadata = { title: "Reviews" };

export default async function AdminReviews() {
  await requireAdmin();
  const reviews = (await getReviews({ includePending: true })).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return <ReviewsManager reviews={reviews} />;
}
