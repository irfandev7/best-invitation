"use client";

import { useRouter } from "next/navigation";

export function DeleteVisitorButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        if (!confirm("Delete this visitor and their whole browsing history? This cannot be undone.")) return;
        await fetch(`/api/admin/visitors/${id}`, { method: "DELETE" });
        router.push("/admin/visitors");
        router.refresh();
      }}
      className="shrink-0 rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-300 hover:bg-red-500/20"
    >
      Delete visitor
    </button>
  );
}
