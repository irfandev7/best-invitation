import { HeroManager } from "@/components/admin/HeroManager";
import { requireAdmin } from "@/lib/auth";
import { getCategories, getHero, getSeasons, getSeasonState } from "@/lib/db";

export const metadata = { title: "Hero & seasons" };

export default async function AdminHero() {
  await requireAdmin();
  const [hero, seasons, state, categories] = await Promise.all([getHero(), getSeasons(), getSeasonState(), getCategories(true)]);
  return (
    <HeroManager
      hero={hero}
      seasons={seasons}
      categories={categories.map((c) => ({ id: c.id, name: c.name }))}
      today={{ effect: state.effect, current: state.current.map((s) => s.id), upcoming: Object.fromEntries(state.upcoming.map((s) => [s.id, s.starts])) }}
    />
  );
}
