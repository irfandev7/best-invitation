import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { requireAdmin } from "@/lib/auth";
import { getAllTemplates, getCategories, invitationCountsBy } from "@/lib/db";

export default async function AdminCategories() {
  await requireAdmin();
  const [categories, templates, invitations] = await Promise.all([getCategories(true), getAllTemplates(), invitationCountsBy("category_id")]);
  const counts = Object.fromEntries(
    categories.map((c) => [c.id, { templates: templates.filter((t) => t.categoryIds.includes(c.id)).length, invitations: invitations[c.id] ?? 0 }]),
  );
  return <CategoriesManager categories={categories} counts={counts} />;
}
