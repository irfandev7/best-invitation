import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/seo";

export const alt = `${SITE_NAME} — Digital invitation cards for WhatsApp`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default link preview for every public page (invitations have their own). */
export default function OG() {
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
          background: "radial-gradient(circle at 30% 0%, #3b1d5c, #0c0714 65%)",
          color: "#f4eefc",
          fontFamily: "serif",
        }}
      >
        <div
          style={{
            width: 120,
            height: 120,
            borderRadius: 28,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg, #f6dfa0, #e7c36a 45%, #b45309)",
            color: "#0c0714",
            fontSize: 84,
            fontStyle: "italic",
            fontWeight: 700,
          }}
        >
          B
        </div>
        <div style={{ marginTop: 36, fontSize: 76, display: "flex" }}>
          Best&nbsp;<span style={{ color: "#e7c36a" }}>Invitation</span>
        </div>
        <div style={{ marginTop: 18, fontSize: 36, color: "rgba(244,238,252,0.75)", display: "flex" }}>
          Stunning digital invitations — share on WhatsApp
        </div>
        <div style={{ marginTop: 34, fontSize: 26, color: "#e7c36a", display: "flex", letterSpacing: 4 }}>
          SHAADI • MEHNDI • NIKAH • BIRTHDAY • AQIQAH
        </div>
      </div>
    ),
    size,
  );
}
