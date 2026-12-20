import { getCategories, getPrintCategories, getTemplates } from "@/lib/db";
import { absUrl } from "@/lib/seo";

// Rebuilt hourly so new or hidden categories show up without a redeploy.
export const revalidate = 3600;

export default async function sitemap() {
  // The build server may not reach the database: list the fixed pages then, events on the next refresh.
  const [categories, templates, printCategories] = await Promise.all([getCategories(), getTemplates(), getPrintCategories()]).catch(() => [[], [], []]);
  const now = new Date();
  const page = (path, priority, changeFrequency = "weekly") => ({ url: absUrl(path), lastModified: now, changeFrequency, priority });

  return [
    page("/", 1, "daily"),
    page("/categories", 0.9),
    page("/templates", 0.9, "daily"),
    page("/wording", 0.8),
    page("/greetings", 0.8),
    page("/print", 0.8),
    ...printCategories.map((c) => page(`/print/${c.slug}`, 0.7)),
    page("/contact", 0.6, "monthly"),
    page("/terms", 0.3, "yearly"),
    page("/privacy", 0.3, "yearly"),
    ...categories
      .filter((c) => templates.some((t) => t.categoryIds.includes(c.id)))
      .map((c) => page(`/categories/${c.slug}`, 0.8)),
  ];
}
