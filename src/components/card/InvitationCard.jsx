import { FIELD_LABELS, fieldValue } from "@/lib/layout";
import { formatDateParts, formatTime } from "@/lib/utils";
import { Decorations } from "./Decorations";
import { DIVIDER_FOR, Divider } from "./Ornaments";
import { alpha, isDark, mix } from "./tone";
import { applyDesign, ornamentOf, shapeOf, shownData } from "@/lib/design";
import { FONT_LIST, fontInfo } from "@/lib/fonts";
import { DesignOrnament } from "./DesignOrnaments";
import { LuxeLayer, LuxeRoot } from "./LuxeRoot";
import { paperStyle } from "./paper";
import { HtmlCard } from "./HtmlCard";

/** CSS for a "Choose the layout" outline (border-radius or clip-path), also used by the frame layers. */
const outline = (shape) => (shape?.clip ? { clipPath: shape.clip } : shape?.radius ? { borderRadius: shape.radius } : {});

export const FONT_VARS = Object.fromEntries(FONT_LIST.map((f) => [f.id, `var(--font-${f.id})`]));

/**
 * Where the text block may sit for each style: [top, right, bottom, left] in % of the
 * card width (CSS padding percentages), chosen so the text clears the artwork.
 */
const PAD = {
  royal: [17, 15, 18, 15],
  floral: [18, 15, 19, 15],
  arch: [28, 17, 11, 17],
  minimal: [15, 14, 15, 14],
  celestial: [19, 15, 15, 15],
  playful: [24, 15, 13, 15],
  modern: [36, 12, 17, 12],
  botanical: [25, 14, 23, 14],
  deco: [26, 16, 24, 16],
  mandala: [27, 15, 26, 15],
  watercolor: [18, 15, 17, 15],
  garland: [31, 15, 16, 15],
  jaali: [30, 15, 27, 15],
  bunting: [27, 14, 17, 14],
  winter: [26, 15, 23, 15],
  fireworks: [28, 14, 19, 14],
  hydrangea: [21, 17, 19, 17],
  palace: [33, 29, 15, 29],
  goldrose: [13, 14, 25, 14],
  portrait: [45, 14, 9, 14],
  couple: [8, 14, 47, 14],
  pressed: [18, 17, 16, 17],
};
const DEFAULT_PAD = [15, 13, 14, 13];

/**
 * Illustrated styles keep their text inside a smaller area (top, right, bottom, left in %)
 * so it never runs into the artwork. The area is its own size container, so every
 * text size (in cqw) shrinks with it and the whole block fits.
 */
const TEXT_BOX = {
  couple: [5, 14, 50, 14],
  portrait: [45, 12, 4, 12],
  palace: [30, 19, 8, 19],
};

function TextBox({ box, children }) {
  if (!box) return <>{children}</>;
  const [top, right, bottom, left] = box;
  return (
    <div className="absolute z-10" style={{ top: `${top}%`, right: `${right}%`, bottom: `${bottom}%`, left: `${left}%`, containerType: "inline-size" }}>
      {children}
    </div>
  );
}

const hasArabic = (s) => /[؀-ۿ]/.test(s || "");

/** Rough average glyph width (in em) per heading font, used to size names so they fit. */
const CHAR_W = Object.fromEntries(FONT_LIST.map((f) => [f.id, f.cw]));

/** How many lines `text` needs at `size` (cqw) in a column `width` cqw wide. */
function lineCount(text, size, cw, width) {
  const n = [...(text || "")].length;
  return Math.max(1, Math.ceil((n * size * cw) / (width * 0.95)));
}

/** Largest name size (≤ base) that keeps a name on one line, or two balanced lines if it is long. */
function fitName(text, base, cw, width, oneLineFloor) {
  const n = Math.max(4, [...(text || "")].length);
  const one = width / (n * cw);
  if (one >= base) return base;
  if (one >= base * oneLineFloor) return one;
  return Math.max(base * 0.5, Math.min(base * 0.82, (width * 1.8) / (n * cw)));
}

const r2 = (n) => Math.round(n * 100) / 100;

