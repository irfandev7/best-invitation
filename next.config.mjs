/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets a production build be checked without disturbing a running dev server.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // The MySQL driver is loaded from node_modules at runtime instead of being bundled.
  serverExternalPackages: ["mysql2"],
};
export default nextConfig;
