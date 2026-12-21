import { readFile } from "fs/promises";
import { join } from "path";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/seo";

export const alt = `${SITE_NAME} | Digital invitation cards for WhatsApp`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default link preview for every public page (invitations have their own): the Dastak Dai logo on a soft white card. */
export default async function OG() {
  const logo = await readFile(join(process.cwd(), "public", "logo", "dastakdai-full.png"));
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
          position: "relative",
          background: "radial-gradient(circle at 30% 0%, #ffffff, #eef1e2 70%)",
          color: "#1e2417",
        }}
      >
        {/* A fine olive frame, like the edge of a printed card. */}
        <div style={{ position: "absolute", top: 24, left: 24, right: 24, bottom: 24, borderRadius: 28, border: "1.5px solid rgba(85,107,47,0.35)" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/png;base64,${logo.toString("base64")}`} width={600} height={349} alt="" />
        <div style={{ marginTop: 30, fontSize: 32, color: "rgba(30,36,23,0.72)", display: "flex" }}>
          Digital invitation cards, share on WhatsApp
        </div>
        <div style={{ marginTop: 22, fontSize: 22, color: "#556b2f", display: "flex", letterSpacing: 5 }}>
          SHAADI • MEHNDI • NIKAH • BIRTHDAY • AQIQAH
        </div>
      </div>
    ),
    size,
  );
}
