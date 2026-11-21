import { ImageResponse } from "next/og";
import { getInvitation, getTemplate } from "@/lib/db";
import { formatDateParts, formatTime } from "@/lib/utils";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Rich link preview shown when the invitation is shared on WhatsApp. */
export default async function OG({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const inv = await getInvitation(slug);
  const t = inv ? await getTemplate(inv.templateId) : null;
  const p = t?.palette ?? { bg: "#1a0f0a", bg2: "#3b2314", primary: "#d4af37", accent: "#f5e6b8", text: "#f8eedb" };
  const d = inv?.data;
  const names = d ? [d.name1, d.name2].filter(Boolean).join("  &  ") : "You're Invited";
  const locked = !!inv && (inv.data.privacy === "personal" || !!inv.data.passwordHash);
  const dp = formatDateParts(locked ? "" : d?.date ?? "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: `radial-gradient(circle at 50% 0%, ${p.bg2}, ${p.bg} 70%)`,
          color: p.text,
          border: `14px solid ${p.primary}`,
          padding: 40,
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 10, color: p.primary, textTransform: "uppercase" }}>You&apos;re invited</div>
        <div style={{ fontSize: 84, fontWeight: 700, color: p.primary, marginTop: 20, textAlign: "center" }}>{names}</div>
        <div style={{ fontSize: 36, letterSpacing: 8, marginTop: 16, textTransform: "uppercase" }}>{d?.title ?? ""}</div>
        <div style={{ width: 300, height: 2, background: p.primary, marginTop: 30, marginBottom: 30 }} />
        <div style={{ fontSize: 34 }}>
          {locked ? "Tap to open your invitation" : dp.full}
          {!locked && d?.time ? `  •  ${formatTime(d.time)}` : ""}
        </div>
        <div style={{ fontSize: 30, marginTop: 10, opacity: 0.85 }}>{locked ? "" : d?.venue ?? ""}</div>
      </div>
    ),
    size,
  );
}
