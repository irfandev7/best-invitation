import Link from "next/link";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { catName, catTagline } from "@/lib/i18n";

/** How events are grouped in the directory. Events not listed here (e.g. added by the admin) go in the last group. */
export const EVENT_GROUPS = [
  { title: ["Shaadi", "شادی"], ids: ["full-wedding", "wedding", "nikah", "mehndi", "dholki", "barat", "rukhsati", "walima", "engagement", "bridal-shower", "qawwali-night"] },
  { title: ["Family & faith", "خاندان اور دین"], ids: ["aqiqah", "bismillah-ameen", "quran-khwani", "milad", "hajj-umrah", "eid-party", "dinner-dawat", "memorial-dua"] },
  { title: ["Celebrations", "خوشیاں"], ids: ["birthday", "anniversary", "baby-shower", "baby-welcome", "gender-reveal", "graduation", "housewarming", "farewell", "reunion", "retirement"] },
  { title: ["Festivals & more", "تہوار اور مزید"], ids: ["independence-day", "basant", "new-year", "christmas", "diwali", "holi", "easter", "valentines", "halloween", "corporate", "grand-opening", "sports"] },
];

/** Large tiles above the directory, each with a design that suits the light theme (falls back to the event's bestseller). */
const FEATURED = [
  ["wedding", "t006"],
  ["nikah", "t002"],
  ["mehndi", "t058"],
  ["walima", "t005"],
];

/** Designs per event and the featured tiles: { counts, featured: [{ category, template, count }] }. */
export function eventOverview(categories, templates) {
  const counts = Object.fromEntries(categories.map((c) => [c.id, templates.filter((t) => t.categoryIds.includes(c.id)).length]));
  const featured = FEATURED.flatMap(([id, preferred]) => {
    const category = categories.find((c) => c.id === id);
    const own = templates.filter((t) => t.categoryIds.includes(id));
    const template = own.find((t) => t.id === preferred) ?? own.find((t) => t.featured) ?? own[0];
    return category && template ? [{ category, template, count: counts[id] }] : [];
  });
  return { counts, featured };
}

/** Splits the active events into EVENT_GROUPS, keeping each group's order. */
export function groupEvents(categories) {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const listed = new Set(EVENT_GROUPS.flatMap((g) => g.ids));
  const groups = EVENT_GROUPS.map((g) => ({ title: g.title, items: g.ids.map((id) => byId.get(id)).filter(Boolean) }));
  groups[groups.length - 1].items.push(...categories.filter((c) => !listed.has(c.id)));
  return groups.filter((g) => g.items.length);
}

/**
 * Every event as a calm, grouped list: a small olive icon, the name and how many designs it has.
 * `detailed` also shows each event's tagline (the /categories page).
 */
export function EventDirectory({ categories, counts, lang, t, detailed = false }) {
  const groups = groupEvents(categories);
  return (
    <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {groups.map((g) => (
        <div key={g.title[0]}>
          <div className="flex items-center gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">{lang === "ur" ? g.title[1] : g.title[0]}</h3>
            <span className="h-px flex-1 bg-white/10" />
          </div>
          <ul className="mt-3">
            {g.items.map((c) => (
              <li key={c.id} className="border-b border-white/[0.07] last:border-0">
                <Link href={`/categories/${c.slug}`} className="group flex items-center gap-3 py-3">
                  <CategoryIcon id={c.id} emoji={c.icon} color="#556b2f" className="h-7 w-7 shrink-0 opacity-80 transition group-hover:opacity-100" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] leading-snug text-white transition group-hover:text-gold">{catName(lang, c)}</span>
                    {detailed ? <span className="block truncate text-xs text-white/50">{catTagline(lang, c)}</span> : null}
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-white/40 transition group-hover:text-gold">
                    {t(`${counts[c.id] ?? 0} designs`, `${counts[c.id] ?? 0} ڈیزائن`)}
                    <span className="ms-1 inline-block opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100 rtl:group-hover:-translate-x-0.5">
                      {lang === "ur" ? "←" : "→"}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
