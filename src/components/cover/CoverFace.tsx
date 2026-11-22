import type { Motif } from "@/lib/covers";
import type { Palette } from "@/lib/types";

/*
 * The decorated front of a cover (5:7). Split covers (doors, curtains…) render this
 * full face inside each panel and show only their half, so the art continues across the seam.
 */

const r2 = (n: number) => Math.round(n * 100) / 100;

function MotifArt({ motif, p, id }: { motif: Motif; p: Palette; id: string }) {
  const c = p.primary;
  switch (motif) {
    case "mandala":
      return (
        <g transform="translate(250 350)" opacity="0.32" fill="none" stroke={c}>
          {[1, 2, 3, 4, 5, 6].map((k) => {
            const r = k * 38;
            const n = 8 + k * 4;
            return (
              <g key={k}>
                <circle r={r} strokeWidth="0.9" />
                {Array.from({ length: n }).map((_, i) => (
                  <ellipse key={i} cx="0" cy={-r + 9} rx="5" ry="11" strokeWidth="0.8" transform={`rotate(${r2((360 / n) * i)})`} />
                ))}
              </g>
            );
          })}
        </g>
      );
    case "floral": {
      const F = ({ x, y, s }: { x: number; y: number; s: number }) => (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
          {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cy="-14" rx="8" ry="14" fill={p.accent} opacity="0.75" transform={`rotate(${a})`} />)}
          <circle r="6" fill={c} />
          <path d="M14 18 C 30 22 40 36 44 52 C 30 46 20 36 14 18 Z M-14 18 C -30 22 -40 36 -44 52 C -30 46 -20 36 -14 18 Z" fill={c} opacity="0.5" />
        </g>
      );
      return (
        <g>
          <F x={40} y={40} s={1.6} />
          <F x={110} y={20} s={0.9} />
          <F x={20} y={120} s={0.9} />
          <F x={460} y={40} s={1.6} />
          <F x={390} y={20} s={0.9} />
          <F x={480} y={120} s={0.9} />
          <F x={40} y={660} s={1.6} />
          <F x={460} y={660} s={1.6} />
          <F x={110} y={690} s={0.9} />
          <F x={390} y={690} s={0.9} />
        </g>
      );
    }
    case "jaali":
      return (
        <>
          <defs>
            <pattern id={`ja-${id}`} width="44" height="44" patternUnits="userSpaceOnUse">
              <rect x="12" y="12" width="20" height="20" fill="none" stroke={c} strokeWidth="1" />
              <rect x="12" y="12" width="20" height="20" fill="none" stroke={c} strokeWidth="1" transform="rotate(45 22 22)" />
              <circle cx="22" cy="22" r="3" fill={c} />
            </pattern>
          </defs>
          <rect width="500" height="700" fill={`url(#ja-${id})`} opacity="0.28" />
        </>
      );
    case "damask":
      return (
        <>
          <defs>
            <pattern id={`da-${id}`} width="70" height="90" patternUnits="userSpaceOnUse">
              <path d="M35 8 C 50 24 50 36 35 45 C 20 36 20 24 35 8 Z M35 45 C 52 52 56 70 35 82 C 14 70 18 52 35 45 Z" fill="none" stroke={c} strokeWidth="1.1" />
              <circle cx="35" cy="45" r="3" fill={c} />
              <path d="M0 45 h8 M62 45 h8" stroke={c} />
            </pattern>
          </defs>
          <rect width="500" height="700" fill={`url(#da-${id})`} opacity="0.25" />
        </>
      );
    case "stars":
      return (
        <>
          <defs>
            <pattern id={`st-${id}`} width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M15 8 L17 14 L23 15 L17 17 L15 23 L13 17 L7 15 L13 14 Z" fill={c} />
              <circle cx="45" cy="42" r="1.6" fill={p.accent} />
              <circle cx="40" cy="12" r="1" fill={c} />
            </pattern>
          </defs>
          <rect width="500" height="700" fill={`url(#st-${id})`} opacity="0.45" />
        </>
      );
    case "paisley":
      return (
        <>
          <defs>
            <pattern id={`pa-${id}`} width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M30 60 C 10 58 6 34 22 24 C 34 16 50 24 48 40 C 46 52 34 52 32 44 C 31 38 38 36 40 40" fill="none" stroke={c} strokeWidth="1.2" />
              <path d="M70 20 C 60 19 58 8 66 3 C 72 0 80 4 79 12" fill="none" stroke={c} strokeWidth="1" />
              <circle cx="30" cy="40" r="2" fill={p.accent} />
            </pattern>
          </defs>
          <rect width="500" height="700" fill={`url(#pa-${id})`} opacity="0.3" />
        </>
      );
    case "hearts":
      return (
        <>
          <defs>
            <pattern id={`he-${id}`} width="56" height="56" patternUnits="userSpaceOnUse">
              <path d="M16 22 C 8 16 6 12 6 9 a5 5 0 0 1 10 -1 a5 5 0 0 1 10 1 C 26 12 24 16 16 22 Z" fill={c} />
              <path d="M44 48 C 39 44 38 42 38 40 a3 3 0 0 1 6 -0.6 a3 3 0 0 1 6 0.6 C 50 42 49 44 44 48 Z" fill={p.accent} />
            </pattern>
          </defs>
          <rect width="500" height="700" fill={`url(#he-${id})`} opacity="0.3" />
        </>
      );
    case "confetti": {
      const cols = [c, p.accent, "#ffd166", "#8ecae6", "#f28482"];
      return (
        <g>
          {Array.from({ length: 70 }).map((_, i) => {
            const x = (i * 97) % 500;
            const y = (i * 151) % 700;
            const col = cols[i % cols.length];
            return i % 3 === 0 ? (
              <circle key={i} cx={x} cy={y} r={3 + (i % 4)} fill={col} opacity="0.8" />
            ) : (
              <rect key={i} x={x} y={y} width={10} height={5} rx="1.5" fill={col} opacity="0.8" transform={`rotate(${(i * 37) % 360} ${x} ${y})`} />
            );
          })}
        </g>
      );
    }
    case "snow":
      return (
        <>
          <defs>
            <pattern id={`sn-${id}`} width="70" height="70" patternUnits="userSpaceOnUse">
              <g transform="translate(20 20)" stroke={c} strokeWidth="1.2" strokeLinecap="round">
                {[0, 60, 120].map((a) => <line key={a} x1="0" y1="-9" x2="0" y2="9" transform={`rotate(${a})`} />)}
              </g>
              <circle cx="52" cy="50" r="2" fill={p.accent} />
            </pattern>
          </defs>
          <rect width="500" height="700" fill={`url(#sn-${id})`} opacity="0.45" />
        </>
      );
    case "crescent":
      return (
        <g>
          <path d="M240 70 A40 40 0 1 0 278 120 A32 32 0 1 1 240 70 Z" fill={c} opacity="0.85" />
          <path d="M282 84 L285 92 L293 93 L287 98 L289 106 L282 101 L275 106 L277 98 L271 93 L279 92 Z" fill={c} opacity="0.85" />
          {Array.from({ length: 26 }).map((_, i) => (
            <circle key={i} cx={(i * 113) % 500} cy={(i * 71) % 700} r={1 + (i % 3) * 0.6} fill={p.accent} opacity="0.6" />
          ))}
          {[60, 140, 360, 440].map((x, i) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <line x1="0" y1="0" x2="0" y2={60 + i * 18} stroke={c} strokeOpacity="0.6" />
              <path d={`M-9 ${60 + i * 18} h18 l-3 22 h-12 Z`} fill={c} opacity="0.7" />
            </g>
          ))}
        </g>
      );
    case "leaves":
      return (
        <g fill={c} opacity="0.55">
          {[30, 470].map((x) =>
            Array.from({ length: 14 }).map((_, i) => {
              const y = 40 + i * 46;
              const side = i % 2 ? 1 : -1;
              return <path key={`${x}-${i}`} transform={`translate(${x} ${y}) rotate(${side * 35 + (x > 250 ? 180 : 0)})`} d="M0 0 C 8 -10 22 -12 30 -8 C 24 2 12 6 0 0 Z" />;
            }),
          )}
          <path d="M30 20 V680 M470 20 V680" stroke={c} strokeWidth="1.2" fill="none" />
        </g>
      );
    case "lotus": {
      const Lotus = ({ x, y, s }: { x: number; y: number; s: number }) => (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
          {[-60, -30, 0, 30, 60].map((a, i) => (
            <path key={a} d="M0 0 C -14 -18 -12 -44 0 -60 C 12 -44 14 -18 0 0 Z" fill={i % 2 ? p.accent : c} opacity={i === 2 ? 0.85 : 0.6} transform={`rotate(${a})`} />
          ))}
          <path d="M-46 4 C -20 14 20 14 46 4" stroke={c} strokeWidth="2" fill="none" />
          <circle r="4" fill={p.accent} />
        </g>
      );
      return (
        <g>
          <Lotus x={250} y={640} s={1.5} />
          <Lotus x={110} y={655} s={0.9} />
          <Lotus x={390} y={655} s={0.9} />
          <Lotus x={60} y={90} s={0.7} />
          <Lotus x={440} y={90} s={0.7} />
          <path d="M40 670 Q 250 620 460 670" stroke={c} strokeOpacity="0.4" fill="none" />
          {Array.from({ length: 18 }).map((_, i) => (
            <circle key={i} cx={(i * 131) % 500} cy={120 + ((i * 89) % 420)} r={1.2 + (i % 3) * 0.5} fill={p.accent} opacity="0.45" />
          ))}
        </g>
      );
    }
    case "peacock":
      return (
        <>
          <defs>
            <pattern id={`pk-${id}`} width="64" height="96" patternUnits="userSpaceOnUse">
              <path d="M32 96 V58" stroke={c} strokeWidth="1" />
              {[-1, 1].flatMap((sd) => [62, 70, 78, 86].map((y) => <path key={`${sd}${y}`} d={`M32 ${y} q ${sd * 12} -6 ${sd * 22} -2`} stroke={c} strokeWidth="0.6" fill="none" opacity="0.7" />))}
              <ellipse cx="32" cy="34" rx="20" ry="26" fill={c} opacity="0.35" />
              <ellipse cx="32" cy="36" rx="12" ry="16" fill={p.accent} opacity="0.7" />
              <ellipse cx="32" cy="38" rx="6" ry="8" fill={p.bg} />
              <circle cx="32" cy="38" r="2.5" fill={c} />
            </pattern>
          </defs>
          <rect width="500" height="700" fill={`url(#pk-${id})`} opacity="0.32" />
        </>
      );
    case "lanterns":
      return (
        <g>
          {[50, 120, 190, 310, 380, 450].map((x, i) => {
            const len = 70 + ((i * 47) % 90);
            return (
              <g key={x}>
                <line x1={x} y1="0" x2={x} y2={len} stroke={c} strokeOpacity="0.55" />
                <circle cx={x} cy={len + 22} r="26" fill={p.accent} opacity="0.18" />
                <path d={`M${x - 8} ${len} h16 l6 8 v24 l-6 8 h-16 l-6 -8 v-24 Z`} fill={c} opacity="0.85" />
                <path d={`M${x - 6} ${len + 10} h12 v18 h-12 Z`} fill={p.accent} opacity="0.75" />
                <path d={`M${x} ${len + 40} v10`} stroke={c} strokeWidth="2" />
              </g>
            );
          })}
          {Array.from({ length: 20 }).map((_, i) => (
            <circle key={i} cx={(i * 109) % 500} cy={250 + ((i * 83) % 430)} r={1 + (i % 3) * 0.5} fill={p.accent} opacity="0.5" />
          ))}
        </g>
      );
    case "geometric":
      return (
        <>
          <defs>
            <pattern id={`ge-${id}`} width="60" height="60" patternUnits="userSpaceOnUse">
              <g transform="translate(30 30)" fill="none" stroke={c} strokeWidth="1">
                <rect x="-14" y="-14" width="28" height="28" />
                <rect x="-14" y="-14" width="28" height="28" transform="rotate(45)" />
                <circle r="6" />
              </g>
              <path d="M0 0 L10 10 M60 0 L50 10 M0 60 L10 50 M60 60 L50 50" stroke={c} strokeWidth="1" />
              <rect x="27" y="-3" width="6" height="6" transform="rotate(45 30 0)" fill={p.accent} />
            </pattern>
          </defs>
          <rect width="500" height="700" fill={`url(#ge-${id})`} opacity="0.3" />
        </>
      );
    case "balloons": {
      const cols = [c, p.accent, "#ff8fab", "#8ecae6", "#ffd166"];
      const B = ({ x, y, s, i }: { x: number; y: number; s: number; i: number }) => (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
          <path d={`M0 32 C ${i % 2 ? 8 : -8} 60 ${i % 2 ? -6 : 6} 90 0 120`} stroke={c} strokeOpacity="0.6" fill="none" />
          <ellipse cx="0" cy="0" rx="22" ry="28" fill={cols[i % cols.length]} opacity="0.85" />
          <ellipse cx="-7" cy="-10" rx="5" ry="8" fill="#fff" opacity="0.35" />
          <path d="M-3 27 h6 l-3 5 Z" fill={cols[i % cols.length]} />
        </g>
      );
      return (
        <g>
          {[[50, 80, 1.1], [100, 60, 0.9], [75, 130, 0.8], [450, 80, 1.1], [400, 60, 0.9], [425, 130, 0.8], [60, 560, 0.8], [440, 560, 0.8]].map(([x, y, s], i) => (
            <B key={i} x={x} y={y} s={s} i={i} />
          ))}
        </g>
      );
    }
    case "roses": {
      const Rose = ({ x, y, s }: { x: number; y: number; s: number }) => (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M-22 10 C -40 0 -46 18 -50 30 C -36 30 -26 24 -22 10 Z M22 10 C 40 0 46 18 50 30 C 36 30 26 24 22 10 Z" fill={c} opacity="0.55" />
          <circle r="22" fill={p.accent} opacity="0.85" />
          <path d="M0 -16 C 14 -16 16 2 4 8 C -8 12 -14 0 -6 -6 C 0 -10 6 -6 4 -2" stroke={p.bg} strokeWidth="2.2" fill="none" opacity="0.55" />
          <path d="M-18 -6 C -14 -22 14 -24 18 -4" stroke={p.bg} strokeWidth="1.6" fill="none" opacity="0.4" />
        </g>
      );
      return (
        <g>
          <Rose x={45} y={45} s={1.4} />
          <Rose x={110} y={30} s={0.8} />
          <Rose x={30} y={115} s={0.8} />
          <Rose x={455} y={655} s={1.4} />
          <Rose x={390} y={670} s={0.8} />
          <Rose x={470} y={585} s={0.8} />
          <path d="M70 70 Q 200 120 250 40 M430 630 Q 300 580 250 660" stroke={c} strokeOpacity="0.35" fill="none" />
        </g>
      );
    }
    default:
      return null;
  }
}

