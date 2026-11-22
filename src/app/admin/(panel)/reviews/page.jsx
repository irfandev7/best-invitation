import { ReviewsManager } from "@/components/admin/ReviewsManager";
import { readDB } from "@/lib/db";

export const metadata = { title: "Reviews" };

export default async function AdminReviews() {
  const db = await readDB();
  const reviews = [...db.reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return <ReviewsManager reviews={reviews} />;
}
