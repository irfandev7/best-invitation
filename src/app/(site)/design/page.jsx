import { CardDesigner } from "@/components/designer/CardDesigner";
import { getCategories, getTemplates } from "@/lib/db";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Design Your Own Invitation Card",
  description: "Make your own digital invitation: choose the shape, colours, ornament (arches, florals, truck art, ajrak, phulkari, 3D paper art), paper, lettering, opening animation, date surprise and music.",
  path: "/design",
});

export default async function DesignPage() {
  const [categories, templates] = await Promise.all([getCategories(), getTemplates()]);

  // Each event's custom design is saved on that event's lowest-priced public template
  // (it decides the price; the customer's design replaces how it looks).
  const bases = {};
  for (const c of categories) {
    // HTML templates draw themselves, so a custom design can't be laid over them.
    const list = templates.filter((t) => t.categoryIds.includes(c.id) && !t.customerId && !t.html);
    const best = list.reduce((a, t) => (!a || t.price < a.price ? t : a), null);
    // The design replaces the artwork, so the (large) uploaded artwork is not sent to the browser.
    if (best) bases[c.id] = { id: best.id, name: best.name, price: best.price, style: best.style, headingFont: best.headingFont, palette: best.palette };
  }

  const list = categories
    .filter((c) => bases[c.id])
    .map((c) => ({ id: c.id, slug: c.slug, name: c.name, nameUr: c.nameUr, icon: c.icon, color: c.color, fields: c.fields }));

  return (
    <div className="relative">
      <div className="absolute inset-0 -z-10 bg-aurora" />
      <CardDesigner categories={list} bases={bases} />
    </div>
  );
}
