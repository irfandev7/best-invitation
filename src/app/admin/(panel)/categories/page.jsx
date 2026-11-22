import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { readDB } from "@/lib/db";

export default async function AdminCategories() {
  const db = await readDB();
  const counts = Object.fromEntries(
    db.categories.map((c) => [
      c.id,
      { templates: db.templates.filter((t) => t.categoryIds.includes(c.id)).length, invitations: db.invitations.filter((i) => i.categoryId === c.id).length },
    ]),
  );
  return <CategoriesManager categories={[...db.categories].sort((a, b) => a.order - b.order)} counts={counts} />;
}
