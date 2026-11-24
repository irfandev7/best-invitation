import { useId } from "react";
import { seeded } from "@/lib/utils";
import { CoupleScene, GoldRose, Hydrangea, Palace, Portrait, PressedFoil } from "./Illustrated";
import { foilStops, mix } from "./tone";

/** Round so server and browser render identical numbers (avoids hydration mismatches). */
const r2 = (n) => Math.round(n * 100) / 100;

/* All decorations draw in a 500 x 700 viewBox that matches the card ratio. */
const VB = { viewBox: "0 0 500 700", className: "absolute inset-0 h-full w-full", preserveAspectRatio: "none", "aria-hidden": true };

/** The four corners: top-left as drawn, then mirrored into the other three. */
const CORNERS = ["", "translate(500 0) scale(-1 1)", "translate(0 700) scale(1 -1)", "translate(500 700) scale(-1 -1)"];

/** Metallic sheen made from one colour; repeats (reflected) a few times across the card. */
export function Foil({ id, c, x2 = 170, y2 = 230 }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={x2} y2={y2} spreadMethod="reflect">
      {foilStops(c).map(([o, col]) => (
        <stop key={o} offset={o} stopColor={col} />
      ))}
    </linearGradient>
  );
}

/** Rectangle whose corners are cut by inward quarter circles (classic stationery frame). */
const notched = (x, y, w, h, r) =>
  `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 0 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 0 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 0 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 0 ${x + r} ${y} Z`;

/** Four-point star with curved sides, centred on 0,0 with radius 1 (scale it). */
const SPARKLE = "M0 -1 C 0.1 -0.32 0.32 -0.1 1 0 C 0.32 0.1 0.1 0.32 0 1 C -0.1 0.32 -0.32 0.1 -1 0 C -0.32 -0.1 -0.1 -0.32 0 -1 Z";

/** Petal pointing up from 0,0 with length r. */
const petal = (r) => `M0 0 C ${r2(-r * 0.62)} ${r2(-r * 0.22)} ${r2(-r * 0.68)} ${r2(-r * 0.92)} 0 ${-r} C ${r2(r * 0.68)} ${r2(-r * 0.92)} ${r2(r * 0.62)} ${r2(-r * 0.22)} 0 0 Z`;

/** Leaf from 0,0 along +x with length l. */
const leaf = (l, w = 1) => `M0 0 C ${r2(l * 0.25)} ${r2(-l * 0.32 * w)} ${r2(l * 0.7)} ${r2(-l * 0.34 * w)} ${l} 0 C ${r2(l * 0.7)} ${r2(l * 0.3 * w)} ${r2(l * 0.25)} ${r2(l * 0.28 * w)} 0 0 Z`;

function Leaf({ x, y, l, rot, c, vein, w }) {
  const t = `translate(${x} ${y}) rotate(${rot})`;
  if (!vein) return <path transform={t} d={leaf(l, w)} fill={c} />;
  return (
    <g transform={t}>
      <path d={leaf(l, w)} fill={c} />
      {vein ? <path d={`M${r2(l * 0.06)} 0 Q ${r2(l * 0.5)} ${r2(-l * 0.04)} ${r2(l * 0.9)} 0`} fill="none" stroke={vein} strokeWidth="0.8" opacity="0.55" /> : null}
    </g>
  );
}

/**
 * Layered five-petal bloom with a dotted centre. `pt` is the "#id" of a shared petal path
 * (drawn with length 10), so each petal is a light <use> instead of a full path.
 */
function Bloom({ x, y, r, outer, inner, core, rot = 0, pt }) {
  const so = r2(r / 10);
  const si = r2((r * 0.64) / 10);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <use key={a} href={pt} fill={outer} transform={`rotate(${a}) scale(${so})`} />
      ))}
      {[36, 108, 180, 252, 324].map((a) => (
        <use key={a} href={pt} fill={inner} transform={`rotate(${a}) scale(${si})`} />
      ))}
      <circle r={r2(r * 0.2)} fill={core} />
      {/* ring of stamen dots: a dotted stroke (zero-length dashes with round caps) */}
      <circle r={r2(r * 0.3)} fill="none" stroke={core} strokeWidth={r2(r * 0.09)} strokeLinecap="round" strokeDasharray={`0 ${r2(r * 0.2356)}`} />
    </g>
  );
}

/** Closed bud on a short stem, pointing along +x. */
function Bud({ x, y, s, rot, c, stem }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M-14 0 L0 0" stroke={stem} strokeWidth="1.4" />
      <path d="M0 0 C 2 -6 8 -8 13 -4 C 15 -1 15 1 13 4 C 8 8 2 6 0 0 Z" fill={c} />
      <path d="M0 0 C 3 -3 6 -4 8 -3 M0 0 C 3 3 6 4 8 3" stroke={stem} strokeWidth="1.2" fill="none" />
    </g>
  );
}

/** Baroque filigree for the top-left corner of the royal frame. */
function Filigree({ c, dot, bg }) {
  return (
    <g fill="none" stroke={c} strokeLinecap="round" strokeLinejoin="round">
      <path d="M46 46 C 76 41 104 41 126 51 C 141 58 147 71 138 78 C 131 83 122 78 125 71 C 127 66 134 67 134 72" strokeWidth="1.7" />
      <path d="M46 46 C 41 76 41 104 51 126 C 58 141 71 147 78 138 C 83 131 78 122 71 125 C 66 127 67 134 72 134" strokeWidth="1.7" />
      <path d="M58 58 C 78 63 92 73 97 90 C 100 99 93 104 87 100 C 83 96 86 91 90 92" strokeWidth="1.1" />
      <path d="M58 58 C 63 78 73 92 90 97" strokeWidth="1.1" />
      <path d="M90 42 C 99 33 112 31 121 36 C 112 42 101 44 90 42 Z" fill={c} stroke="none" />
      <path d="M42 90 C 33 99 31 112 36 121 C 42 112 44 101 42 90 Z" fill={c} stroke="none" />
      <path d="M148 52 C 160 45 174 46 183 53 C 172 57 160 57 148 52 Z" fill={c} stroke="none" opacity="0.85" />
      <path d="M52 148 C 45 160 46 174 53 183 C 57 172 57 160 52 148 Z" fill={c} stroke="none" opacity="0.85" />
      <path d="M46 46 C 60 52 68 60 74 74 C 60 68 52 60 46 46 Z" fill={c} stroke="none" opacity="0.9" />
      <circle cx="46" cy="46" r="7.5" fill={c} stroke="none" />
      <circle cx="46" cy="46" r="3" fill={bg} stroke="none" />
      <circle cx="195" cy="54" r="2.2" fill={dot} stroke="none" />
      <circle cx="54" cy="195" r="2.2" fill={dot} stroke="none" />
      <circle cx="208" cy="54" r="1.3" fill={dot} stroke="none" />
      <circle cx="54" cy="208" r="1.3" fill={dot} stroke="none" />
    </g>
  );
}

