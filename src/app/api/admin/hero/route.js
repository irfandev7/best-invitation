import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { getHero, getSeasons, updateSiteContent } from "@/lib/db";
import { cleanHero, DEFAULT_HERO } from "@/lib/hero";
import { cleanSeasons, DEFAULT_SEASONS } from "@/lib/seasons";

/** Body: { hero } and/or { seasons: [...] }; `{ reset: "hero" | "seasons" }` restores the built-in one. */
export async function PUT(req) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  if (body.reset === "hero") await updateSiteContent("hero", () => structuredClone(DEFAULT_HERO));
  if (body.reset === "seasons") await updateSiteContent("seasons", () => ({ list: structuredClone(DEFAULT_SEASONS) }));
  if (body.hero) await updateSiteContent("hero", () => cleanHero(body.hero));
  if (body.seasons) await updateSiteContent("seasons", () => ({ list: cleanSeasons(body.seasons) }));
  return NextResponse.json({ hero: await getHero(), seasons: await getSeasons() });
}
