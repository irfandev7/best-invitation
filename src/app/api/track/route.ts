import { NextResponse } from "next/server";
import { identifyVisitor, recordTime, recordView } from "@/lib/analytics";
import { isAdmin } from "@/lib/auth";
import { getCustomer } from "@/lib/customerAuth";
import { getInvitation, readDB } from "@/lib/db";

/**
 * Receives visitor tracking events. Accepts JSON sent by fetch or navigator.sendBeacon.
 *  - view:     a page was opened
 *  - time:     active seconds spent on a page (heartbeat / on leave)
 *  - identify: link this visitor to the owner of an invitation (needs its edit token)
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(await req.text());
  } catch {
    return new NextResponse(null, { status: 204 });
  }
  // The owner's own browsing shouldn't count as customer traffic.
  if (await isAdmin()) return new NextResponse(null, { status: 204 });

  if (body.type === "view") {
    await recordView({ vid: body.vid, sid: body.sid, pvid: body.pvid, path: body.path, title: body.title, source: body.source, ua: req.headers.get("user-agent") ?? "" });
  } else if (body.type === "time") {
    await recordTime({ vid: body.vid, pvid: body.pvid, ms: body.ms, title: body.title });
  } else if (body.type === "identify-me") {
    // Logged-in customer: attach their account details and invitations to this visitor.
    const me = await getCustomer();
    if (me) {
      const db = await readDB();
      await identifyVisitor(body.vid, { name: me.name, phone: me.phone || me.email });
      for (const inv of db.invitations.filter((i) => i.customerId === me.id)) await identifyVisitor(body.vid, { slug: inv.slug });
    }
  } else if (body.type === "identify" && typeof body.slug === "string") {
    const inv = await getInvitation(body.slug);
    if (inv && inv.editToken === body.token) {
      await identifyVisitor(body.vid, { name: inv.ownerName, phone: inv.ownerPhone, slug: inv.slug });
    }
  }
  return new NextResponse(null, { status: 204 });
}