/** Lotus crest hanging from the top frame line at the centre. */
function Crest({ c, a, bg }) {
  return (
    <g>
      <path d="M172 20 C 202 20 214 37 234 37 C 243 37 247 32 250 27 C 253 32 257 37 266 37 C 286 37 298 20 328 20" fill="none" stroke={c} strokeWidth="1.4" />
      <path d="M250 24 C 258 33 258 45 250 55 C 242 45 242 33 250 24 Z" fill={c} />
      <path d="M248 54 C 240 46 229 45 220 50 C 228 57 240 58 248 54 Z" fill={c} opacity="0.85" />
      <path d="M252 54 C 260 46 271 45 280 50 C 272 57 260 58 252 54 Z" fill={c} opacity="0.85" />
      <circle cx="250" cy="62" r="2.3" fill={a} />
      <circle cx="206" cy="27" r="1.7" fill={a} />
      <circle cx="294" cy="27" r="1.7" fill={a} />
      <circle cx="250" cy="13" r="5.5" fill={c} />
      <circle cx="250" cy="13" r="2.2" fill={bg} />
    </g>
  );
}

function Balloon({ x, y, c, s = 1, shine }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 40 q7 14 -2 26 q-9 12 2 24 q9 12 -1 26 q-7 10 2 22" stroke={c} strokeWidth="1.2" fill="none" opacity="0.7" />
      <path d="M0 -33 C 19 -33 28 -18 28 -4 C 28 14 13 29 0 33 C -13 29 -28 14 -28 -4 C -28 -18 -19 -33 0 -33 Z" fill={c} />
      <path d="M0 -33 C 19 -33 28 -18 28 -4 C 28 14 13 29 0 33 C -13 29 -28 14 -28 -4 C -28 -18 -19 -33 0 -33 Z" fill={shine} />
      <path d="M-4 32 L4 32 L2 38 L-2 38 Z" fill={c} />
    </g>
  );
}

