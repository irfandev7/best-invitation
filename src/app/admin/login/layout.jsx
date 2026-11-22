import { NO_INDEX } from "@/lib/seo";

export const metadata = { title: "Admin login", ...NO_INDEX };

export default function Layout({ children }) {
  return children;
}