/** Letter-spaced capitals. */
const track = (em) => ({ textTransform: "uppercase", letterSpacing: `${em}em` });
/** Same, with the trailing tracking balanced by an equal left padding so the text stays centred. */
const caps = (em) => ({ ...track(em), paddingLeft: `${em}em` });

export function InvitationCard({
  template: baseTemplate,
  data: rawData,
  watermark = false,
  className = "",
  style,
  editor,
}) {
  // Made from the admin's own HTML / CSS / JS files: that page draws the whole card.
  // (A customer's own "Design your own card" design still uses the built-in drawing.)
  if (baseTemplate?.html?.id && !rawData?.design) return <HtmlCard template={baseTemplate} data={rawData ?? {}} watermark={watermark} className={className} style={style} />;
  // A customer's own design ("Design your own card") is applied over the base template.
  const design = rawData?.design && typeof rawData.design === "object" ? rawData.design : null;
  const template = design ? applyDesign(baseTemplate, design) : baseTemplate;
  const data = design ? shownData(rawData, design) : rawData;
  const orn = design ? ornamentOf(design.ornament) : null;
  const { shape, frame, luxe } = design ? shapeOf(design) : { shape: null, frame: null, luxe: false };
  const p = template.palette;
  const st = template.style;
  const font = FONT_VARS[template.headingFont] ? template.headingFont : "elegant";
  const heading = FONT_VARS[font];
  const isScript = fontInfo(font)?.kind === "script";
  const letterFx = design?.letterFx ?? "plain";
  const isModern = st === "modern";
  const isRound = font === "round";
  const dp = formatDateParts(data.date);
  const seed = parseInt(String(template.id ?? "").replace(/\D/g, "") || "7", 10) || 7;
  const bodyFont = isRound ? "var(--font-round)" : isModern ? "var(--font-sans)" : "var(--font-elegant)";
  const serifBody = !isRound && !isModern;
  const dark = isDark(p.bg);
  const paper = design ? paperStyle(design.paper, p, dark) : null;
  const box = TEXT_BOX[st];
  const cardBg = `radial-gradient(120% 75% at 50% 0%, ${p.bg2} 0%, ${alpha(p.bg2, 0)} 64%), radial-gradient(110% 55% at 50% 108%, ${alpha(p.bg2, 0.55)} 0%, ${alpha(p.bg2, 0)} 70%), ${p.bg}`;
  const basePad = orn?.pad ?? PAD[st] ?? DEFAULT_PAD;
  const pad = basePad.map((v, i) => v + (shape?.pad?.[i] ?? 0) + (frame?.pad ?? 0));

  // ---- size the text block to the space it has (all values in cqw of the text area) ----
  const W = box ? 100 : 100 - pad[1] - pad[3];
  const H = box ? ((100 - box[0] - box[2]) * 1.4) / ((100 - box[1] - box[3]) / 100) : 140 - pad[0] - pad[2];
  const names = [data.name1 || "Your Name", data.name2].filter(Boolean);
  const couple = names.length > 1;
  const nameCw = isModern ? 0.78 : CHAR_W[font];
  const nameBase = isScript ? (couple ? 10.5 : 11.5) : couple ? 7.8 : 8.8;
  const nameSize = Math.min(
    ...names.map((n) =>
      hasArabic(n) ? fitName(n, couple ? 8.6 : 9.6, 0.42, W * 0.94, 0.7) : fitName(n, nameBase, nameCw, W * 0.94, couple ? 0.64 : 0.72),
    ),
  );
  const nameLH = isScript ? 1.14 : 1.08;

  const photo = data.photoUrl && st !== "portrait";
  const quoteAr = hasArabic(data.quote);
  const hostAr = hasArabic(data.hostLine);
  const msgAr = hasArabic(data.message);
  const venueAr = hasArabic(data.venue);
  const time = data.time ? formatTime(data.time) : "";
  const fnList = data.functions?.length ? [data.mainFunctionName || data.title, ...data.functions.map((f) => f.name)].filter(Boolean).join("  ·  ") : "";

  const GAP = 1.5;
  const SPACER = 4.5;
  const bodyW = serifBody ? 1 : 1.15;
  /** Estimated height of the whole text block when every size is scaled by f. */
  const measure = (f) => {
    // Height of `text` set at size s (unscaled) with line-height lh, wrapping in `width`.
    // bodyW widens the estimate for Poppins / Fredoka, which run wider than Cormorant.
    const t = (text, s, cw, width, lh, maxLines = 99) => s * f * lh * Math.min(maxLines, lineCount(text, s * f, cw * bodyW, width));
    const hs = [
      photo ? 24.5 * f : 0,
      data.quote ? (quoteAr ? t(data.quote, 4.6, 0.36, W, 1.6) : isScript ? t(data.quote, 5.2, 0.4, W, 1.25) : t(data.quote, 3, 0.85, W, 1.45)) : 0,
      data.hostLine ? (hostAr ? t(data.hostLine, 3.4, 0.42, W, 2) : t(data.hostLine, 2.6, 0.78, Math.min(W, 76 * f), 1.5)) : 0,
      names.reduce((h, n) => h + t(n, nameSize, hasArabic(n) ? 0.42 : nameCw, W, hasArabic(n) ? 1.75 : nameLH), 0) + (couple ? 6.4 * f : 0) + 0.8 * f,
      data.title ? t(data.title, 3.1, 0.88, W, 1.4) + (isModern ? 2 * f : 0) : 0,
      3.8 * f,
      (isScript ? 10.5 : 8.8) * f,
      3.6 * f,
      data.venue ? t(data.venue, 3.3, venueAr ? 0.45 : 0.8, W, venueAr ? 1.9 : 1.3) : 0,
      data.address ? t(data.address, 2.7, 0.48, Math.min(W, 66 * f), 1.35) + 0.4 * f : 0,
      data.dressCode ? 2.3 * 1.5 * f : 0,
      fnList ? t(fnList, 2.3, 0.78, W * 0.9, 1.5) + 1.8 * f : 0,
      data.message ? (msgAr ? t(data.message, 2.8, 0.4, Math.min(W, 64 * f), 1.95, 2) : t(data.message, 2.9, 0.45, Math.min(W, 64 * f), 1.45, 3)) + 0.4 * f : 0,
    ];
    const shown = hs.filter((h) => h > 0).length;
    // Measured in the browser this lands within a few % of the real height, on the safe side.
    return hs.reduce((a, b) => a + b, 0) + GAP * f * (shown + 2);
  };
  // Largest scale (60–100%) at which the block still fits; smaller text wraps less, so search.
  let fit = 1;
  if (measure(1) > H) {
    let lo = 0.6;
    let hi = 1;
    for (let i = 0; i < 7; i++) {
      const mid = (lo + hi) / 2;
      if (measure(mid) > H) hi = mid;
      else lo = mid;
    }
    fit = lo;
  }
  const z = (n) => `${r2(n * fit)}cqw`;

  // On dark cards a soft halo in the card colour keeps text crisp where it brushes the artwork,
  // and names get a faint glow of their own colour. Light cards stay flat (a light halo
  // would blur thin strokes at tile size).
  const halo = dark ? `0 0 ${z(1.2)} ${alpha(p.bg, 0.9)}` : "none";
  const nameShadow = dark ? `${halo}, 0 0 ${z(3)} ${alpha(p.primary, 0.28)}` : "none";
  const hair = alpha(p.primary, dark ? 0.7 : 0.6);
  const strong = serifBody ? 600 : 500;

  // Flexible space between the text groups: grows up to SPACER when there is room, else 0.
  const spacer = <div aria-hidden="true" style={{ flex: "1 1 0", minHeight: 0, maxHeight: z(SPACER) }} />;

  // "Choose the lettering" finish for the names.
  const nameFx =
    letterFx === "foil"
      ? {
          backgroundImage: `linear-gradient(100deg, ${mix(p.primary, "#000000", 0.25)} 0%, ${mix(p.primary, "#ffffff", 0.55)} 28%, ${p.primary} 45%, ${mix(p.primary, "#000000", 0.2)} 62%, ${mix(p.primary, "#ffffff", 0.45)} 82%, ${p.primary} 100%)`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          textShadow: "none",
          filter: `drop-shadow(0 ${z(0.25)} ${z(0.3)} ${alpha("#000000", dark ? 0.5 : 0.25)})`,
          paddingInline: "0.08em",
        }
      : letterFx === "emboss"
        ? { textShadow: `0 ${z(0.18)} 0 ${alpha(dark ? "#000000" : "#ffffff", dark ? 0.8 : 0.9)}, 0 ${z(-0.12)} 0 ${alpha(dark ? "#ffffff" : "#000000", dark ? 0.25 : 0.22)}, 0 ${z(0.6)} ${z(1.2)} ${alpha("#000000", dark ? 0.45 : 0.18)}` }
        : {};

  const nameStyle = (n) =>
    hasArabic(n)
      ? { fontFamily: "var(--font-urdu)", fontSize: z(nameSize), lineHeight: 1.75 }
      : {
          fontFamily: heading,
          fontSize: z(nameSize),
          lineHeight: nameLH,
          textTransform: isModern ? "uppercase" : "none",
          fontWeight: isModern ? 800 : font === "classic" ? 500 : 400,
          letterSpacing: isModern ? "0.04em" : font === "classic" ? "0.02em" : 0,
          ...nameFx,
        };

  const amp = isScript
    ? { fontFamily: heading, fontSize: z(6.4), lineHeight: 1 }
    : isModern
      ? { fontFamily: "var(--font-sans)", fontWeight: 600, fontSize: z(4.2), lineHeight: 1.1 }
      : isRound
        ? { fontFamily: "var(--font-round)", fontSize: z(5), lineHeight: 1.1 }
        : { fontFamily: "var(--font-elegant)", fontStyle: "italic", fontSize: z(6.2), lineHeight: 1 };

  const dateSide = {
    ...track(0.2),
    fontSize: z(2.4),
    fontWeight: strong,
    whiteSpace: "nowrap",
    borderTop: `1px solid ${hair}`,
    borderBottom: `1px solid ${hair}`,
    padding: `${z(0.9)} 0 ${z(0.9)} 0.2em`,
    textAlign: "center",
    lineHeight: 1.2,
  };

  return (
    <div
      dir="ltr"
      className={`invite-card relative overflow-hidden select-none ${className}`}
      style={{
        aspectRatio: "5 / 7",
        containerType: "inline-size",
        background: cardBg,
        color: p.text,
        fontFamily: bodyFont,
        ...outline(shape),
        ...style,
      }}
    >
      {(() => {
        const art = (
          <>
          {template.bgImage ? (
            // Custom artwork replaces the built-in decorations.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={template.bgImage} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
          ) : (
            <>
              {/* Frame: stacked copies of the outline, each a little smaller, in gold / mat / card colour. */}
              {frame?.layers.map(([role, inset], i) => (
                <div
                  key={i}
                  aria-hidden="true"
                  className="pointer-events-none absolute"
                  style={{ inset: `${inset}cqw`, background: role === "bg" ? cardBg : role === "mat" ? mix(p.bg2, p.primary, dark ? 0.18 : 0.3) : p.primary, ...outline(shape) }}
                />
              ))}
              {paper ? <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={paper} /> : null}
              {orn?.own ? <DesignOrnament kind={orn.gen ? "gen" : orn.id} gen={orn.gen} p={p} /> : <Decorations style={st} p={p} seed={seed} photo={data.photoUrl} />}
              {/* Paper finish: a gentle vignette and a faint diagonal sheen. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `linear-gradient(118deg, rgba(255,255,255,0) 30%, rgba(255,255,255,${dark ? 0.07 : 0.16}) 47%, rgba(255,255,255,0) 62%), radial-gradient(135% 100% at 50% 45%, rgba(0,0,0,0) 58%, ${dark ? "rgba(0,0,0,0.34)" : alpha(mix(p.bg2, p.primary, 0.35), 0.22)} 100%)`,
                }}
              />
            </>
          )}
          </>
        );
        const text = (
          <>
          {template.layout?.length ? (
            <PlacedFields fields={template.layout} data={data} p={p} editor={editor} />
          ) : (
            <TextBox box={box}>
              <div
                className="relative z-10 flex h-full flex-col items-center justify-center text-center"
                style={{ padding: box ? 0 : pad.map((v) => `${v}%`).join(" "), gap: z(GAP), textShadow: halo }}
              >
                {/* The portrait style shows the photo large in its arch instead. */}
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.photoUrl}
                    alt=""
                    style={{
                      width: z(22),
                      height: z(22),
                      flexShrink: 0,
                      borderRadius: "999px",
                      objectFit: "cover",
                      border: `${z(0.6)} solid ${p.bg}`,
                      boxShadow: `0 0 0 ${z(0.4)} ${p.primary}, 0 ${z(0.8)} ${z(2.4)} ${alpha("#000000", dark ? 0.45 : 0.18)}`,
                      marginBottom: z(0.6),
                    }}
                  />
                ) : null}

                {data.quote ? (
                  <div
                    dir={quoteAr ? "rtl" : undefined}
                    style={
                      quoteAr
                        ? { fontFamily: "var(--font-arabic)", fontSize: z(4.6), color: p.primary, lineHeight: 1.6 }
                        : isScript
                          ? { fontFamily: heading, fontSize: z(5.2), color: p.primary, lineHeight: 1.25 }
                          : { fontFamily: heading, fontSize: z(3), color: p.primary, lineHeight: 1.45, fontWeight: isModern ? 600 : strong, ...caps(0.3) }
                    }
                  >
                    {data.quote}
                  </div>
                ) : null}

                {data.hostLine ? (
                  <div
                    dir={hostAr ? "rtl" : undefined}
                    style={
                      hostAr
                        ? { fontFamily: "var(--font-urdu)", fontSize: z(3.4), opacity: 0.92, lineHeight: 2 }
                        : { fontSize: z(2.6), fontWeight: strong, opacity: 0.85, lineHeight: 1.5, maxWidth: z(76), textWrap: "balance", ...caps(0.22) }
                    }
                  >
                    {data.hostLine}
                  </div>
                ) : null}

                {spacer}

                <div style={{ color: p.primary, margin: `${z(0.4)} 0`, maxWidth: "100%", textShadow: nameShadow, textWrap: "balance", overflowWrap: "break-word" }}>
                  <div style={nameStyle(names[0])} dir={hasArabic(names[0]) ? "rtl" : undefined}>
                    {names[0]}
                  </div>
                  {couple ? (
                    <>
                      <div
                        className="flex items-center justify-center"
                        style={{ ...amp, color: p.accent, gap: z(2.2), margin: isScript ? `${z(0.2)} 0 ${z(0.6)}` : `${z(0.6)} 0` }}
                      >
                        {isScript || isRound ? null : <span style={{ width: z(7), height: "1px", background: alpha(p.accent, 0.6) }} />}
                        <span>&amp;</span>
                        {isScript || isRound ? null : <span style={{ width: z(7), height: "1px", background: alpha(p.accent, 0.6) }} />}
                      </div>
                      <div style={nameStyle(names[1])} dir={hasArabic(names[1]) ? "rtl" : undefined}>
                        {names[1]}
                      </div>
                    </>
                  ) : null}
                </div>

                {spacer}

                {data.title ? (
                  <div
                    style={{
                      fontSize: z(isModern ? 2.8 : 3.1),
                      fontWeight: isModern ? 700 : serifBody ? 700 : 600,
                      lineHeight: 1.4,
                      color: isModern ? p.bg : p.text,
                      background: isModern ? p.primary : "transparent",
                      padding: isModern ? `${z(1)} ${z(3)} ${z(1)} calc(${z(3)} + 0.28em)` : "0 0 0 0.32em",
                      textShadow: isModern ? "none" : undefined,
                      maxWidth: "100%",
                      textWrap: "balance",
                      ...track(isModern ? 0.28 : 0.32),
                    }}
                  >
                    {data.title}
                  </div>
                ) : null}

                <Divider kind={DIVIDER_FOR[st] ?? "classic"} color={p.primary} accent={p.accent} bg={p.bg} width={z(38)} />

                <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", columnGap: z(2.6), width: z(66), maxWidth: "100%" }}>
                  <div style={dateSide}>{dp.weekday}</div>
                  <div
                    style={{
                      fontFamily: heading,
                      fontSize: z(isScript ? 10.5 : 8.8),
                      color: p.primary,
                      lineHeight: 1,
                      fontWeight: isModern ? 800 : font === "classic" ? 500 : 400,
                      minWidth: z(isScript ? 10 : 12),
                      padding: isScript ? `0 ${z(0.6)}` : 0,
                      textShadow: nameShadow,
                    }}
                  >
                    {dp.day}
                  </div>
                  <div style={dateSide}>{dp.month}</div>
                </div>

                <div style={{ fontSize: z(2.6), fontWeight: strong, lineHeight: 1.4, ...caps(0.26) }}>
                  {dp.year}
                  {time ? (
                    <>
                      <span
                        aria-hidden="true"
                        style={{ display: "inline-block", width: "0.36em", height: "0.36em", background: p.primary, transform: "rotate(45deg)", margin: "0 0.75em 0 0.55em", verticalAlign: "0.14em" }}
                      />
                      {time}
                    </>
                  ) : null}
                </div>

                {spacer}

                {data.venue ? (
                  <div style={{ maxWidth: "100%" }}>
                    <div
                      dir={venueAr ? "rtl" : undefined}
                      style={
                        venueAr
                          ? { fontFamily: "var(--font-urdu)", fontSize: z(3.4), lineHeight: 1.9, color: p.primary, fontWeight: 700 }
                          : serifBody
                            ? { fontSize: z(3.3), fontWeight: 700, color: p.primary, lineHeight: 1.3, textWrap: "balance", ...caps(0.12) }
                            : { fontSize: z(3.5), fontWeight: 700, color: p.primary, lineHeight: 1.3, letterSpacing: "0.02em", textWrap: "balance" }
                      }
                    >
                      {data.venue}
                    </div>
                    {data.address ? (
                      <div
                        dir={hasArabic(data.address) ? "rtl" : undefined}
                        style={{
                          fontSize: z(2.7),
                          opacity: 0.86,
                          lineHeight: 1.35,
                          marginTop: z(0.4),
                          maxWidth: z(66),
                          marginInline: "auto",
                          textWrap: "balance",
                          fontStyle: serifBody ? "italic" : "normal",
                          fontWeight: serifBody ? 500 : 400,
                        }}
                      >
                        {data.address}
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {data.dressCode ? (
                  <div style={{ fontSize: z(2.3), fontWeight: strong, opacity: 0.82, lineHeight: 1.5, ...caps(0.18) }}>
                    Dress code <span style={{ color: p.primary }}>·</span> {data.dressCode}
                  </div>
                ) : null}

                {fnList ? (
                  <div
                    style={{
                      fontSize: z(2.3),
                      fontWeight: strong,
                      lineHeight: 1.5,
                      color: p.primary,
                      border: `1px solid ${alpha(p.primary, 0.5)}`,
                      background: alpha(p.primary, dark ? 0.1 : 0.07),
                      borderRadius: z(3),
                      padding: `${z(0.8)} ${z(3)} ${z(0.8)} calc(${z(3)} + 0.14em)`,
                      maxWidth: "100%",
                      textWrap: "balance",
                      ...track(0.14),
                    }}
                  >
                    {fnList}
                  </div>
                ) : null}

                {data.message ? (
                  <div
                    dir={msgAr ? "rtl" : undefined}
                    style={{
                      ...(msgAr
                        ? { fontFamily: "var(--font-urdu)", lineHeight: 1.95, fontSize: z(2.8) }
                        : { fontStyle: serifBody || isRound ? "italic" : "normal", lineHeight: 1.45, fontSize: z(2.9), fontWeight: serifBody ? 500 : 400 }),
                      opacity: 0.9,
                      maxWidth: z(64),
                      marginTop: z(0.4),
                      flexShrink: 0,
                      textWrap: "pretty",
                      display: "-webkit-box",
                      WebkitLineClamp: msgAr ? 2 : 3,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {data.message}
                  </div>
                ) : null}
              </div>
            </TextBox>
          )}
          </>
        );
        if (!luxe) return (
          <>
            {art}
            {text}
          </>
        );
        // 3D Luxe: artwork, a sparkle layer and the text move by different amounts as the card tilts.
        return (
          <LuxeRoot>
            <LuxeLayer depth={-1.6} className="scale-[1.05]">{art}</LuxeLayer>
            <LuxeLayer depth={-0.6} className="pointer-events-none">
              <svg viewBox="0 0 100 140" className="absolute inset-0 h-full w-full" aria-hidden="true">
                {[[14, 30, 1.2], [86, 26, 0.9], [22, 108, 0.8], [80, 112, 1.3], [50, 12, 0.7], [8, 70, 0.6], [93, 74, 0.8]].map(([x, y, r], i) => (
                  <path key={i} d={`M${x} ${y - r * 2.4} Q${x} ${y} ${x + r * 2.4} ${y} Q${x} ${y} ${x} ${y + r * 2.4} Q${x} ${y} ${x - r * 2.4} ${y} Q${x} ${y} ${x} ${y - r * 2.4}Z`} fill={i % 2 ? p.accent : p.primary} opacity="0.85" />
                ))}
              </svg>
            </LuxeLayer>
            <LuxeLayer depth={1.2} className="z-10">{text}</LuxeLayer>
          </LuxeRoot>
        );
      })()}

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

/** Full-template mode: each field drawn at the exact spot the admin placed it. */
function PlacedFields({ fields, data, p, editor }) {
  return (
    <>
      {fields.map((f) => {
        const value = fieldValue(f, data);
        if (!value && !editor) return null;
        const placeholder = !value;
        const box = {
          position: "absolute",
          left: `${f.x}%`,
          top: `${f.y}%`,
          width: `${f.w}%`,
          transform: "translate(-50%, -50%)",
          zIndex: 10,
          ...(editor
            ? {
                cursor: "move",
                touchAction: "none",
                outline: editor.selected === f.id ? "2px dashed #c084fc" : "1px dashed rgba(255,255,255,0.35)",
                outlineOffset: "0.4cqw",
              }
            : {}),
        };
        const handlers = editor ? { onPointerDown: (e) => editor.onPointerDown(f.id, e) } : {};

        if (f.key === "photo") {
          return (
            <div key={f.id} style={{ ...box, aspectRatio: "1 / 1" }} {...handlers}>
              {value ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={value} alt="" draggable={false} style={{ width: "100%", height: "100%", borderRadius: "999px", objectFit: "cover", border: `0.6cqw solid ${f.color || p.primary}` }} />
              ) : (
                <div style={{ width: "100%", height: "100%", borderRadius: "999px", border: `0.6cqw dashed ${f.color}`, display: "grid", placeItems: "center", fontSize: "2.4cqw", opacity: 0.7, color: f.color }}>Photo</div>
              )}
            </div>
          );
        }

        const arabic = hasArabic(value);
        const urdu = arabic && f.key !== "quote";
        return (
          <div
            key={f.id}
            dir={arabic ? "rtl" : undefined}
            {...handlers}
            style={{
              ...box,
              fontSize: `${f.size}cqw`,
              fontFamily: arabic ? (urdu ? "var(--font-urdu)" : "var(--font-arabic)") : FONT_VARS[f.font],
              color: f.color,
              textAlign: f.align,
              fontWeight: f.bold ? 700 : 400,
              fontStyle: f.italic ? "italic" : "normal",
              textTransform: f.upper && !arabic ? "uppercase" : "none",
              letterSpacing: arabic ? 0 : `${f.spacing}em`,
              lineHeight: urdu ? 1.9 : 1.25,
              whiteSpace: "pre-line",
              overflowWrap: "anywhere",
              opacity: placeholder ? 0.45 : 1,
            }}
          >
            {value || FIELD_LABELS[f.key]}
          </div>
        );
      })}
    </>
  );
}
