/*
 * Small typographic ornaments for the card text block (dividers). Each one draws in a
 * 240 x 24 viewBox, uses only the palette colours passed in and contains no ids, so any
 * number of cards can sit on one page and html-to-image captures them as-is.
 */

/** Which divider each layout style uses (unknown styles fall back to "classic"). */
export const DIVIDER_FOR = {
  royal: "classic",
  arch: "classic",
  jaali: "classic",
  mandala: "classic",
  palace: "classic",
  deco: "deco",
  floral: "floral",
  botanical: "floral",
  watercolor: "floral",
  hydrangea: "floral",
  pressed: "floral",
  goldrose: "floral",
  couple: "floral",
  portrait: "floral",
  garland: "floral",
  celestial: "star",
  fireworks: "star",
  winter: "star",
  playful: "playful",
  bunting: "playful",
  modern: "modern",
  minimal: "minimal",
};

/** Thin line that tapers to a point at x0 and is ~1.6 units thick at x1. */
const taper = (x0, x1, w = 0.8) => `M${x0} 12 Q ${(x0 + x1) / 2} ${12 - w * 0.9} ${x1} ${12 - w} L${x1} ${12 + w} Q ${(x0 + x1) / 2} ${12 + w * 0.9} ${x0} 12 Z`;

function Half({ kind, c, a }) {
  switch (kind) {
    case "floral":
      return (
        <>
          <path d={taper(6, 98, 0.7)} fill={c} />
          <path d="M98 12 C 101 7.5 106 6.2 110.5 7.6 C 107.5 10.8 103 12.2 98 12 Z" fill={c} opacity="0.9" />
          <path d="M98 12 C 101 16.5 106 17.8 110.5 16.4 C 107.5 13.2 103 11.8 98 12 Z" fill={a} opacity="0.85" />
          <circle cx="90" cy="8.6" r="1.1" fill={a} />
          <circle cx="90" cy="15.4" r="1.1" fill={a} />
        </>
      );
    case "star":
      return (
        <>
          <path d={taper(10, 104, 0.6)} fill={c} />
          <circle cx="104.5" cy="12" r="1.5" fill={c} />
          <path d="M92 7.5 L92.7 9.3 L94.5 10 L92.7 10.7 L92 12.5 L91.3 10.7 L89.5 10 L91.3 9.3 Z" fill={a} />
          <circle cx="78" cy="15" r="0.9" fill={a} opacity="0.8" />
        </>
      );
    case "deco":
      return (
        <>
          <path d="M14 10.2 H98 M30 13.8 H98" stroke={c} strokeWidth="0.8" />
          <path d="M98 7 L103 12 L98 17" fill="none" stroke={c} strokeWidth="1" />
          <path d="M92 9 L95 12 L92 15" fill="none" stroke={c} strokeWidth="0.8" />
          <rect x="7.5" y="8.5" width="5" height="5" transform="rotate(45 10 11)" fill={c} />
        </>
      );
    case "playful":
      return (
        <>
          <circle cx="64" cy="12" r="1.4" fill={a} />
          <circle cx="76" cy="12" r="1.9" fill={c} />
          <circle cx="89" cy="12" r="2.4" fill={a} />
          <circle cx="102" cy="12" r="2.8" fill={c} />
        </>
      );
    case "modern":
      return <path d="M40 11.6 H106 V12.4 H40 Z" fill={c} opacity="0.7" />;
    case "minimal":
      return <path d={taper(30, 110, 0.45)} fill={c} />;
    default: // classic scroll
      return (
        <>
          <path d={taper(4, 94, 0.75)} fill={c} />
          <path
            d="M94 12 C 99 12 101.5 6.5 106 6.5 C 110 6.5 111 10.6 108.4 12.2 C 106.4 13.4 104.2 12 105.2 10.2"
            fill="none"
            stroke={c}
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path d="M101 13.2 C 104.5 17.4 109.5 17.6 113 14.6 C 109.5 13.4 105 12.8 101 13.2 Z" fill={c} opacity="0.85" />
          <circle cx="86" cy="12" r="1.5" fill={a} />
        </>
      );
  }
}

function Center({ kind, c, a, bg }) {
  switch (kind) {
    case "floral":
      return (
        <g transform="translate(120 12)">
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="0" cy="-4.2" rx="2.7" ry="4.3" fill={c} transform={`rotate(${r})`} />
          ))}
          <circle r="2.2" fill={a} />
          <circle r="0.9" fill={bg} opacity="0.8" />
        </g>
      );
    case "star":
      return (
        <>
          <path d="M120 0.5 C 120.8 8.6 122.6 11 131 12 C 122.6 13 120.8 15.4 120 23.5 C 119.2 15.4 117.4 13 109 12 C 117.4 11 119.2 8.6 120 0.5 Z" fill={c} />
          <circle cx="120" cy="12" r="1.3" fill={bg} opacity="0.7" />
        </>
      );
    case "deco":
      return (
        <>
          <path d="M120 2.5 L129.5 12 L120 21.5 L110.5 12 Z" fill="none" stroke={c} strokeWidth="1.1" />
          <path d="M120 6.5 L125.5 12 L120 17.5 L114.5 12 Z" fill={c} />
        </>
      );
    case "playful":
      return <path d="M120 19 C 111 13 112.5 5.5 117 5.5 C 118.6 5.5 119.6 6.6 120 7.8 C 120.4 6.6 121.4 5.5 123 5.5 C 127.5 5.5 129 13 120 19 Z" fill={a} />;
    case "modern":
      return <rect x="108" y="10" width="24" height="4" fill={c} />;
    case "minimal":
      return <path d="M120 7.5 L124.5 12 L120 16.5 L115.5 12 Z" fill="none" stroke={c} strokeWidth="0.9" />;
    default:
      return (
        <>
          <path d="M120 3 L127 12 L120 21 L113 12 Z" fill={c} />
          <path d="M120 8 L123 12 L120 16 L117 12 Z" fill={bg} opacity="0.55" />
          <circle cx="120" cy="1.2" r="1" fill={a} />
          <circle cx="120" cy="22.8" r="1" fill={a} />
        </>
      );
  }
}

/** Centre divider between the event title and the date. */
export function Divider({ kind = "classic", color, accent, bg, width = "40cqw", style }) {
  return (
    <svg viewBox="0 0 240 24" aria-hidden="true" style={{ width, height: "auto", display: "block", overflow: "visible", ...style }}>
      <Half kind={kind} c={color} a={accent} />
      <g transform="translate(240 0) scale(-1 1)">
        <Half kind={kind} c={color} a={accent} />
      </g>
      <Center kind={kind} c={color} a={accent} bg={bg} />
    </svg>
  );
}
