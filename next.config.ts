import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  // Lets a production build be checked without disturbing a running dev server.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] },
};
export default nextConfig;
