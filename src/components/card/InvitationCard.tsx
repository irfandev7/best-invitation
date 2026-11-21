import type { CSSProperties } from "react";
import type { HeadingFont, InvitationData, Template, TemplateStyle } from "@/lib/types";
import { formatDateParts, formatTime } from "@/lib/utils";
import { Decorations } from "./Decorations";

export const FONT_VARS: Record<HeadingFont, string> = {
  script: "var(--font-script)",
  serif: "var(--font-serif)",
  classic: "var(--font-classic)",
  elegant: "var(--font-elegant)",
  round: "var(--font-round)",
  sans: "var(--font-sans)",
};

const PADDING: Record<TemplateStyle, string> = {
  royal: "13% 13% 12%",
  floral: "17% 15% 15%",
  arch: "27% 17% 10%",
  minimal: "13% 13%",
  celestial: "17% 15% 14%",
  playful: "23% 16% 12%",
  modern: "33% 12% 17%",
  botanical: "24% 14% 22%",
  deco: "24% 16% 20%",
  mandala: "26% 15% 24%",
  watercolor: "17% 15% 15%",
  garland: "30% 15% 13%",
};

const hasArabic = (s: string) => /[؀-ۿ]/.test(s);

export function InvitationCard({
  template,
  data,
  watermark = false,
  className = "",
  style,
}: {
  template: Pick<Template, "style" | "palette" | "headingFont" | "id">;
  data: InvitationData;
  watermark?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const p = template.palette;
  const heading = FONT_VARS[template.headingFont];
  const isScript = template.headingFont === "script";
  const dp = formatDateParts(data.date);
  const seed = parseInt(template.id.replace(/\D/g, "") || "7", 10) || 7;
  const isModern = template.style === "modern";
  const bodyFont = template.headingFont === "round" ? "var(--font-round)" : isModern ? "var(--font-sans)" : "var(--font-elegant)";

  const nameSize = isScript ? (data.name2 ? 10.5 : 11.5) : data.name2 ? 7.6 : 8.6;

  return (
    <div
      dir="ltr"
      className={`invite-card relative overflow-hidden select-none ${className}`}
      style={{
        aspectRatio: "5 / 7",
        containerType: "inline-size",
        background: `radial-gradient(120% 80% at 50% 0%, ${p.bg2} 0%, ${p.bg} 60%)`,
        color: p.text,
        fontFamily: bodyFont,
        ...style,
      }}
    >
      <Decorations style={template.style} p={p} seed={seed} />

      <div
        className="relative z-10 flex h-full flex-col items-center justify-center text-center"
        style={{ padding: PADDING[template.style], gap: "1.6cqw" }}
      >
        {data.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={data.photoUrl}
            alt=""
            style={{ width: "22cqw", height: "22cqw", borderRadius: "999px", objectFit: "cover", border: `0.6cqw solid ${p.primary}`, marginBottom: "1cqw" }}
          />
        ) : null}

        {data.quote ? (
          <div
            style={{
              fontFamily: hasArabic(data.quote) ? "var(--font-arabic)" : heading,
              fontSize: hasArabic(data.quote) ? "4.6cqw" : isScript ? "5.4cqw" : "3.4cqw",
              color: p.primary,
              letterSpacing: hasArabic(data.quote) || isScript ? 0 : "0.3em",
              textTransform: hasArabic(data.quote) || isScript ? "none" : "uppercase",
              lineHeight: 1.4,
            }}
          >
            {data.quote}
          </div>
        ) : null}

        {data.hostLine ? (
          <div
            dir={hasArabic(data.hostLine) ? "rtl" : undefined}
            style={
              hasArabic(data.hostLine)
                ? { fontFamily: "var(--font-urdu)", fontSize: "3.4cqw", opacity: 0.9, lineHeight: 2 }
                : { fontSize: "2.9cqw", letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.85, lineHeight: 1.5 }
            }
          >
            {data.hostLine}
          </div>
        ) : null}

        <div style={{ fontFamily: heading, color: p.primary, lineHeight: 1.05, margin: "1cqw 0" }}>
          <div
            style={{
              fontSize: `${nameSize}cqw`,
              textTransform: isModern ? "uppercase" : "none",
              fontWeight: isModern ? 800 : 400,
              letterSpacing: isModern ? "0.04em" : 0,
            }}
          >
            {data.name1 || "Your Name"}
          </div>
          {data.name2 ? (
            <>
              <div style={{ fontSize: isScript ? "7cqw" : "5cqw", color: p.accent, margin: "0.4cqw 0" }}>&amp;</div>
              <div
                style={{
                  fontSize: `${nameSize}cqw`,
                  textTransform: isModern ? "uppercase" : "none",
                  fontWeight: isModern ? 800 : 400,
                  letterSpacing: isModern ? "0.04em" : 0,
                }}
              >
                {data.name2}
              </div>
            </>
          ) : null}
        </div>

        {data.title ? (
          <div
            style={{
              fontSize: "3.3cqw",
              letterSpacing: "0.32em",
              textTransform: "uppercase",
              fontWeight: 600,
              color: isModern ? p.bg : p.text,
              background: isModern ? p.primary : "transparent",
              padding: isModern ? "1cqw 3cqw" : 0,
            }}
          >
            {data.title}
          </div>
        ) : null}

        <svg viewBox="0 0 200 12" style={{ width: "34cqw", margin: "0.6cqw 0" }}>
          <line x1="0" y1="6" x2="80" y2="6" stroke={p.primary} strokeWidth="1" />
          <path d="M92 6 L100 0 L108 6 L100 12 Z" fill={p.primary} />
          <line x1="120" y1="6" x2="200" y2="6" stroke={p.primary} strokeWidth="1" />
        </svg>

        <div className="flex items-center justify-center" style={{ gap: "3cqw" }}>
          <div style={{ fontSize: "2.9cqw", letterSpacing: "0.2em", textTransform: "uppercase", borderTop: `1px solid ${p.primary}`, borderBottom: `1px solid ${p.primary}`, padding: "1cqw 0", minWidth: "18cqw" }}>
            {dp.weekday}
          </div>
          <div style={{ fontFamily: heading, fontSize: isScript ? "11cqw" : "9cqw", color: p.primary, lineHeight: 1, fontWeight: isModern ? 800 : 400 }}>
            {dp.day}
          </div>
          <div style={{ fontSize: "2.9cqw", letterSpacing: "0.2em", textTransform: "uppercase", borderTop: `1px solid ${p.primary}`, borderBottom: `1px solid ${p.primary}`, padding: "1cqw 0", minWidth: "18cqw" }}>
            {dp.month}
          </div>
        </div>
        <div style={{ fontSize: "3cqw", letterSpacing: "0.25em" }}>
          {dp.year}
          {data.time ? ` • ${formatTime(data.time)}` : ""}
        </div>

        {data.venue ? (
          <div style={{ marginTop: "1cqw" }}>
            <div style={{ fontSize: "4cqw", fontWeight: 700, color: p.primary, letterSpacing: "0.04em" }}>{data.venue}</div>
            {data.address ? <div style={{ fontSize: "2.9cqw", opacity: 0.85 }}>{data.address}</div> : null}
          </div>
        ) : null}

        {data.dressCode ? (
          <div style={{ fontSize: "2.6cqw", letterSpacing: "0.15em", textTransform: "uppercase", opacity: 0.8 }}>Dress code • {data.dressCode}</div>
        ) : null}

        {data.functions?.length ? (
          <div
            style={{
              fontSize: "2.7cqw",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: p.primary,
              border: `1px solid ${p.primary}66`,
              borderRadius: "99px",
              padding: "0.8cqw 3cqw",
            }}
          >
            {[data.mainFunctionName || data.title, ...data.functions.map((f) => f.name)].join(" • ")}
          </div>
        ) : null}

        {data.message ? (
          <div
            dir={hasArabic(data.message) ? "rtl" : undefined}
            style={{
              ...(hasArabic(data.message) ? { fontFamily: "var(--font-urdu)", lineHeight: 1.9, fontSize: "2.7cqw" } : { fontStyle: "italic", lineHeight: 1.45, fontSize: "3cqw" }),
              opacity: 0.9,
              maxWidth: "70cqw",
              display: "-webkit-box",
              WebkitLineClamp: hasArabic(data.message) ? 2 : 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {data.message}
          </div>
        ) : null}
      </div>

      {watermark ? (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden">
          <div
            style={{
              transform: "rotate(-30deg)",
              fontSize: "6cqw",
              fontWeight: 800,
              letterSpacing: "0.2em",
              color: p.text,
              opacity: 0.16,
              whiteSpace: "nowrap",
            }}
          >
            BEST INVITATION • PREVIEW • BEST INVITATION
          </div>
        </div>
      ) : null}
    </div>
  );
}