export function Decorations({ style, p, seed = 7, photo }) {
  // Ids must be unique per card: the same template can appear twice on a page.
  const k = "d" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const rnd = seeded(seed * 9973 + String(style).length * 31);

  switch (style) {
    case "hydrangea":
      return <Hydrangea p={p} seed={seed} uid={k} />;
    case "palace":
      return <Palace p={p} seed={seed} uid={k} />;
    case "goldrose":
      return <GoldRose p={p} uid={k} />;
    case "portrait":
      return <Portrait p={p} seed={seed} photo={photo} uid={k} />;
    case "couple":
      return <CoupleScene p={p} seed={seed} uid={k} />;
    case "pressed":
      return <PressedFoil p={p} seed={seed} uid={k} />;

    case "royal": {
      const f = `url(#f-${k})`;
      return (
        <svg {...VB}>
          <defs>
            <pattern id={`dots-${k}`} width="22" height="22" patternUnits="userSpaceOnUse">
              <path d="M11 8.6 L13.4 11 L11 13.4 L8.6 11 Z" fill={p.primary} opacity="0.17" />
            </pattern>
            <Foil id={`f-${k}`} c={p.primary} />
          </defs>
          <rect width="500" height="700" fill={`url(#dots-${k})`} />
          <rect x="13" y="13" width="474" height="674" fill="none" stroke={f} strokeWidth="3.2" />
          <rect x="20.5" y="20.5" width="459" height="659" fill="none" stroke={f} strokeWidth="0.9" />
          <path d={notched(30, 30, 440, 640, 18)} fill="none" stroke={p.primary} strokeOpacity="0.45" strokeWidth="0.8" />
          {CORNERS.map((t, i) =>
            i === 0 ? (
              <g key={i} id={`fg-${k}`} transform="translate(13 13) scale(0.86) translate(-13 -13)">
                <Filigree c={f} dot={p.accent} bg={p.bg} />
              </g>
            ) : (
              <use key={i} href={`#fg-${k}`} transform={t} />
            ),
          )}
          <g id={`cr-${k}`}>
            <Crest c={f} a={p.accent} bg={p.bg} />
          </g>
          <use href={`#cr-${k}`} transform="translate(0 700) scale(1 -1)" />
          {[13, 487].map((x) => (
            <g key={x} transform={`translate(${x} 350)`}>
              <path d="M0 -14 L8 0 L0 14 L-8 0 Z" fill={f} />
              <circle r="2.6" fill={p.bg} />
              <circle cy="-24" r="1.8" fill={p.accent} />
              <circle cy="24" r="1.8" fill={p.accent} />
            </g>
          ))}
        </svg>
      );
    }

    case "floral": {
      const outerA = `url(#pa-${k})`;
      const outerB = `url(#pb-${k})`;
      const innerA = mix(p.accent, "#ffffff", 0.38);
      const innerB = mix(p.primary, "#ffffff", 0.42);
      const leafA = mix("#5f7d55", p.primary, 0.22);
      const leafB = mix("#93b08a", p.accent, 0.2);
      const Corner = () => (
        <g id={`fc-${k}`}>
          <Leaf x={44} y={44} l={124} rot={12} c={leafA} vein={p.bg} w={0.7} />
          <Leaf x={44} y={44} l={118} rot={79} c={leafA} vein={p.bg} w={0.7} />
          <Leaf x={60} y={36} l={78} rot={-13} c={leafB} vein={p.bg} w={0.7} />
          <Leaf x={36} y={60} l={78} rot={103} c={leafB} vein={p.bg} w={0.7} />
          <Leaf x={118} y={38} l={50} rot={36} c={leafB} w={0.75} />
          <Leaf x={38} y={118} l={50} rot={54} c={leafB} w={0.75} />
          <Leaf x={150} y={30} l={34} rot={-30} c={leafA} w={0.75} />
          <Leaf x={30} y={150} l={34} rot={120} c={leafA} w={0.75} />
          <Bud x={170} y={30} s={1} rot={-8} c={p.accent} stem={leafA} />
          <Bud x={30} y={170} s={0.95} rot={98} c={p.accent} stem={leafA} />
          <Bloom x={128} y={34} r={25} outer={outerB} inner={innerB} core={p.accent} rot={18} pt={`#pt-${k}`} />
          <Bloom x={33} y={128} r={23} outer={outerB} inner={innerB} core={p.accent} rot={8} pt={`#pt-${k}`} />
          <Bloom x={50} y={50} r={44} outer={outerA} inner={innerA} core={p.primary} rot={6} pt={`#pt-${k}`} />
          {[[156, 62, 2.6], [168, 50, 1.8], [62, 156, 2.6], [50, 168, 1.8], [98, 86, 2.2], [86, 98, 1.6], [190, 20, 1.6], [20, 190, 1.6]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? p.primary : p.accent} opacity="0.8" />
          ))}
        </g>
      );
      return (
        <svg {...VB}>
          <defs>
            <radialGradient id={`pa-${k}`} cx="0.5" cy="1" r="1">
              <stop offset="0" stopColor={mix(p.accent, p.primary, 0.35)} />
              <stop offset="1" stopColor={mix(p.accent, "#ffffff", 0.18)} />
            </radialGradient>
            <radialGradient id={`pb-${k}`} cx="0.5" cy="1" r="1">
              <stop offset="0" stopColor={mix(p.primary, "#000000", 0.12)} />
              <stop offset="1" stopColor={mix(p.primary, "#ffffff", 0.22)} />
            </radialGradient>
            <radialGradient id={`gl-${k}`}>
              <stop offset="0" stopColor={p.bg2} stopOpacity="0.95" />
              <stop offset="1" stopColor={p.bg2} stopOpacity="0" />
            </radialGradient>
            <path id={`pt-${k}`} d={petal(10)} />
          </defs>
          <circle cx="40" cy="40" r="170" fill={`url(#gl-${k})`} />
          <circle cx="470" cy="660" r="180" fill={`url(#gl-${k})`} />
          <rect x="26" y="26" width="448" height="648" rx="16" fill="none" stroke={p.primary} strokeOpacity="0.38" strokeWidth="1.2" />
          <rect x="33" y="33" width="434" height="634" rx="12" fill="none" stroke={p.primary} strokeOpacity="0.18" strokeWidth="0.8" />
          <Corner />
          <use href={`#fc-${k}`} transform="translate(500 700) rotate(180) scale(0.8)" />
        </svg>
      );
    }

    case "arch": {
      const f = `url(#f-${k})`;
      const arch = "M40 690 L40 250 C40 150 130 120 180 95 C220 75 240 50 250 20 C260 50 280 75 320 95 C370 120 460 150 460 250 L460 690";
      return (
        <svg {...VB}>
          <defs>
            <pattern id={`jaali-${k}`} width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" fill="none" stroke={p.primary} strokeWidth="0.8" opacity="0.35" />
              <circle cx="0" cy="0" r="1.6" fill={p.primary} opacity="0.3" />
              <circle cx="40" cy="0" r="1.6" fill={p.primary} opacity="0.3" />
              <circle cx="0" cy="40" r="1.6" fill={p.primary} opacity="0.3" />
              <circle cx="40" cy="40" r="1.6" fill={p.primary} opacity="0.3" />
            </pattern>
            <clipPath id={`archclip-${k}`}>
              <path d={`${arch} Z`} />
            </clipPath>
            <radialGradient id={`lg-${k}`}>
              <stop offset="0" stopColor={p.accent} stopOpacity="0.55" />
              <stop offset="1" stopColor={p.accent} stopOpacity="0" />
            </radialGradient>
            <Foil id={`f-${k}`} c={p.primary} />
          </defs>
          <rect width="500" height="700" fill={`url(#jaali-${k})`} />
          <g clipPath={`url(#archclip-${k})`}>
            <rect width="500" height="700" fill={p.bg} />
            <rect width="500" height="700" fill={p.bg2} opacity="0.35" />
          </g>
          <path d={arch} fill="none" stroke={f} strokeWidth="3.2" />
          <path d="M56 690 L56 256 C56 165 140 136 188 110 C224 92 242 72 250 46 C258 72 276 92 312 110 C360 136 444 165 444 256 L444 690" fill="none" stroke={f} strokeWidth="1" />
          <path
            d="M66 690 L66 260 C66 175 148 146 194 121 C228 103 244 86 250 64 C256 86 272 103 306 121 C352 146 434 175 434 260 L434 690"
            fill="none"
            stroke={p.primary}
            strokeOpacity="0.7"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="0.1 9"
          />
          {/* plinths */}
          {[40, 444].map((x) => (
            <g key={x}>
              <rect x={x - 6} y="660" width="28" height="30" fill={p.bg} stroke={f} strokeWidth="1.2" />
              <path d={`M${x - 6} 668 H${x + 22}`} stroke={f} strokeWidth="0.8" />
            </g>
          ))}
          {/* finial */}
          <g transform="translate(250 20)">
            <path d="M0 -14 L2 -6 L0 -2 L-2 -6 Z" fill={f} />
            <circle r="6" fill={f} />
            <circle r="2.2" fill={p.bg} />
          </g>
          {/* lanterns */}
          {[110, 390].map((x) => (
            <g key={x}>
              <circle cx={x} cy="112" r="34" fill={`url(#lg-${k})`} />
              <line x1={x} y1="0" x2={x} y2="88" stroke={f} strokeWidth="1" />
              <path d={`M${x - 7} 88 L${x + 7} 88 L${x + 12} 96 L${x - 12} 96 Z`} fill={f} />
              <path d={`M${x - 11} 96 L${x + 11} 96 L${x + 8} 126 L${x - 8} 126 Z`} fill={f} opacity="0.92" />
              <path d={`M${x - 5} 100 L${x + 5} 100 L${x + 3.5} 122 L${x - 3.5} 122 Z`} fill={p.accent} opacity="0.85" />
              <path d={`M${x - 8} 126 L${x} 140 L${x + 8} 126 Z`} fill={f} />
              <circle cx={x} cy="144" r="2" fill={p.accent} />
            </g>
          ))}
        </svg>
      );
    }

    case "minimal": {
      const c = p.accent;
      const frame = (i) => `M${250 - 26} ${i} H${i} V${700 - i} H${250 - 26} M${250 + 26} ${700 - i} H${500 - i} V${i} H${250 + 26}`;
      return (
        <svg {...VB}>
          <path d={frame(28)} fill="none" stroke={c} strokeWidth="1.1" />
          <path d={frame(36)} fill="none" stroke={c} strokeOpacity="0.45" strokeWidth="0.6" />
          {[28, 672].map((y) => (
            <g key={y} transform={`translate(250 ${y})`}>
              <path d="M0 -5 L5 0 L0 5 L-5 0 Z" fill={c} />
              <circle cx="-14" cy="0" r="1.4" fill={c} />
              <circle cx="14" cy="0" r="1.4" fill={c} />
            </g>
          ))}
          {CORNERS.map((t, i) => (
            <g key={i} transform={t || undefined}>
              <path d="M18 50 V18 H50" fill="none" stroke={c} strokeWidth="0.8" strokeOpacity="0.7" />
              <rect x="25" y="25" width="6" height="6" fill={p.bg} stroke={c} strokeWidth="0.9" transform="rotate(45 28 28)" />
            </g>
          ))}
        </svg>
      );
    }

    case "celestial": {
      const stars = Array.from({ length: 70 }).map(() => ({ x: r2(rnd() * 500), y: r2(rnd() * 700), r: r2(rnd() * 1.8 + 0.3), o: r2(rnd() * 0.7 + 0.3) }));
      const f = `url(#f-${k})`;
      const frame = (i) => `M${i} ${700 - i} V 260 A ${250 - i} ${250 - i} 0 0 1 ${500 - i} 260 V ${700 - i} Z`;
      return (
        <svg {...VB}>
          <defs>
            <radialGradient id={`glow-${k}`} cx="0.8" cy="0.12" r="0.5">
              <stop offset="0" stopColor={p.accent} stopOpacity="0.32" />
              <stop offset="1" stopColor={p.accent} stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`mg-${k}`}>
              <stop offset="0.45" stopColor={p.accent} stopOpacity="0.45" />
              <stop offset="1" stopColor={p.accent} stopOpacity="0" />
            </radialGradient>
            <mask id={`moon-${k}`}>
              <rect x="-60" y="-60" width="120" height="120" fill="#fff" />
              <circle cx="13" cy="-10" r="29" fill="#000" />
            </mask>
            <Foil id={`f-${k}`} c={p.primary} />
          </defs>
          <rect width="500" height="700" fill={`url(#glow-${k})`} />
          {stars.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={i % 5 === 0 ? p.accent : p.text} opacity={s.o} className={i % 4 === 0 ? "twinkle" : undefined} style={{ animationDelay: `${(i % 7) * 0.4}s` }} />
          ))}
          {/* constellations */}
          <g stroke={p.text} strokeOpacity="0.28" strokeWidth="0.7" fill={p.text}>
            <path d="M40 66 L68 46 L98 62 L84 96 L54 106" fill="none" />
            {[[40, 66], [68, 46], [98, 62], [84, 96], [54, 106]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="1.7" stroke="none" opacity="0.85" />
            ))}
            <path d="M386 650 L414 632 L444 642 L458 664" fill="none" />
            {[[386, 650], [414, 632], [444, 642], [458, 664]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="1.5" stroke="none" opacity="0.85" />
            ))}
          </g>
          <path d={frame(26)} fill="none" stroke={f} strokeWidth="1.5" />
          <path d={frame(34)} fill="none" stroke={p.primary} strokeOpacity="0.35" strokeWidth="0.8" />
          <path transform="translate(250 26) scale(9)" d={SPARKLE} fill={f} />
          <g transform="translate(404 92)">
            <circle r="70" fill={`url(#mg-${k})`} />
            <circle r="34" fill={p.accent} mask={`url(#moon-${k})`} />
          </g>
          {[[128, 40, 8], [440, 520, 9], [56, 610, 7], [455, 250, 6], [48, 420, 6]].map(([x, y, s], i) => (
            <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d={SPARKLE} fill={p.accent} className={i % 2 ? "twinkle" : undefined} />
          ))}
        </svg>
      );
    }

    case "playful": {
      const colors = [p.primary, p.accent, p.bg2, "#ffd166", "#8ecae6"];
      const confetti = Array.from({ length: 46 })
        .map(() => ({
          x: r2(rnd() * 500), y: r2(rnd() * 700), w: r2(rnd() * 10 + 4), h: r2(rnd() * 5 + 3), r: r2(rnd() * 360), c: colors[Math.floor(rnd() * colors.length)], circle: rnd() > 0.6,
        }))
        .filter((c) => !(c.x > 90 && c.x < 410 && c.y > 170 && c.y < 560));
      const shine = `url(#sh-${k})`;
      return (
        <svg {...VB}>
          <defs>
            <radialGradient id={`sh-${k}`} cx="0.34" cy="0.28" r="0.75">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.6" />
              <stop offset="0.35" stopColor="#ffffff" stopOpacity="0.12" />
              <stop offset="1" stopColor="#000000" stopOpacity="0.12" />
            </radialGradient>
          </defs>
          {confetti.map((c, i) =>
            c.circle ? (
              <circle key={i} cx={c.x} cy={c.y} r={r2(c.w / 2.5)} fill={c.c} />
            ) : i % 3 === 0 ? (
              <path key={i} d={`M${c.x} ${c.y} q 4 -6 8 0 t 8 0 t 8 0`} fill="none" stroke={c.c} strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${c.r} ${c.x} ${c.y})`} />
            ) : (
              <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} rx="1.5" fill={c.c} transform={`rotate(${c.r} ${c.x} ${c.y})`} />
            ),
          )}
          <g className="float-slow"><Balloon x={60} y={92} c={p.primary} shine={shine} /></g>
          <g className="float-slow" style={{ animationDelay: "1s" }}><Balloon x={112} y={70} c={p.accent} s={0.8} shine={shine} /></g>
          <g className="float-slow" style={{ animationDelay: "0.5s" }}><Balloon x={440} y={96} c={p.accent} shine={shine} /></g>
          <g className="float-slow" style={{ animationDelay: "1.5s" }}><Balloon x={390} y={70} c="#ffd166" s={0.75} shine={shine} /></g>
          <path d="M0 0 L500 0 L500 14 Q470 34 440 14 Q410 34 380 14 Q350 34 320 14 Q290 34 260 14 Q230 34 200 14 Q170 34 140 14 Q110 34 80 14 Q50 34 20 14 Q10 24 0 14Z" fill={p.primary} opacity="0.92" />
          {Array.from({ length: 16 }).map((_, i) => (
            <circle key={i} cx={20 + i * 30} cy="28" r="2.4" fill={i % 2 ? p.accent : "#ffd166"} />
          ))}
          <rect x="22" y="44" width="456" height="634" rx="22" fill="none" stroke={p.primary} strokeOpacity="0.3" strokeWidth="1.4" strokeDasharray="1 7" strokeLinecap="round" />
        </svg>
      );
    }

    case "modern":
      return (
        <svg {...VB}>
          <path d="M0 0 L500 0 L500 92 L0 170 Z" fill={p.bg2} />
          <path d="M0 170 L500 92 L500 99 L0 177 Z" fill={p.primary} />
          <path d="M0 190 L500 112" stroke={p.accent} strokeWidth="1" opacity="0.6" />
          <path d="M0 700 L500 700 L500 612 L0 668 Z" fill={p.bg2} />
          <path d="M0 668 L500 612 L500 616 L0 672 Z" fill={p.primary} opacity="0.9" />
          <circle cx="430" cy="58" r="80" fill="none" stroke={p.primary} strokeWidth="1.5" opacity="0.55" />
          <circle cx="430" cy="58" r="54" fill="none" stroke={p.accent} strokeWidth="1" opacity="0.55" />
          <circle cx="430" cy="58" r="6" fill={p.primary} />
          <rect x="34" y="36" width="64" height="4" fill={p.primary} />
          <rect x="34" y="46" width="32" height="4" fill={p.accent} />
          {Array.from({ length: 12 }).map((_, i) => (
            <circle key={i} cx={40 + (i % 4) * 12} cy={74 + Math.floor(i / 4) * 12} r="1.8" fill={p.primary} opacity="0.6" />
          ))}
          {Array.from({ length: 5 }).map((_, i) => (
            <circle key={"b" + i} cx={420 + i * 12} cy={650 - i * 1.4} r="3" fill={p.primary} />
          ))}
          <rect x="22" y="22" width="456" height="656" fill="none" stroke={p.primary} strokeOpacity="0.18" strokeWidth="1" />
        </svg>
      );

    case "botanical": {
      const Branch = ({ color, flip, y }) => (
        <g transform={flip ? "translate(500 0) scale(-1 1)" : undefined}>
          <path d={`M-10 ${y} C 80 ${y - 40}, 160 ${y - 20}, 230 ${y - 70}`} stroke={color} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          {Array.from({ length: 9 }).map((_, i) => {
            const t = i / 9;
            const x = r2(-10 + t * 240);
            const yy = r2(y - 10 - t * 55 + Math.sin(t * 6) * 6);
            return (
              <g key={i}>
                <Leaf x={x} y={yy} l={r2(44 * (0.95 - t * 0.35))} rot={-40 - i * 4} c={color} />
                <Leaf x={x + 6} y={yy + 2} l={r2(40 * (0.85 - t * 0.35))} rot={60 + i * 3} c={mix(color, p.bg, 0.18)} />
              </g>
            );
          })}
          {[[150, y - 44], [158, y - 52], [143, y - 54]].map(([bx, by], i) => (
            <circle key={i} cx={bx} cy={r2(by)} r="3.2" fill={p.accent} stroke={p.bg} strokeWidth="0.8" />
          ))}
        </g>
      );
      return (
        <svg {...VB}>
          <Branch color={p.primary} y={90} />
          <Branch color={p.accent} y={70} flip />
          <g transform="translate(0 700) scale(1 -1)">
            <Branch color={p.accent} y={90} />
            <Branch color={p.primary} y={70} flip />
          </g>
          <rect x="32" y="32" width="436" height="636" rx="6" fill="none" stroke={p.primary} strokeOpacity="0.32" />
          <rect x="39" y="39" width="422" height="622" rx="4" fill="none" stroke={p.primary} strokeOpacity="0.16" strokeWidth="0.7" />
        </svg>
      );
    }

    case "deco": {
      const rays = Array.from({ length: 19 });
      const f = `url(#f-${k})`;
      return (
        <svg {...VB}>
          <defs>
            <Foil id={`f-${k}`} c={p.primary} />
          </defs>
          {/* sunburst fans */}
          {[0, 1].map((flip) => (
            <g key={flip} transform={flip ? "translate(0 700) scale(1 -1)" : undefined}>
              <g stroke={f} opacity="0.6">
                {rays.map((_, i) => {
                  const a = Math.PI * (0.08 + (0.84 * i) / (rays.length - 1));
                  return <line key={i} x1="250" y1="22" x2={r2(250 - Math.cos(a) * 190)} y2={r2(22 + Math.sin(a) * 120)} strokeWidth={i % 2 ? 0.6 : 1} />;
                })}
              </g>
              <path d="M150 22 A100 70 0 0 0 350 22" fill="none" stroke={f} strokeWidth="1.4" />
              <path d="M172 22 A78 55 0 0 0 328 22" fill="none" stroke={f} strokeWidth="0.6" />
              <path d="M190 22 A60 42 0 0 0 310 22" fill={p.bg2} stroke={f} strokeWidth="1.4" />
              <path d="M225 22 A25 18 0 0 0 275 22" fill={f} />
            </g>
          ))}
          {/* stepped frame */}
          <path d="M18 60 L18 18 L60 18 M440 18 L482 18 L482 60 M482 640 L482 682 L440 682 M60 682 L18 682 L18 640" fill="none" stroke={f} strokeWidth="3" />
          <path d="M30 80 L30 50 L50 50 L50 30 L80 30 M420 30 L450 30 L450 50 L470 50 L470 80 M470 620 L470 650 L450 650 L450 670 L420 670 M80 670 L50 670 L50 650 L30 650 L30 620" fill="none" stroke={f} strokeWidth="1.4" />
          {[30, 470].map((x) => (
            <g key={x}>
              <line x1={x} y1="100" x2={x} y2="600" stroke={f} strokeWidth="1.4" />
              <line x1={x + (x < 250 ? 8 : -8)} y1="130" x2={x + (x < 250 ? 8 : -8)} y2="570" stroke={f} strokeWidth="0.7" />
              <path d={`M${x} 330 l${x < 250 ? 12 : -12} 10 l${x < 250 ? -12 : 12} 10 l${x < 250 ? 12 : -12} 10 l${x < 250 ? -12 : 12} 10`} fill="none" stroke={f} strokeWidth="1.2" />
              <path transform={`translate(${x} 315)`} d="M0 -6 L6 0 L0 6 L-6 0 Z" fill={f} />
              <path transform={`translate(${x} 385)`} d="M0 -6 L6 0 L0 6 L-6 0 Z" fill={f} />
            </g>
          ))}
          {[[60, 60], [440, 60], [60, 640], [440, 640]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <path d="M0 -11 L11 0 L0 11 L-11 0 Z" fill="none" stroke={f} strokeWidth="1" />
              <path d="M0 -6.5 L6.5 0 L0 6.5 L-6.5 0 Z" fill={f} />
            </g>
          ))}
        </svg>
      );
    }

    case "mandala": {
      const f = `url(#f-${k})`;
      const Mandala = ({ cx, cy, r }) => (
        <g transform={`translate(${cx} ${cy})`} opacity="0.88">
          {[1, 2, 3, 4, 5].map((ring) => {
            const rk = (r * ring) / 5;
            const n = 6 + ring * 4;
            return (
              <g key={ring}>
                <circle r={r2(rk)} fill="none" stroke={ring % 2 ? f : p.accent} strokeWidth="0.9" />
                {Array.from({ length: n }).map((_, i) => (
                  <ellipse
                    key={i}
                    cx="0"
                    cy={r2(-(rk - r / 10))}
                    rx={r2(r / (12 + ring))}
                    ry={r2(r / 11)}
                    fill={ring % 2 ? p.accent : "none"}
                    fillOpacity={ring % 2 ? 0.35 : 0}
                    stroke={ring % 2 ? f : p.accent}
                    strokeWidth="0.8"
                    transform={`rotate(${r2((360 / n) * i + (ring % 2 ? 0 : 180 / n))})`}
                  />
                ))}
              </g>
            );
          })}
          <circle r={r2(r / 9)} fill={f} />
          <circle r={r2(r / 18)} fill={p.accent} />
        </g>
      );
      return (
        <svg {...VB}>
          <defs>
            <Foil id={`f-${k}`} c={p.primary} />
          </defs>
          <g opacity="0.8">
            <Mandala cx={250} cy={-20} r={150} />
            <Mandala cx={250} cy={720} r={150} />
          </g>
          <Mandala cx={-20} cy={350} r={70} />
          <Mandala cx={520} cy={350} r={70} />
          {Array.from({ length: 40 }).map((_, i) => (
            <g key={i}>
              <circle cx={16} cy={20 + i * 17} r={i % 3 === 0 ? 2 : 1.3} fill={p.primary} opacity="0.6" />
              <circle cx={484} cy={20 + i * 17} r={i % 3 === 0 ? 2 : 1.3} fill={p.primary} opacity="0.6" />
            </g>
          ))}
          <path d="M28 160 V540 M472 160 V540" stroke={f} strokeWidth="0.8" opacity="0.55" />
        </svg>
      );
    }

    case "watercolor": {
      const blobs = [
        { x: 40, y: 60, r: 120, c: p.accent, o: 0.45 },
        { x: 130, y: 10, r: 80, c: p.primary, o: 0.25 },
        { x: 0, y: 170, r: 70, c: p.bg2, o: 0.8 },
        { x: 470, y: 650, r: 130, c: p.accent, o: 0.45 },
        { x: 360, y: 700, r: 90, c: p.primary, o: 0.25 },
        { x: 500, y: 520, r: 70, c: p.bg2, o: 0.8 },
        { x: 470, y: 60, r: 50, c: p.primary, o: 0.15 },
        { x: 30, y: 650, r: 55, c: p.primary, o: 0.15 },
      ];
      const dots = Array.from({ length: 30 }).map(() => ({ x: r2(rnd() * 500), y: r2(rnd() < 0.5 ? rnd() * 200 : 500 + rnd() * 200), r: r2(rnd() * 3 + 0.8) }));
      return (
        <svg {...VB}>
          <defs>
            <filter id={`wc-${k}`} x="-50%" y="-50%" width="200%" height="200%">
              <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed={seed} />
              <feDisplacementMap in="SourceGraphic" scale="55" />
              <feGaussianBlur stdDeviation="9" />
            </filter>
          </defs>
          <g filter={`url(#wc-${k})`}>
            {blobs.map((b, i) => (
              <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={b.c} opacity={b.o} />
            ))}
          </g>
          {dots.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={i % 2 ? p.primary : p.accent} opacity="0.35" />
          ))}
          <Leaf x={74} y={112} l={50} rot={-118} c={p.primary} vein={p.bg} w={0.75} />
          <Leaf x={74} y={112} l={40} rot={-160} c={mix(p.primary, p.accent, 0.4)} w={0.75} />
          <Leaf x={426} y={588} l={50} rot={62} c={p.primary} vein={p.bg} w={0.75} />
          <Leaf x={426} y={588} l={40} rot={20} c={mix(p.primary, p.accent, 0.4)} w={0.75} />
          <rect x="36" y="36" width="428" height="628" fill="none" stroke={p.primary} strokeWidth="1" opacity="0.5" />
          <rect x="44" y="44" width="412" height="612" fill="none" stroke={p.primary} strokeWidth="0.5" opacity="0.35" />
          {[[36, 36], [464, 36], [36, 664], [464, 664]].map(([x, y], i) => (
            <path key={i} transform={`translate(${x} ${y})`} d="M0 -5 L5 0 L0 5 L-5 0 Z" fill={p.primary} opacity="0.7" />
          ))}
        </svg>
      );
    }

    case "garland": {
      // Marigold swags across the top with a mango-leaf toran, fairy lights below, diyas at the bottom.
      const swag = (x0, x1, sag, y = 6) => {
        const pts = [];
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          pts.push([r2(x0 + (x1 - x0) * t), r2(y + Math.sin(Math.PI * t) * sag)]);
        }
        return pts;
      };
      const flowerColors = [p.primary, p.accent, "#ff9f1c"];
      const swags = [swag(-10, 170, 60), swag(165, 335, 70), swag(330, 510, 60)];
      const lights = swag(-10, 510, 110, 30);
      const leafC = "#4d7a35";
      const Marigold = ({ x, y, c, c2, r = 10 }) => (
        <>
          <circle cx={x} cy={y} r={r} fill={c} stroke={mix(c, "#000000", 0.22)} strokeWidth="2.2" strokeDasharray="1.4 2.1" />
          <circle cx={x} cy={y} r={r2(r * 0.55)} fill={c2} stroke={mix(c2, "#000000", 0.18)} strokeWidth="1.2" strokeDasharray="1 1.6" />
        </>
      );
      return (
        <svg {...VB}>
          <defs>
            <radialGradient id={`lg-${k}`}>
              <stop offset="0" stopColor="#ffd56b" stopOpacity="0.75" />
              <stop offset="1" stopColor="#ffd56b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d={`M${lights.map(([x, y]) => `${x} ${y}`).join(" L")}`} fill="none" stroke={p.text} strokeOpacity="0.35" strokeWidth="0.8" />
          {lights.map(([x, y], i) => (
            <g key={"l" + i} className={i % 3 === 0 ? "twinkle" : undefined} style={{ animationDelay: `${(i % 5) * 0.3}s` }}>
              <circle cx={x} cy={y + 6} r="10" fill={`url(#lg-${k})`} />
              <circle cx={x} cy={y + 6} r="2.6" fill="#fff3c4" />
            </g>
          ))}
          {swags.map((s, kk) =>
            s.slice(1, -1).filter((_, i) => i % 3 === 1).map(([x, y], i) => (
              <g key={`lf${kk}-${i}`}>
                <Leaf x={x} y={y + 6} l={22} rot={70} c={leafC} vein="#ffffff" />
                <Leaf x={x} y={y + 6} l={22} rot={110} c={mix(leafC, "#000000", 0.15)} />
              </g>
            )),
          )}
          {swags.map((s, kk) => (
            <g key={kk}>
              {s.map(([x, y], i) => (
                <Marigold key={i} x={x} y={y} c={flowerColors[(i + kk) % 3]} c2={flowerColors[(i + kk + 1) % 3]} />
              ))}
            </g>
          ))}
          {[165, 335].map((x) => (
            <g key={x}>
              <line x1={x} y1="6" x2={x} y2="80" stroke={p.primary} strokeWidth="1" />
              {[22, 38, 54, 70].map((y, i) => (
                <Marigold key={y} x={x} y={y} r={6.4 - i * 0.4} c={flowerColors[i % 3]} c2={flowerColors[(i + 1) % 3]} />
              ))}
              <path d={`M${x - 4} 80 L${x + 4} 80 L${x} 94 Z`} fill={p.primary} />
            </g>
          ))}
          {[110, 250, 390].map((x, i) => (
            <g key={x} transform={`translate(${x} 668)`}>
              <ellipse cx="0" cy="-30" rx="16" ry="22" fill={`url(#lg-${k})`} />
              <path d="M0 -40 C6 -30 5 -22 0 -18 C-5 -22 -6 -30 0 -40Z" fill="#ffb703" className={i === 1 ? "twinkle" : undefined} />
              <path d="M0 -33 C2.5 -28 2 -23 0 -21 C-2 -23 -2.5 -28 0 -33Z" fill="#fff3c4" />
              <path d="M-24 -16 Q0 10 24 -16 Z" fill={p.primary} />
              <path d="M-24 -16 L24 -16" stroke={p.accent} strokeWidth="2" />
              <path d="M-14 -8 L14 -8" stroke={p.accent} strokeWidth="1" strokeDasharray="1 3" opacity="0.8" />
            </g>
          ))}
          <rect x="22" y="22" width="456" height="656" fill="none" stroke={p.primary} strokeOpacity="0.4" strokeWidth="1" />
        </svg>
      );
    }

    case "jaali": {
      // Islamic geometric lattice bands (8-point stars) top & bottom, framed by a pointed arch.
      const f = `url(#f-${k})`;
      const Star = ({ x, y, s, fill }) => (
        <g transform={`translate(${x} ${y})`}>
          <rect x={-s} y={-s} width={s * 2} height={s * 2} fill={fill ? p.primary : "none"} fillOpacity={fill ? 0.18 : 0} stroke={p.primary} strokeWidth="1" />
          <rect x={-s} y={-s} width={s * 2} height={s * 2} transform="rotate(45)" fill="none" stroke={p.primary} strokeWidth="1" />
          <circle r={s * 0.35} fill={p.accent} opacity="0.8" />
        </g>
      );
      const band = (y0) =>
        Array.from({ length: 3 }).flatMap((_, row) =>
          Array.from({ length: 9 }).map((_, i) => {
            const x = 30 + i * 55 + (row % 2 ? 27.5 : 0);
            return x < 490 ? <Star key={`${y0}-${row}-${i}`} x={x} y={y0 + row * 34} s={12} fill={(i + row) % 2 === 0} /> : null;
          }),
        );
      return (
        <svg {...VB}>
          <defs>
            <clipPath id={`jt-${k}`}><path d="M0 0 H500 V150 H340 Q250 70 160 150 H0 Z" /></clipPath>
            <clipPath id={`jb-${k}`}><path d="M0 700 H500 V590 H0 Z" /></clipPath>
            <Foil id={`f-${k}`} c={p.primary} />
          </defs>
          <g clipPath={`url(#jt-${k})`}>{band(28)}</g>
          <g clipPath={`url(#jb-${k})`}>{band(612)}</g>
          <path d="M14 150 H160 Q250 70 340 150 H486" fill="none" stroke={f} strokeWidth="2.4" />
          <path d="M14 160 H164 Q250 86 336 160 H486" fill="none" stroke={f} strokeWidth="0.8" />
          <path d="M250 96 L254 104 L250 112 L246 104 Z" fill={f} />
          <path d="M14 590 H486" stroke={f} strokeWidth="2" />
          <path d="M14 580 H486" stroke={f} strokeWidth="0.8" />
          <rect x="14" y="14" width="472" height="672" fill="none" stroke={f} strokeWidth="2.8" />
          <rect x="7" y="7" width="486" height="686" fill="none" stroke={p.primary} strokeOpacity="0.4" strokeWidth="0.7" />
          {[40, 460].map((x) => (
            <g key={x}>
              <line x1={x} y1="175" x2={x} y2="565" stroke={f} strokeWidth="0.8" />
              {Array.from({ length: 8 }).map((_, i) => (
                <path key={i} transform={`translate(${x} ${200 + i * 50})`} d="M0 -7 L7 0 L0 7 L-7 0 Z" fill={f} opacity="0.85" />
              ))}
            </g>
          ))}
        </svg>
      );
    }

    case "bunting": {
      // Party bunting along two swags, confetti around the edges and a wavy ribbon at the bottom.
      const colors = [p.primary, p.accent, p.bg2, "#ffd166", "#8ecae6", "#f28482"];
      const flags = (y0, sag, x0, x1, n, off) =>
        Array.from({ length: n }).map((_, i) => {
          const t = (i + 0.5) / n;
          const x = x0 + (x1 - x0) * t;
          const y = y0 + Math.sin(Math.PI * t) * sag;
          const ang = Math.cos(Math.PI * t) * -12;
          const c = colors[(i + off) % colors.length];
          return (
            <g key={`${y0}-${i}`} transform={`translate(${r2(x)} ${r2(y)}) rotate(${r2(ang)})`}>
              <path d="M-14 0 H14 L0 28 Z" fill={c} />
              <path d="M0 0 H14 L0 28 Z" fill={mix(c, "#000000", 0.1)} />
            </g>
          );
        });
      const bits = Array.from({ length: 60 })
        .map(() => ({ x: rnd() * 500, y: rnd() * 700, r: rnd() * 360, s: rnd() * 5 + 2.5, c: colors[Math.floor(rnd() * colors.length)], k: Math.floor(rnd() * 3) }))
        .filter((b) => !(b.x > 70 && b.x < 430 && b.y > 150 && b.y < 600));
      return (
        <svg {...VB}>
          {bits.map((b, i) =>
            b.k === 0 ? (
              <circle key={i} cx={r2(b.x)} cy={r2(b.y)} r={r2(b.s / 1.6)} fill={b.c} opacity="0.85" />
            ) : b.k === 1 ? (
              <rect key={i} x={r2(b.x)} y={r2(b.y)} width={r2(b.s * 2)} height={r2(b.s)} rx="1" fill={b.c} transform={`rotate(${r2(b.r)} ${r2(b.x)} ${r2(b.y)})`} opacity="0.85" />
            ) : (
              <path key={i} transform={`translate(${r2(b.x)} ${r2(b.y)}) rotate(${r2(b.r)}) scale(${r2(b.s / 5)})`} d="M0 -6 L1.8 -1.8 L6 0 L1.8 1.8 L0 6 L-1.8 1.8 L-6 0 L-1.8 -1.8 Z" fill={b.c} />
            ),
          )}
          <path d="M-5 30 Q125 95 255 30" fill="none" stroke={p.text} strokeOpacity="0.5" strokeWidth="1.2" />
          <path d="M245 30 Q375 95 505 30" fill="none" stroke={p.text} strokeOpacity="0.5" strokeWidth="1.2" />
          {flags(30, 32, -5, 255, 7, 0)}
          {flags(30, 32, 245, 505, 7, 3)}
          <circle cx="250" cy="30" r="5" fill={p.primary} />
          <circle cx="250" cy="30" r="2" fill={p.bg} />
          <path d="M0 655 Q62 630 125 655 T250 655 T375 655 T500 655 V700 H0 Z" fill={p.primary} opacity="0.92" />
          <path d="M0 668 Q62 643 125 668 T250 668 T375 668 T500 668" fill="none" stroke={p.accent} strokeWidth="2" />
          <path d="M0 682 Q62 657 125 682 T250 682 T375 682 T500 682" fill="none" stroke={p.bg} strokeOpacity="0.5" strokeWidth="1" strokeDasharray="2 4" />
        </svg>
      );
    }

    case "winter": {
      // Snowflakes drifting around a frame, pine branches with berries top & bottom.
      const Flake = ({ x, y, s, o }) => (
        <g transform={`translate(${x} ${y}) scale(${s})`} stroke={p.accent} strokeWidth={r2(1.2 / s)} strokeLinecap="round" opacity={o}>
          {[0, 60, 120].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <line x1="0" y1="-10" x2="0" y2="10" />
              <path d="M0 -6 l-3 -3 M0 -6 l3 -3 M0 6 l-3 3 M0 6 l3 3" fill="none" />
            </g>
          ))}
        </g>
      );
      const flakes = Array.from({ length: 34 })
        .map(() => ({ x: r2(rnd() * 500), y: r2(rnd() * 700), s: r2(rnd() * 0.7 + 0.4), o: r2(rnd() * 0.5 + 0.4) }))
        .filter((fl) => !(fl.x > 80 && fl.x < 420 && fl.y > 150 && fl.y < 560));
      const needle = mix(p.primary, p.bg, 0.1);
      const Pine = ({ flip }) => (
        <g transform={flip ? "translate(500 0) scale(-1 1)" : undefined}>
          <path d="M-10 40 C 70 70 150 60 230 30" stroke={p.primary} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          {Array.from({ length: 22 }).map((_, i) => {
            const t = i / 21;
            const x = r2(-10 + t * 240);
            const y = r2(40 + Math.sin(t * Math.PI) * 26 - t * 10);
            return (
              <path
                key={i}
                d={`M${x} ${y} l${i % 2 ? 9 : -6} ${i % 2 ? 22 : 20} M${x} ${y} l${i % 2 ? -4 : 10} ${i % 2 ? 24 : 18} M${x} ${y} l${i % 2 ? 3 : 2} ${i % 2 ? 18 : 16}`}
                stroke={i % 3 ? p.primary : needle}
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.9"
              />
            );
          })}
          {[[60, 70], [72, 76], [150, 72], [162, 66]].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="5" fill="#c1121f" stroke={p.bg} strokeWidth="1" />
              <circle cx={x - 1.6} cy={y - 1.6} r="1.3" fill="#ffffff" opacity="0.6" />
            </g>
          ))}
        </g>
      );
      return (
        <svg {...VB}>
          {flakes.map((fl, i) => <Flake key={i} {...fl} />)}
          <Pine />
          <Pine flip />
          <g transform="translate(0 700) scale(1 -1)">
            <Pine />
            <Pine flip />
          </g>
          <rect x="24" y="24" width="452" height="652" rx="10" fill="none" stroke={p.primary} strokeWidth="1.4" strokeDasharray="2 6" strokeLinecap="round" />
          <rect x="32" y="32" width="436" height="636" rx="7" fill="none" stroke={p.primary} strokeOpacity="0.3" strokeWidth="0.7" />
          <path transform="translate(250 120) scale(13)" d={SPARKLE} fill={p.accent} />
          <circle cx="250" cy="120" r="2" fill={p.bg} />
        </svg>
      );
    }

    case "fireworks": {
      // Firework bursts in the corners with twinkling sparkles.
      const burst = (cx, cy, rad, c, n) => (
        <g transform={`translate(${cx} ${cy})`}>
          <circle r={r2(rad * 0.95)} fill={`url(#fg-${k})`} />
          {Array.from({ length: n }).map((_, i) => {
            const a = (Math.PI * 2 * i) / n;
            const cos = Math.cos(a);
            const sin = Math.sin(a);
            const x1 = r2(cos * rad * 0.22), y1 = r2(sin * rad * 0.22);
            const x2 = r2(cos * rad), y2 = r2(sin * rad);
            const w = 1.4;
            return (
              <g key={i}>
                <path d={`M${x1} ${y1} L${r2(x2 - sin * w)} ${r2(y2 + cos * w)} L${r2(x2 + sin * w)} ${r2(y2 - cos * w)} Z`} fill={c} />
                <circle cx={r2(x2 * 1.12)} cy={r2(y2 * 1.12)} r="2.4" fill={c} />
              </g>
            );
          })}
          <circle r={r2(rad * 0.1)} fill={c} />
          <circle r={r2(rad * 0.05)} fill="#ffffff" opacity="0.85" />
        </g>
      );
      const colors = [p.primary, p.accent, "#ff6b9d", "#8ecae6", "#ffd166"];
      const sparkles = Array.from({ length: 40 })
        .map(() => ({ x: r2(rnd() * 500), y: r2(rnd() * 700), s: r2(rnd() * 0.8 + 0.3), c: colors[Math.floor(rnd() * colors.length)] }))
        .filter((b) => !(b.x > 80 && b.x < 420 && b.y > 160 && b.y < 600));
      return (
        <svg {...VB}>
          <defs>
            <radialGradient id={`fg-${k}`}>
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.22" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>
          {sparkles.map((b, i) => (
            <path key={i} transform={`translate(${b.x} ${b.y}) scale(${r2(b.s * 8)})`} d={SPARKLE} fill={b.c} opacity="0.85" />
          ))}
          {burst(95, 95, 70, colors[0], 16)}
          {burst(400, 70, 52, colors[1], 14)}
          {burst(270, 40, 30, colors[2], 12)}
          {burst(448, 642, 50, colors[3], 16)}
          {burst(56, 654, 34, colors[4], 12)}
          <path d="M95 165 C 92 230 100 300 96 360" stroke={colors[0]} strokeWidth="1" strokeDasharray="2 5" fill="none" opacity="0.6" />
          <path d="M400 122 C 404 200 398 260 402 330" stroke={colors[1]} strokeWidth="1" strokeDasharray="2 5" fill="none" opacity="0.6" />
        </svg>
      );
    }
  }
  return null;
}
