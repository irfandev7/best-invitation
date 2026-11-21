import "server-only";
import { NextResponse } from "next/server";
import { isAdmin } from "./auth";

/** Returns a 401 response when the caller is not an admin, otherwise null. */
export async function guard() {
  if (await isAdmin()) return null;
  return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
