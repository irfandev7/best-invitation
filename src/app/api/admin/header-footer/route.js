import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { getHeaderFooter, updateSiteContent } from "@/lib/db";
import { cleanFooter, cleanHeader, DEFAULT_FOOTER, DEFAULT_HEADER } from "@/lib/headerFooter";

/** Body: { header } and/or { footer }; `{ reset: "header" | "footer" }` restores the built-in one. */
export async function PUT(req) {
  const denied = await guard();
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  if (body.reset === "header" || body.reset === "footer") {
    const def = body.reset === "header" ? DEFAULT_HEADER : DEFAULT_FOOTER;
    await updateSiteContent(body.reset, () => structuredClone(def));
  }
  if (body.header) await updateSiteContent("header", () => cleanHeader(body.header));
  if (body.footer) await updateSiteContent("footer", () => cleanFooter(body.footer));
  return NextResponse.json(await getHeaderFooter());
}
