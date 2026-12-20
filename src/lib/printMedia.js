/**
 * Uploaded designs for print products: an image, a video, a PDF, or a live HTML/CSS/JS design.
 * The file itself is stored in the database (print_media) and served from /api/print/media/<id>.
 * Safe for client and server.
 */

export const MEDIA_TYPES = {
  image: { en: "Image", ur: "تصویر", icon: "🖼", accept: "image/png,image/jpeg,image/webp,image/gif,image/svg+xml,.svg", maxMb: 10, hint: "PNG, JPG, WebP, GIF or SVG · up to 10 MB" },
  video: { en: "Video", ur: "ویڈیو", icon: "▶", accept: "video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov", maxMb: 60, hint: "MP4, WebM or MOV · up to 60 MB" },
  pdf: { en: "PDF", ur: "پی ڈی ایف", icon: "📄", accept: "application/pdf,.pdf", maxMb: 30, hint: "PDF · up to 30 MB" },
  html: {
    en: "HTML / CSS / JS",
    ur: "ایچ ٹی ایم ایل ڈیزائن",
    icon: "</>",
    accept: ".html,.htm,.css,.js,.png,.jpg,.jpeg,.webp,.gif,.svg,.woff,.woff2,.ttf,.otf",
    maxMb: 15,
    hint: "One .html file, plus its .css, .js, images and fonts · up to 15 MB in all",
  },
};

const ID = /^m[0-9a-z]{10}$/;

export const mediaUrl = (id) => `/api/print/media/${id}`;

/** A product's uploaded design: { type, id, name, cover } or null. `cover` is an optional image id shown in lists. */
export function cleanMedia(v) {
  if (!v || typeof v !== "object" || !(v.type in MEDIA_TYPES) || !ID.test(v.id ?? "")) return null;
  return {
    type: v.type,
    id: v.id,
    name: typeof v.name === "string" ? v.name.slice(0, 120) : "",
    cover: v.type !== "image" && ID.test(v.cover ?? "") ? v.cover : "",
  };
}

/** Media ids a product points to (for clean-up when it changes or is deleted). */
export const mediaIds = (m) => (m ? [m.id, m.cover].filter(Boolean) : []);
