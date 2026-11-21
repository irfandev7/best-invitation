"use client";

import { useRouter } from "next/navigation";

export function DeleteCustomerButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        if (!confirm(`Delete ${name}'s account? Their invitations keep working but are removed from the account. This cannot be undone.`)) return;
        await fetch(`/api/admin/customers/${id}`, { method: "DELETE" });
        router.refresh();
      }}
      className="rounded-full bg-red-500/10 px-3 py-1 text-red-300 hover:bg-red-500/20"
    >
      Delete
    </button>
  );
}
