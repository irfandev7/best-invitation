import { getCategories, getTemplates } from "@/lib/db";
import { absUrl } from "@/lib/seo";

// Rebuilt hourly so new or hidden categories show up without a redeploy.
export const revalidate = 3600;

export default async function sitemap() {
  const [categories, templates] = await Promise.all([getCategories(), getTemplates()]);
  const now = new Date();
  const page = (path, priority, changeFrequency = "weekly") => ({ url: absUrl(path), lastModified: now, changeFrequency, priority });

  return [
    page("/", 1, "daily"),
    page("/categories", 0.9),
    page("/templates", 0.9, "daily"),
    page("/wording", 0.8),
    page("/greetings", 0.8),
    page("/contact", 0.6, "monthly"),
    ...categories
      .filter((c) => templates.some((t) => t.categoryIds.includes(c.id)))
      .map((c) => page(`/categories/${c.slug}`, 0.8)),
  ];
}
