/** Display helpers for analytics (safe on server and client). */

export function fmtMs(ms: number) {
  const s = Math.round(ms / 1000);
  if (s < 1) return "0s";
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

export function timeAgo(iso: string, now = Date.now()) {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

export function fmtDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

/** Turns a URL path into a readable page name, e.g. "/categories/nikah" → "Event: nikah". */
export function pageLabel(path: string, names: { categories?: Record<string, string>; templates?: Record<string, string> } = {}) {
  const [p, q = ""] = path.split("?");
  const params = new URLSearchParams(q);
  const seg = p.split("/").filter(Boolean);
  if (seg.length === 0) return "Home page";
  switch (seg[0]) {
    case "categories":
      return seg[1] ? `Event: ${names.categories?.[seg[1]] ?? seg[1]}` : "All events";
    case "templates":
      return "All templates";
    case "create": {
      const t = names.templates?.[seg[1]] ?? seg[1];
      const c = params.get("category");
      return `Customising "${t}"${c ? ` (${names.categories?.[c] ?? c})` : ""}`;
    }
    case "edit":
      return params.get("new") ? `Created invitation ${seg[1]} 🎉` : `Managing invitation ${seg[1]}`;
    case "my-invitations":
      return "My Invitations";
    case "wording":
      return "Card wording";
    case "greetings":
      return "Free greeting cards";
    default:
      return p;
  }
}
