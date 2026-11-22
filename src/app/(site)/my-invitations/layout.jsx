import { NO_INDEX } from "@/lib/seo";

export const metadata = { title: "My Invitations", ...NO_INDEX };

export default function Layout({ children }) {
  return children;
}
