import { getMediaInfo, readMedia } from "@/lib/db";
import { withCardRuntime } from "@/lib/htmlTemplate";

/** Serves an uploaded design file, with byte ranges so videos can stream and seek. */
export async function GET(req, { params }) {
  const { id } = await params;
  if (!/^m[0-9a-z]{10}$/.test(id)) return new Response("Not found", { status: 404 });
  const info = await getMediaInfo(id);
  if (!info || !info.size) return new Response("Not found", { status: 404 });

  const headers = {
    "Content-Type": info.mime,
    "Accept-Ranges": "bytes",
    // Ids are never reused, so a file never changes.
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Content-Disposition": `inline; filename="${info.name.replace(/[^\w.\- ]/g, "_")}"`,
  };
  // HTML designs run their own scripts, so they are cut off from the site (no cookies, no access to our pages).
  // Images and videos opened directly get the same isolation (an SVG could hold a script).
  // PDFs are left alone: browsers won't show a PDF inside a sandbox.
  if (info.type === "html") headers["Content-Security-Policy"] = "sandbox allow-scripts allow-popups allow-modals";
  else if (info.type !== "pdf") headers["Content-Security-Policy"] = "sandbox; default-src 'none'; img-src data: 'self'; style-src 'unsafe-inline'; media-src 'self'";

  // An invitation template shown as a card: the script that fills in the details is added,
  // and the page can't send anything out (the details it gets stay in the frame).
  if (info.type === "html" && new URL(req.url).searchParams.has("card")) {
    const html = withCardRuntime((await readMedia(info, 0, info.size - 1)).toString("utf8"));
    const body = Buffer.from(html, "utf8");
    headers["Content-Security-Policy"] = "sandbox allow-scripts; connect-src 'none'; form-action 'none'";
    delete headers["Accept-Ranges"];
    return new Response(body, { headers: { ...headers, "Content-Length": String(body.length) } });
  }

  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
  if (range && (range[1] || range[2])) {
    let start = range[1] ? Number(range[1]) : Math.max(0, info.size - Number(range[2]));
    let end = range[1] && range[2] ? Math.min(Number(range[2]), info.size - 1) : info.size - 1;
    if (start >= info.size || start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${info.size}` } });
    // Large requests are served a piece at a time; players ask for the rest.
    end = Math.min(end, start + 4 * 1024 * 1024 - 1);
    const body = await readMedia(info, start, end);
    return new Response(body, { status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${info.size}`, "Content-Length": String(body.length) } });
  }
  const body = await readMedia(info, 0, info.size - 1);
  return new Response(body, { headers: { ...headers, "Content-Length": String(body.length) } });
}
