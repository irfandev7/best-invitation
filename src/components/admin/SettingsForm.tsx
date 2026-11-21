"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Settings } from "@/lib/types";
import { api } from "./Modal";

export function SettingsForm({ settings }: { settings: Settings }) {
  const router = useRouter();
  const [s, setS] = useState(settings);
  const [msg, setMsg] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/api/admin/settings", "PUT", s);
      setMsg("Saved ✓");
      router.refresh();
    } catch (err) {
      setMsg((err as Error).message);
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-display text-3xl text-white">Settings</h1>
        <p className="text-sm text-white/50">Business details used across the website.</p>
      </div>
      <form onSubmit={save} className="glass space-y-4 rounded-2xl p-6">
        <div>
          <label className="label">Business name</label>
          <input className="input" value={s.siteName} onChange={(e) => setS({ ...s, siteName: e.target.value })} />
        </div>
        <div>
          <label className="label">WhatsApp number for payments & support (with country code)</label>
          <input className="input" placeholder="923001234567" value={s.whatsappNumber} onChange={(e) => setS({ ...s, whatsappNumber: e.target.value })} />
          <p className="mt-1 text-xs text-white/40">Customers with premium designs are sent here to pay & activate.</p>
        </div>
        <div>
          <label className="label">Currency label</label>
          <input className="input" value={s.currency} onChange={(e) => setS({ ...s, currency: e.target.value })} />
        </div>
        <div className="flex items-center gap-4">
          <button className="btn-gold rounded-xl px-6 py-3 text-sm">Save settings</button>
          {msg ? <span className="text-sm text-emerald-300">{msg}</span> : null}
        </div>
      </form>
      <div className="glass rounded-2xl p-6 text-sm text-white/60">
        <div className="mb-2 font-semibold text-white">Admin login</div>
        Admin email & password are set in the <code className="text-gold">.env.local</code> file
        (<code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD</code>). Change them before going live.
      </div>
    </div>
  );
}
