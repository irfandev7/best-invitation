import { forwardRef } from "react";
import { Decorations } from "@/components/card/Decorations";
import { FONT_VARS } from "@/components/card/InvitationCard";
import type { Greeting } from "@/lib/greetings";

/** Square greeting card that scales with its container (cqw units). */
export const GreetingCard = forwardRef<HTMLDivElement, { greeting: Greeting; message?: string; from?: string; seed?: number }>(function GreetingCard(
  { greeting, message, from, seed = 3 },
  ref,
) {
  const p = greeting.palette;
  const font = FONT_VARS[greeting.font];
  return (
    <div
      ref={ref}
      dir="ltr"
      className="invite-card relative overflow-hidden"
      style={{ aspectRatio: "5 / 7", containerType: "inline-size", background: `radial-gradient(120% 80% at 50% 0%, ${p.bg2} 0%, ${p.bg} 60%)`, color: p.text }}
    >
      <Decorations style={greeting.style} p={p} seed={seed} />
      <div className="relative z-10 flex h-full flex-col items-center justify-center text-center" style={{ padding: "22% 14%", gap: "3cqw" }}>
        <div dir="rtl" style={{ fontFamily: "var(--font-urdu)", fontSize: "7cqw", color: p.primary, lineHeight: 2 }}>
          {greeting.urdu}
        </div>
        <div style={{ fontFamily: font, fontSize: greeting.font === "script" ? "12cqw" : "8cqw", color: p.primary, lineHeight: 1.1 }}>{greeting.title}</div>
        <svg viewBox="0 0 200 12" style={{ width: "36cqw" }}>
          <line x1="0" y1="6" x2="80" y2="6" stroke={p.primary} strokeWidth="1" />
          <path d="M92 6 L100 0 L108 6 L100 12 Z" fill={p.primary} />
          <line x1="120" y1="6" x2="200" y2="6" stroke={p.primary} strokeWidth="1" />
        </svg>
        <div dir="auto" style={{ fontFamily: "var(--font-elegant)", fontStyle: "italic", fontSize: "4.4cqw", lineHeight: 1.5, opacity: 0.92 }}>
          {message ?? greeting.message}
        </div>
        {from ? (
          <div style={{ marginTop: "2cqw", fontSize: "3.6cqw", letterSpacing: "0.15em", textTransform: "uppercase" }}>
            With love, <span style={{ color: p.primary, fontWeight: 600 }}>{from}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
});
