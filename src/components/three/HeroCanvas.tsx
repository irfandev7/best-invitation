"use client";

import dynamic from "next/dynamic";

const HeroScene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-12 w-12 animate-spin rounded-full border-2 border-gold/30 border-t-gold" />
    </div>
  ),
});

export function HeroCanvas() {
  return <HeroScene />;
}