export function CoverFace({
  p,
  motif,
  initials,
  names,
  id,
  showText = true,
  medallion = true,
  frame = true,
}: {
  p: Palette;
  motif: Motif;
  initials: string;
  names: string;
  id: string;
  showText?: boolean;
  /** Round monogram badge above the names. */
  medallion?: boolean;
  /** Gold double frame around the edge. */
  frame?: boolean;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: `radial-gradient(120% 80% at 50% 35%, ${p.bg2}, ${p.bg} 75%)`, containerType: "inline-size" }}>
      <svg viewBox="0 0 500 700" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <MotifArt motif={motif} p={p} id={id} />
        {frame ? (
          <>
            <rect x="18" y="18" width="464" height="664" fill="none" stroke={p.primary} strokeWidth="2.4" />
            <rect x="28" y="28" width="444" height="644" fill="none" stroke={p.primary} strokeWidth="0.8" />
          </>
        ) : null}
      </svg>
      {showText ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ gap: "3cqw" }}>
          {medallion ? (
          <div
            className="grid place-items-center rounded-full"
            style={{
              width: "34cqw",
              height: "34cqw",
              background: `radial-gradient(circle at 35% 30%, ${p.accent}, ${p.primary} 62%, #0000004d)`,
              boxShadow: `0 0 0 1.2cqw ${p.bg}, 0 0 0 1.6cqw ${p.primary}, 0 2cqw 6cqw #0006`,
              color: p.bg,
              fontFamily: "var(--font-script)",
              fontSize: initials.length > 2 ? "9cqw" : "13cqw",
              lineHeight: 1,
            }}
          >
            {initials || "♥"}
          </div>
          ) : null}
          {names ? (
            <div dir="auto" style={{ color: p.primary, fontFamily: "var(--font-script)", fontSize: "8cqw", lineHeight: 1.1, maxWidth: "80cqw", textShadow: "0 1px 6px #0005" }}>
              {names}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
