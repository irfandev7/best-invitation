import { absUrl } from "@/lib/seo";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Private or per-user pages. Invitations (/i/…) also carry a noindex tag;
        // they stay crawlable so WhatsApp/Facebook can still build link previews.
        disallow: ["/admin", "/api/", "/edit/", "/account", "/my-invitations"],
      },
    ],
    sitemap: absUrl("/sitemap.xml"),
    host: absUrl("/"),
  };
}
