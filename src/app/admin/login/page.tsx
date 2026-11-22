"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/site/Navbar";
import { IconInput } from "@/components/ui/IconInput";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    setLoading(false);
    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else setErr((await res.json()).error || "Login failed");
  }

  return (
    <div className="relative grid min-h-screen place-items-center px-5">
      <div className="absolute inset-0 bg-aurora" />
      <form onSubmit={submit} className="glass relative w-full max-w-sm space-y-5 rounded-3xl p-8">
        <Logo />
        <div>
          <h1 className="font-display text-2xl text-white">Super Admin</h1>
          <p className="text-sm text-white/50">Sign in to manage your invitation business.</p>
        </div>
        <div>
          <label className="label">Email</label>
          <IconInput icon="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" placeholder="admin@…" />
        </div>
        <div>
          <label className="label">Password</label>
          <IconInput icon="lock" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder="••••••••" />
        </div>
        {err ? <p className="text-sm text-red-300">{err}</p> : null}
        <button disabled={loading} className="btn-gold w-full rounded-xl py-3 disabled:opacity-60">
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
