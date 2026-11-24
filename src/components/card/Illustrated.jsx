import { seeded } from "@/lib/utils";
import { foilStops } from "./tone";

/*
 * Illustrated card styles (catalogue v8). All draw in the same 500 x 700 viewBox as
 * Decorations. Original artwork: watercolour hydrangeas, a palace with drapes and a
 * chandelier, gold line-art roses, a photo "save the date", a couple illustration and
 * pressed flowers on foil.
 */

const r2 = (n) => Math.round(n * 100) / 100;
const SVG = (props) => (
  <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
    {props.children}
  </svg>
);

/** Metallic sheen made from one colour (same as Decorations' Foil; kept local to avoid an import cycle). */
function FoilDef({ id, c }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="170" y2="230" spreadMethod="reflect">
      {foilStops(c).map(([o, col]) => (
        <stop key={o} offset={o} stopColor={col} />
      ))}
    </linearGradient>
  );
}

// ---------- shared pieces ----------

/** Gold line-art rose (outline only). */
export function LineRose({ x, y, r, color, rot = 0, w = 1.4 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${-r * 0.15} ${-r * 0.05} C ${-r * 0.2} ${-r * 0.35} ${r * 0.25} ${-r * 0.35} ${r * 0.2} ${-r * 0.05} C ${r * 0.15} ${r * 0.15} ${-r * 0.1} ${r * 0.18} ${-r * 0.12} ${-r * 0.02}`} />
      <path d={`M${-r * 0.4} ${-r * 0.1} C ${-r * 0.45} ${-r * 0.6} ${r * 0.4} ${-r * 0.65} ${r * 0.45} ${-r * 0.15}`} />
      <path d={`M${r * 0.45} ${-r * 0.15} C ${r * 0.5} ${r * 0.3} ${-r * 0.1} ${r * 0.45} ${-r * 0.4} ${r * 0.2}`} />
      <path d={`M${-r * 0.4} ${r * 0.2} C ${-r * 0.75} ${-r * 0.05} ${-r * 0.65} ${-r * 0.75} ${-r * 0.05} ${-r * 0.8}`} />
      <path d={`M${-r * 0.05} ${-r * 0.8} C ${r * 0.6} ${-r * 0.85} ${r * 0.95} ${-r * 0.2} ${r * 0.7} ${r * 0.25}`} />
      <path d={`M${r * 0.7} ${r * 0.25} C ${r * 0.45} ${r * 0.8} ${-r * 0.45} ${r * 0.85} ${-r * 0.75} ${r * 0.35}`} />
      <path d={`M${-r * 0.75} ${r * 0.35} C ${-r * 0.95} ${0} ${-r * 0.85} ${-r * 0.4} ${-r * 0.6} ${-r * 0.55}`} />
      {/* leaves */}
      <path d={`M${r * 0.6} ${r * 0.6} C ${r * 1.0} ${r * 0.55} ${r * 1.35} ${r * 0.8} ${r * 1.5} ${r * 1.1} C ${r * 1.1} ${r * 1.15} ${r * 0.75} ${r * 1.0} ${r * 0.6} ${r * 0.6} M${r * 0.7} ${r * 0.68} L ${r * 1.4} ${r * 1.05}`} />
      <path d={`M${-r * 0.6} ${r * 0.62} C ${-r * 0.9} ${r * 0.85} ${-r * 1.0} ${r * 1.2} ${-r * 0.9} ${r * 1.5} C ${-r * 0.6} ${r * 1.3} ${-r * 0.5} ${r * 1.0} ${-r * 0.6} ${r * 0.62} M${-r * 0.65} ${r * 0.75} L ${-r * 0.88} ${r * 1.4}`} />
    </g>
  );
}

/** Stylised bride & groom (no faces), standing together. Drawn around (0,0) = their feet centre, ~230 tall. */
export function Couple({ x, y, s = 1, p }) {
  const skin = "#e9c3a0";
  const groom = p.primary;
  const bride = p.accent;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* groom */}
      <path d="M8 0 L12 -95 L44 -95 L46 0 Z" fill={groom} opacity="0.85" />
      <path d="M2 -95 C 0 -150 4 -175 26 -182 C 48 -175 54 -150 52 -95 Z" fill={groom} />
      <path d="M26 -182 L26 -98" stroke={p.bg} strokeOpacity="0.5" strokeWidth="1.2" />
      {[-165, -150, -135, -120].map((yy) => <circle key={yy} cx="26" cy={yy} r="1.6" fill={p.bg} opacity="0.7" />)}
      <path d="M12 -182 C 16 -190 36 -190 40 -182 L 38 -176 L 14 -176 Z" fill={groom} />
      <ellipse cx="26" cy="-200" rx="13" ry="15" fill={skin} />
      <path d="M13 -204 C 12 -222 40 -222 39 -204 C 34 -212 18 -212 13 -204 Z" fill="#2b1d16" />
      <path d="M17 -193 C 20 -186 32 -186 35 -193 C 32 -189 20 -189 17 -193 Z" fill="#2b1d16" opacity="0.8" />
      {/* bride */}
      <path d="M-20 -110 C -28 -60 -70 -20 -78 0 L 18 0 C 10 -20 -6 -60 -12 -110 Z" fill={bride} />
      <path d="M-58 -10 C -40 -30 -10 -30 6 -10" fill="none" stroke={p.bg} strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2 6" />
      <path d="M-62 -40 C -40 -58 -10 -58 2 -40" fill="none" stroke={p.bg} strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 6" />
      <path d="M-30 -110 C -32 -140 -30 -160 -16 -168 C -2 -160 0 -140 -2 -110 Z" fill={bride} />
      <ellipse cx="-16" cy="-184" rx="12" ry="14" fill={skin} />
      {/* dupatta */}
      <path d="M-30 -196 C -20 -208 -4 -206 2 -192 C 6 -150 10 -80 14 -30 C -6 -70 -34 -120 -44 -150 C -44 -170 -38 -188 -30 -196 Z" fill={bride} opacity="0.55" />
      <path d="M-29 -194 C -22 -204 -6 -204 0 -192" fill="none" stroke={p.primary} strokeWidth="1.4" opacity="0.7" />
      {/* linked arms */}
      <path d="M-4 -150 C 4 -138 12 -132 22 -140" fill="none" stroke={groom} strokeWidth="7" strokeLinecap="round" />
      <circle cx="-6" cy="-146" r="4" fill={skin} />
      {/* bouquet */}
      <g transform="translate(-30 -128)">
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={r2(Math.cos(i * 1.3) * 6)} cy={r2(Math.sin(i * 1.3) * 5)} r="4.5" fill={i % 2 ? "#f4a6b6" : "#fff6f0"} />)}
      </g>
    </g>
  );
}

/** Soft watercolour flower cluster (hydrangea-like). */
function Cluster({ cx, cy, r, seed, colors, leaf }) {
  const rnd = seeded(seed);
  const florets = Array.from({ length: Math.round(r / 3) }).map(() => {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * r;
    return { x: r2(cx + Math.cos(a) * d), y: r2(cy + Math.sin(a) * d), s: r2(5 + rnd() * 6), rot: r2(rnd() * 90), c: colors[Math.floor(rnd() * colors.length)] };
  });
  const leaves = Array.from({ length: 5 }).map((_, i) => ({ a: r2((i / 5) * 360 + rnd() * 40), l: r2(r * (0.8 + rnd() * 0.5)) }));
  return (
    <g>
      {leaves.map((l, i) => (
        <path key={i} transform={`translate(${cx} ${cy}) rotate(${l.a})`} d={`M${r * 0.5} 0 C ${r * 0.8} ${-l.l * 0.22} ${l.l * 1.1} ${-l.l * 0.12} ${l.l * 1.3} 0 C ${l.l * 1.1} ${l.l * 0.14} ${r * 0.8} ${l.l * 0.22} ${r * 0.5} 0 Z`} fill={leaf} opacity="0.55" />
      ))}
      <circle cx={cx} cy={cy} r={r * 1.05} fill={colors[0]} opacity="0.25" />
      <circle cx={r2(cx + r * 0.2)} cy={r2(cy - r * 0.15)} r={r * 0.8} fill={colors[1] ?? colors[0]} opacity="0.2" />
      {florets.map((f, i) => (
        <g key={i} transform={`translate(${f.x} ${f.y}) rotate(${f.rot})`}>
          {[0, 90, 180, 270].map((a) => <ellipse key={a} cx="0" cy={-f.s * 0.55} rx={f.s * 0.45} ry={f.s * 0.6} fill={f.c} opacity="0.85" transform={`rotate(${a})`} />)}
          <circle r={f.s * 0.18} fill="#ffffff" opacity="0.9" />
        </g>
      ))}
    </g>
  );
}

/** Pressed / dried flower bunch: little blossoms, buds and baby's-breath dots. */
function Pressed({ cx, cy, r, seed, p }) {
  const rnd = seeded(seed);
  const pinks = [p.accent, "#f7c5b8", "#e98a8a", "#c9576f", "#f2d7a8"];
  const items = Array.from({ length: Math.round(r / 2.2) }).map(() => {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * r;
    return { x: r2(cx + Math.cos(a) * d), y: r2(cy + Math.sin(a) * d), s: r2(3 + rnd() * 7), k: Math.floor(rnd() * 4), c: pinks[Math.floor(rnd() * pinks.length)], rot: r2(rnd() * 360) };
  });
  return (
    <g>
      {items.map((it, i) =>
        it.k === 0 ? (
          <g key={i} transform={`translate(${it.x} ${it.y}) rotate(${it.rot})`}>
            {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy={-it.s * 0.6} rx={it.s * 0.45} ry={it.s * 0.65} fill={it.c} opacity="0.9" transform={`rotate(${a})`} />)}
            <circle r={it.s * 0.22} fill="#fff1c9" />
          </g>
        ) : it.k === 1 ? (
          <circle key={i} cx={it.x} cy={it.y} r={r2(it.s * 0.28)} fill="#ffffff" opacity="0.9" />
        ) : it.k === 2 ? (
          <path key={i} transform={`translate(${it.x} ${it.y}) rotate(${it.rot})`} d={`M0 0 C ${it.s * 0.5} ${-it.s} ${it.s * 1.6} ${-it.s} ${it.s * 2.2} 0 C ${it.s * 1.6} ${it.s * 0.5} ${it.s * 0.5} ${it.s * 0.5} 0 0 Z`} fill="#6f8f6a" opacity="0.75" />
        ) : (
          <circle key={i} cx={it.x} cy={it.y} r={r2(it.s * 0.45)} fill="#3d5a80" opacity="0.7" />
        ),
      )}
    </g>
  );
}

function GoldCorner({ color, t }) {
  return (
    <g transform={t} fill="none" stroke={color} strokeLinecap="round">
      <path d="M20 90 C20 50 50 20 90 20" strokeWidth="2" />
      <path d="M32 70 C38 48 48 38 70 32" strokeWidth="1.2" />
      <path d="M90 20 C110 18 118 30 110 38 C104 44 96 38 100 32" strokeWidth="1.6" />
      <path d="M20 90 C18 110 30 118 38 110 C44 104 38 96 32 100" strokeWidth="1.6" />
      <circle cx="34" cy="34" r="4" fill={color} />
    </g>
  );
}

// ---------- styles ----------

export function Hydrangea({ p, seed, uid }) {
  const k = uid ?? seed;
  const colors = [p.accent, p.bg2, "#ffffff", p.primary];
  const leaf = "#7d9a86";
  return (
    <SVG>
      <defs>
        <radialGradient id={`hw-${k}`} cx="50%" cy="45%" r="70%">
          <stop offset="60%" stopColor={p.bg} stopOpacity="0" />
          <stop offset="100%" stopColor={p.accent} stopOpacity="0.35" />
        </radialGradient>
      </defs>
      <rect width="500" height="700" fill={`url(#hw-${k})`} />
      <rect x="24" y="24" width="452" height="652" rx="12" fill="none" stroke={p.primary} strokeOpacity="0.28" strokeWidth="1" />
      <rect x="31" y="31" width="438" height="638" rx="9" fill="none" stroke={p.primary} strokeOpacity="0.14" strokeWidth="0.7" />
      <Cluster cx={40} cy={50} r={80} seed={seed + 1} colors={colors} leaf={leaf} />
      <Cluster cx={150} cy={-5} r={55} seed={seed + 2} colors={colors} leaf={leaf} />
      <Cluster cx={470} cy={60} r={75} seed={seed + 3} colors={colors} leaf={leaf} />
      <Cluster cx={30} cy={640} r={85} seed={seed + 4} colors={colors} leaf={leaf} />
      <Cluster cx={140} cy={705} r={55} seed={seed + 5} colors={colors} leaf={leaf} />
      <Cluster cx={470} cy={650} r={80} seed={seed + 6} colors={colors} leaf={leaf} />
      <Cluster cx={510} cy={360} r={40} seed={seed + 7} colors={colors} leaf={leaf} />
      <Cluster cx={-10} cy={380} r={38} seed={seed + 8} colors={colors} leaf={leaf} />
    </SVG>
  );
}

export function Palace({ p, seed, uid }) {
  const k = uid ?? seed;
  const drape = p.accent;
  return (
    <SVG>
      <defs>
        <linearGradient id={`dr-${k}`} x1="0" x2="1">
          {[0, 0.18, 0.32, 0.5, 0.66, 0.82, 1].map((o, i) => <stop key={o} offset={o} stopColor={drape} stopOpacity={i % 2 ? 0.7 : 1} />)}
        </linearGradient>
        <linearGradient id={`sky-${k}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.bg2} />
          <stop offset="1" stopColor={p.bg} />
        </linearGradient>
      </defs>
      {/* garden view through the arch */}
      <rect width="500" height="700" fill={`url(#sky-${k})`} />
      <path d="M0 520 C 120 500 380 500 500 520 V700 H0 Z" fill="#7da37a" opacity="0.18" />
      
      {/* pillars */}
      {[60, 440].map((x) => (
        <g key={x}>
          <rect x={x - 22} y="80" width="44" height="620" fill={p.bg} />
          <rect x={x - 22} y="80" width="44" height="620" fill="none" stroke={drape} strokeOpacity="0.6" />
          <path d={`M${x - 10} 120 V680 M${x + 10} 120 V680`} stroke={drape} strokeOpacity="0.35" />
        </g>
      ))}
      {/* drapes */}
      <path d="M0 0 H150 C130 120 100 230 118 330 C85 322 70 360 55 420 C45 520 25 620 0 700 Z" fill={`url(#dr-${k})`} />
      <path d="M500 0 H350 C370 120 400 230 382 330 C415 322 430 360 445 420 C455 520 475 620 500 700 Z" fill={`url(#dr-${k})`} />
      {[30, 70, 110].map((x) => <path key={x} d={`M${x} 0 C ${x - 5} 150 ${x - 20} 300 ${x * 0.6} 420`} stroke={p.text} strokeOpacity="0.12" fill="none" />)}
      {[470, 430, 390].map((x) => <path key={x} d={`M${x} 0 C ${x + 5} 150 ${x + 20} 300 ${500 - (500 - x) * 0.6} 420`} stroke={p.text} strokeOpacity="0.12" fill="none" />)}
      {/* tie-backs */}
      <ellipse cx="110" cy="330" rx="16" ry="7" fill={p.primary} />
      <ellipse cx="390" cy="330" rx="16" ry="7" fill={p.primary} />
      {/* scalloped valance */}
      <path d={`M0 0 H500 V34 ${Array.from({ length: 10 }).map((_, i) => `Q ${475 - i * 50} 70 ${450 - i * 50} 34`).join(" ")} Z`} fill={drape} />
      <path d={`M0 34 ${Array.from({ length: 10 }).map((_, i) => `Q ${25 + i * 50} 70 ${50 + i * 50} 34`).join(" ")}`} fill="none" stroke={p.primary} strokeWidth="1.5" />
      {/* chandelier */}
      <g transform="translate(250 34)" stroke={drape} fill="none" strokeWidth="1.4">
        <line x1="0" y1="0" x2="0" y2="40" />
        <path d="M-60 60 C -40 80 40 80 60 60 M-40 45 C -20 60 20 60 40 45" />
        {Array.from({ length: 9 }).map((_, i) => {
          const x = -60 + i * 15;
          return <path key={i} d={`M${x} ${62 + Math.abs(x) * -0.2} v14`} />;
        })}
        {Array.from({ length: 9 }).map((_, i) => {
          const x = -60 + i * 15;
          return <circle key={`c${i}`} cx={x} cy={r2(80 + Math.abs(x) * -0.2)} r="3" fill={drape} />;
        })}
        <circle cx="0" cy="92" r="5" fill={drape} />
      </g>
      {/* cartouche behind the text */}
      <path d="M92 225 Q250 145 408 225 V650 H92 Z" fill={p.bg} opacity="0.92" />
      <path d="M92 225 Q250 145 408 225 V650 H92 Z" fill="none" stroke={drape} strokeWidth="1.5" />
      <path d="M100 231 Q250 155 400 231 V642 H100 Z" fill="none" stroke={drape} strokeWidth="0.6" />
      {/* roses along the floor */}
      {Array.from({ length: 14 }).map((_, i) => {
        const x = 10 + i * 37;
        const y = 694 - (i % 3) * 6;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="12" fill={i % 2 ? "#c9576f" : "#e98aa0"} opacity="0.9" />
            <path d={`M${x - 8} ${y} a8 8 0 0 1 16 0`} stroke="#fff" strokeOpacity="0.4" fill="none" />
          </g>
        );
      })}
    </SVG>
  );
}

export function GoldRose({ p, uid = "gr" }) {
  const c = `url(#f-${uid})`;
  return (
    <SVG>
      <defs>
        <FoilDef id={`f-${uid}`} c={p.accent} />
      </defs>
      <rect x="18" y="18" width="464" height="664" fill="none" stroke={c} strokeWidth="1.4" />
      <rect x="25" y="25" width="450" height="650" fill="none" stroke={p.accent} strokeOpacity="0.4" strokeWidth="0.6" />
      <GoldCorner color={c} t="" />
      <GoldCorner color={c} t="translate(500 0) scale(-1 1)" />
      <LineRose x={430} y={600} r={48} color={c} rot={-10} />
      <LineRose x={350} y={650} r={34} color={c} rot={20} />
      <LineRose x={470} y={505} r={28} color={c} rot={-40} />
      <LineRose x={60} y={630} r={36} color={c} rot={15} />
      <LineRose x={130} y={668} r={26} color={c} rot={-20} />
      <path d="M210 690 C 240 640 260 620 300 600 M240 660 c10 -6 18 -4 24 4 M262 640 c6 -10 14 -12 22 -8" stroke={c} fill="none" strokeWidth="1.2" />
      <path d="M20 560 C 50 590 60 620 100 640 M40 585 c-8 -10 -6 -18 2 -24" stroke={c} fill="none" strokeWidth="1.2" />
    </SVG>
  );
}

export function Portrait({ p, seed, photo, uid }) {
  const k = uid ?? seed;
  const c = `url(#f-${k})`;
  const clip = `pt-${k}`;
  return (
    <SVG>
      <defs>
        <clipPath id={clip}>
          <path d="M110 300 V140 C110 70 175 35 250 35 C325 35 390 70 390 140 V300 Z" />
        </clipPath>
        <FoilDef id={`f-${k}`} c={p.accent} />
        <linearGradient id={`pf-${k}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.bg2} />
          <stop offset="1" stopColor={p.accent} stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={`pfade-${k}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.7" stopColor={p.bg} stopOpacity="0" />
          <stop offset="1" stopColor={p.bg} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${clip})`}>
        {photo ? (
          <image href={photo} x="110" y="35" width="280" height="265" preserveAspectRatio="xMidYMid slice" />
        ) : (
          <>
            <rect x="110" y="35" width="280" height="265" fill={`url(#pf-${k})`} />
            <circle cx="250" cy="150" r="70" fill={p.bg} opacity="0.35" />
            <Couple x={262} y={300} s={1.05} p={p} />
          </>
        )}
        <rect x="110" y="35" width="280" height="265" fill={`url(#pfade-${k})`} />
      </g>
      <path d="M110 300 V140 C110 70 175 35 250 35 C325 35 390 70 390 140 V300" fill="none" stroke={c} strokeWidth="2" />
      <path d="M100 306 V140 C100 62 170 25 250 25 C330 25 400 62 400 140 V306" fill="none" stroke={c} strokeWidth="0.8" />
      <LineRose x={420} y={620} r={40} color={c} rot={-10} />
      <LineRose x={470} y={540} r={24} color={c} rot={-40} />
      <LineRose x={70} y={630} r={34} color={c} rot={15} />
      <LineRose x={95} y={300} r={20} color={c} rot={-30} />
      <LineRose x={405} y={300} r={20} color={c} rot={30} />
      <rect x="16" y="16" width="468" height="668" fill="none" stroke={c} strokeOpacity="0.75" />
      <rect x="23" y="23" width="454" height="654" fill="none" stroke={p.accent} strokeOpacity="0.3" strokeWidth="0.6" />
    </SVG>
  );
}

export function CoupleScene({ p, seed }) {
  const colors = [p.accent, p.bg2, "#ffffff"];
  return (
    <SVG>
      {/* faded mosque skyline */}
      <g fill={p.primary} opacity="0.1">
        <path d="M120 700 V560 C120 520 150 500 180 495 C210 500 240 520 240 560 V700 Z" />
        <path d="M260 700 V540 C260 480 300 455 340 450 C380 455 420 480 420 540 V700 Z" />
        <rect x="95" y="470" width="14" height="230" />
        <rect x="430" y="440" width="16" height="260" />
        <path d="M95 470 L102 440 L109 470 Z M430 440 L438 405 L446 440 Z" />
      </g>
      {/* floral arch */}
      <path d="M140 700 V500 C140 420 190 380 250 380 C310 380 360 420 360 500 V700" fill="none" stroke={p.accent} strokeWidth="2.5" opacity="0.8" />
      {Array.from({ length: 13 }).map((_, i) => {
        const t = i / 12;
        const a = Math.PI * (1 - t);
        const x = r2(250 + Math.cos(a) * 110);
        const y = r2(500 - Math.sin(a) * 120);
        return <Cluster key={i} cx={x} cy={y} r={14} seed={seed + i * 7} colors={colors} leaf="#7d9a86" />;
      })}
      {[580, 640].flatMap((y) => [140, 360].map((x) => <Cluster key={`${x}-${y}`} cx={x} cy={y} r={16} seed={seed + x + y} colors={colors} leaf="#7d9a86" />))}
      <Couple x={262} y={698} s={1.1} p={p} />
      {/* ground flowers */}
      <Cluster cx={40} cy={680} r={60} seed={seed + 91} colors={colors} leaf="#7d9a86" />
      <Cluster cx={470} cy={680} r={60} seed={seed + 92} colors={colors} leaf="#7d9a86" />
      <Cluster cx={30} cy={40} r={55} seed={seed + 93} colors={colors} leaf="#7d9a86" />
      <Cluster cx={480} cy={30} r={50} seed={seed + 94} colors={colors} leaf="#7d9a86" />
    </SVG>
  );
}

export function PressedFoil({ p, seed, uid }) {
  const k = uid ?? seed;
  const f = `url(#f-${k})`;
  return (
    <SVG>
      <defs>
        <FoilDef id={`f-${k}`} c={p.primary} />
        <radialGradient id={`pv-${k}`} cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor={p.bg2} />
          <stop offset="1" stopColor={p.bg} />
        </radialGradient>
      </defs>
      <rect width="500" height="700" fill={`url(#pv-${k})`} />
      {/* watercolour texture */}
      <circle cx="400" cy="200" r="160" fill={p.accent} opacity="0.06" />
      <circle cx="90" cy="520" r="180" fill={p.primary} opacity="0.05" />
      <Pressed cx={40} cy={60} r={95} seed={seed + 1} p={p} />
      <Pressed cx={470} cy={40} r={70} seed={seed + 2} p={p} />
      <Pressed cx={480} cy={620} r={100} seed={seed + 3} p={p} />
      <Pressed cx={30} cy={660} r={70} seed={seed + 4} p={p} />
      <Pressed cx={500} cy={350} r={45} seed={seed + 5} p={p} />
      <Pressed cx={0} cy={330} r={45} seed={seed + 6} p={p} />
      <GoldCorner color={f} t="translate(500 0) scale(-1 1) translate(40 40) scale(0.9)" />
      <GoldCorner color={f} t="translate(0 700) scale(1 -1) translate(40 40) scale(0.9)" />
      <rect x="34" y="34" width="432" height="632" fill="none" stroke={f} strokeWidth="1.2" />
      <rect x="41" y="41" width="418" height="618" fill="none" stroke={p.primary} strokeOpacity="0.3" strokeWidth="0.6" />
    </SVG>
  );
}
