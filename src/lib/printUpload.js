import "server-only";
import { MEDIA_TYPES } from "./printMedia";

const ext = (name) => (name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "");
const starts = (buf, bytes, at = 0) => bytes.every((b, i) => buf[at + i] === b);
const ascii = (buf, s, at = 0) => buf.subarray(at, at + s.length).toString("latin1") === s;

const IMAGE_MIME = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", svg: "image/svg+xml" };
const FONT_MIME = { woff: "font/woff", woff2: "font/woff2", ttf: "font/ttf", otf: "font/otf" };

/** The real image type from the file's first bytes, or "". */
function imageMime(buf, name) {
  if (starts(buf, [0x89, 0x50, 0x4e, 0x47])) return "image/png";
  if (starts(buf, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (ascii(buf, "RIFF") && ascii(buf, "WEBP", 8)) return "image/webp";
  if (ascii(buf, "GIF8")) return "image/gif";
  if (ext(name) === "svg" && /<svg[\s>]/i.test(buf.subarray(0, 4096).toString("utf8"))) return "image/svg+xml";
  return "";
}

function videoMime(buf) {
  if (ascii(buf, "ftyp", 4)) return ascii(buf, "qt", 8) ? "video/quicktime" : "video/mp4";
  if (starts(buf, [0x1a, 0x45, 0xdf, 0xa3])) return "video/webm";
  return "";
}

const fail = (message) => {
  throw Object.assign(new Error(message), { status: 400 });
};

/**
 * Checks uploaded files for one design and returns what to store: { type, mime, name, data }.
 * `files` are { name, buf } pairs. Throws an Error with status 400 when something is wrong.
 */
export function prepareDesign(type, files) {
  const spec = MEDIA_TYPES[type];
  if (!spec) fail("Unknown design type");
  if (!files.length) fail("Choose a file");
  const total = files.reduce((n, f) => n + f.buf.length, 0);
  if (total > spec.maxMb * 1024 * 1024) fail(`Too large — ${spec.en} designs can be up to ${spec.maxMb} MB.`);

  if (type === "html") return combineHtml(files);

  const [{ name, buf }] = files;
  const mime = type === "image" ? imageMime(buf, name) : type === "video" ? videoMime(buf) : ascii(buf, "%PDF") ? "application/pdf" : "";
  if (!mime) fail(`“${name}” isn’t a valid ${spec.en} file (${spec.hint}).`);
  return { type, mime, name, data: buf };
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const base = (name) => name.split(/[\\/]/).pop();

/**
 * Turns an .html file and its .css / .js / image / font files into one self-contained page:
 * stylesheets and scripts it links to are put inline, and file names it uses become data: URLs.
 */
function combineHtml(files) {
  const by = (exts) => files.filter((f) => exts.includes(ext(f.name)));
  const pages = by(["html", "htm"]);
  if (!pages.length) fail("Add the design's .html file (with its .css and .js files if it has them).");
  const page = pages.find((f) => /^index\.html?$/i.test(base(f.name))) ?? pages[0];
  const others = files.filter((f) => f !== page);
  const unknown = others.find((f) => !["css", "js", "html", "htm", ...Object.keys(IMAGE_MIME), ...Object.keys(FONT_MIME)].includes(ext(f.name)));
  if (unknown) fail(`“${unknown.name}” can't be part of an HTML design. Use .html, .css, .js, images or fonts.`);

  // Images and fonts, referenced by file name anywhere (src="", url(), JS strings), become data: URLs.
  const assets = others
    .filter((f) => ext(f.name) in IMAGE_MIME || ext(f.name) in FONT_MIME)
    .map((f) => {
      const mime = ext(f.name) in IMAGE_MIME ? imageMime(f.buf, f.name) : FONT_MIME[ext(f.name)];
      if (!mime) fail(`“${f.name}” is not a valid image.`);
      return { name: base(f.name), url: `data:${mime};base64,${f.buf.toString("base64")}` };
    });
  const withAssets = (text) =>
    assets.reduce((t, a) => t.replace(new RegExp(`(["'(])(?:\\./)?(?:[\\w-]+/)*${escapeRe(a.name)}(["')])`, "g"), `$1${a.url}$2`), text);

  let html = withAssets(page.buf.toString("utf8"));
  const tail = { css: [], js: [] };

  for (const f of by(["css"])) {
    const css = withAssets(f.buf.toString("utf8")).replace(/<\/style/gi, "<\\/style");
    const link = new RegExp(`<link\\b[^>]*href=["'](?:\\./)?(?:[\\w-]+/)*${escapeRe(base(f.name))}["'][^>]*>`, "gi");
    if (link.test(html)) html = html.replace(link, () => `<style>\n${css}\n</style>`);
    else tail.css.push(css);
  }
  for (const f of by(["js"])) {
    const js = withAssets(f.buf.toString("utf8")).replace(/<\/script/gi, "<\\/script");
    const tag = new RegExp(`<script\\b([^>]*)src=["'](?:\\./)?(?:[\\w-]+/)*${escapeRe(base(f.name))}["']([^>]*)>\\s*</script>`, "gi");
    if (tag.test(html)) html = html.replace(tag, (_m, a, b) => `<script${`${a}${b}`.replace(/\s+/g, " ").trimEnd()}>\n${js}\n</script>`);
    else tail.js.push(js);
  }

  if (!/<html[\s>]/i.test(html)) html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>${html}</body></html>`;
  if (tail.css.length) {
    const styles = tail.css.map((c) => `<style>\n${c}\n</style>`).join("\n");
    html = /<\/head>/i.test(html) ? html.replace(/<\/head>/i, () => `${styles}\n</head>`) : html.replace(/<body[^>]*>/i, (m) => `${m}\n${styles}`);
  }
  if (tail.js.length) {
    const scripts = tail.js.map((j) => `<script>\n${j}\n</script>`).join("\n");
    html = /<\/body>/i.test(html) ? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, () => `${scripts}\n</body>`) : `${html}\n${scripts}`;
  }
  return { type: "html", mime: "text/html; charset=utf-8", name: base(page.name), data: Buffer.from(html, "utf8") };
}
