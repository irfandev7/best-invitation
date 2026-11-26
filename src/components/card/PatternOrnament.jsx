import { alpha, isDark, mix } from "./tone";

/*
 * Pattern generator for "Design your own card": one motif placed in one arrangement
 * (15 motifs × 7 arrangements). Draws in the 500 x 700 card viewBox, outside the text area
 * set for each arrangement in lib/design.js (ARRANGEMENTS).
 */

const VB = { viewBox: "0 0 500 700", className: "absolute inset-0 h-full w-full", preserveAspectRatio: "none", "aria-hidden": true };
const r2 = (n) => Math.round(n * 100) / 100;
const range = (n) => Array.from({ length: n }, (_, i) => i);

/**
 * Motifs in a ±10 box, pointing up. Each part: [path, colour role, transform?, stroke width?].
 * Roles: p = primary, a = accent, l = light accent, d = deep primary, g = leaf green.
 */
const M = {
  lotus: [
    ["M0 6 C-3 0 -8 -4 -10 -3 C-10 2 -5 6 0 6Z", "p"],
    ["M0 6 C3 0 8 -4 10 -3 C10 2 5 6 0 6Z", "p"],
    ["M0 -10 C4 -5 4 2 0 6 C-4 2 -4 -5 0 -10Z", "a"],
    ["M-7 7 Q0 10.5 7 7 Q0 8.6 -7 7Z", "d"],
  ],
  paisley: [
    ["M3 -10 C-7 -9 -10 3 -4 8 C2 12 9 5 6 -1 C4 -5 -1 -5 -1 -1 C-1 2 2 3 3 0 C1 -2 -2 -7 3 -10Z", "p"],
    ["M1.5 4 a2 2 0 1 0 0.01 0Z", "a"],
    ["M-3 3 a1.2 1.2 0 1 0 0.01 0Z", "l"],
  ],
  star: [
    ["M-7 -7 L7 -7 L7 7 L-7 7Z", "a", "rotate(45)"],
    ["M-7 -7 L7 -7 L7 7 L-7 7Z", "p"],
    ["M0 -4 L1.2 -1.2 L4 0 L1.2 1.2 L0 4 L-1.2 1.2 L-4 0 L-1.2 -1.2Z", "l"],
  ],
  crescent: [
    ["M3 -9 A9 9 0 1 0 3 9 A7 7 0 1 1 3 -9Z", "p"],
    ["M6 -4 L7 -1.6 L9.4 -1.4 L7.6 0.2 L8.2 2.6 L6 1.3 L3.8 2.6 L4.4 0.2 L2.6 -1.4 L5 -1.6Z", "a"],
  ],
  diamond: [
    ["M0 -10 L7 0 L0 10 L-7 0Z", "p"],
    ["M0 -5.5 L3.8 0 L0 5.5 L-3.8 0Z", "a"],
    ["M0 -2 L1.4 0 L0 2 L-1.4 0Z", "l"],
  ],
  sprig: [
    ["M-0.6 10 Q-1 0 0 -10 L0.6 -10 Q0 0 0.6 10Z", "g"],
    ["M0 -4 C2 -8 6 -8 8 -7 C6 -4 3 -3 0 -4Z", "g"],
    ["M0 1 C-2 -3 -6 -3 -8 -2 C-6 1 -3 2 0 1Z", "g"],
    ["M0 6 C2 2 6 2 8 3 C6 6 3 7 0 6Z", "g"],
    ["M0 -10 a2.2 2.2 0 1 0 0.01 0Z", "a"],
  ],
  heart: [
    ["M0 8 C-12 -1 -6 -11 0 -4 C6 -11 12 -1 0 8Z", "p"],
    ["M-3.6 -4.6 C-6 -4 -6.4 -1 -5 0.6", "l", "", 1],
  ],
  rosette: [
    ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => ["M0 0 C-3 -3 -3 -8 0 -10 C3 -8 3 -3 0 0Z", "p", `rotate(${a})`]),
    ["M0 -3.4 a3.4 3.4 0 1 0 0.01 0Z", "a"],
    ["M0 -1.4 a1.4 1.4 0 1 0 0.01 0Z", "l"],
  ],
  kite: [
    ["M0 -10 L7 -1 L0 7 L-7 -1Z", "p"],
    ["M0 -10 L0 7 M-7 -1 L7 -1", "l", "", 0.8],
    ["M0 7 Q2.4 9 0 11 Q-2.4 13 0 15", "a", "", 0.9],
    ["M-1.6 10 L1.6 10 L0 11.6Z", "a"],
  ],
  lantern: [
    ["M-3 -10 H3 V-7 H-3Z", "d"],
    ["M-5 -7 Q-8.5 0 -5 7 L5 7 Q8.5 0 5 -7Z", "p"],
    ["M-2.6 -4 Q-4.2 0 -2.6 4 L2.6 4 Q4.2 0 2.6 -4Z", "l"],
    ["M-2 7 H2 L0 10.5Z", "d"],
  ],
  bell: [
    ["M-6 5 Q-6.5 -8 0 -8 Q6.5 -8 6 5 L8 7 H-8Z", "p"],
    ["M0 7 a2 2 0 1 0 0.01 0Z", "a"],
    ["M-1 -10 H1 V-8 H-1Z", "d"],
    ["M-3 -3 Q-3.5 1 -3 3", "l", "", 0.9],
  ],
  feather: [
    ["M-0.4 10 L0.4 10 L0.3 -2 L-0.3 -2Z", "g"],
    ["M0 -10 C7 -8 7 2 0 4 C-7 2 -7 -8 0 -10Z", "g"],
    ["M0 -7 C4.5 -6 4.5 0 0 1.4 C-4.5 0 -4.5 -6 0 -7Z", "a"],
    ["M0 -5 C2.6 -4.4 2.6 -1 0 -0.2 C-2.6 -1 -2.6 -4.4 0 -5Z", "p"],
    ["M0 -3.6 a1.3 1.3 0 1 0 0.01 0Z", "d"],
  ],
  butterfly: [
    ["M0 0 C-4 -10 -11 -8 -9 -2 C-8 1 -4 1 0 0Z", "p"],
    ["M0 0 C4 -10 11 -8 9 -2 C8 1 4 1 0 0Z", "p"],
    ["M0 0 C-3 3 -8 7 -6 9 C-3 10 -1 5 0 0Z", "a"],
    ["M0 0 C3 3 8 7 6 9 C3 10 1 5 0 0Z", "a"],
    ["M-0.7 -5 H0.7 V6 H-0.7Z", "d"],
  ],
  tulip: [
    ["M-0.6 10 L0.6 10 L0.5 0 L-0.5 0Z", "g"],
    ["M0 7 C3 3 7 3 8 4 C6 7 3 8 0 7Z", "g"],
    ["M0 0 C-6 -1 -7 -8 -5 -10 L-2.5 -6 L0 -10 L2.5 -6 L5 -10 C7 -8 6 -1 0 0Z", "p"],
    ["M0 -2 C-2 -3 -2.5 -6 -1.5 -7.5 L0 -5 L1.5 -7.5 C2.5 -6 2 -3 0 -2Z", "a"],
  ],
  marigold: [
    ...range(14).map((i) => ["M0 0 C-2 -4 -1.6 -9 0 -10 C1.6 -9 2 -4 0 0Z", i % 2 ? "a" : "p", `rotate(${r2(i * 25.7)})`]),
    ...range(10).map((i) => ["M0 0 C-1.4 -3 -1.2 -6 0 -6.6 C1.2 -6 1.4 -3 0 0Z", "l", `rotate(${i * 36 + 12})`]),
    ["M0 -2 a2 2 0 1 0 0.01 0Z", "d"],
  ],
};

function MotifDef({ id, motif, p }) {
  const dark = isDark(p.bg);
  const col = {
    p: p.primary,
    a: p.accent,
    l: mix(p.accent, "#ffffff", dark ? 0.35 : 0.55),
    d: mix(p.primary, "#000000", 0.3),
    g: mix("#5f7d55", p.primary, 0.25),
  };
  return (
    <g id={id}>
      {(M[motif] ?? M.lotus).map(([d, c, t, stroke], i) =>
        stroke ? (
          <path key={i} d={d} transform={t || undefined} fill="none" stroke={col[c]} strokeWidth={stroke} strokeLinecap="round" />
        ) : (
          <path key={i} d={d} transform={t || undefined} fill={col[c]} />
        ),
      )}
    </g>
  );
}

const CORNER_T = ["", "translate(500 0) scale(-1 1)", "translate(0 700) scale(1 -1)", "translate(500 700) scale(-1 -1)"];

function seeded(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function PatternOrnament({ motif, arrangement, p, k }) {
  const id = `mo-${k}`;
  const ref = `#${id}`;
  const line = alpha(p.primary, 0.5);
  const U = ({ x, y, s = 1, r = 0, o }) => <use href={ref} transform={`translate(${r2(x)} ${r2(y)}) rotate(${r2(r)}) scale(${r2(s)})`} opacity={o} />;
  let body = null;

  switch (arrangement) {
    case "corners": {
      const c = (
        <g>
          <U x={64} y={64} s={2.9} r={135} />
          <U x={140} y={38} s={1.5} r={110} />
          <U x={38} y={140} s={1.5} r={160} />
          <U x={196} y={30} s={0.8} r={95} o={0.8} />
          <U x={30} y={196} s={0.8} r={175} o={0.8} />
        </g>
      );
      body = (
        <>
          <rect x="22" y="22" width="456" height="656" rx="10" fill="none" stroke={line} strokeWidth="1.2" />
          {CORNER_T.map((t, i) => (
            <g key={i} transform={t || undefined}>
              {c}
            </g>
          ))}
        </>
      );
      break;
    }
    case "bands": {
      const row = (
        <g>
          <line x1="20" y1="20" x2="480" y2="20" stroke={line} strokeWidth="1.4" />
          <line x1="20" y1="92" x2="480" y2="92" stroke={line} strokeWidth="1.4" />
          <line x1="20" y1="98" x2="480" y2="98" stroke={alpha(p.primary, 0.25)} strokeWidth="0.8" />
          {range(9).map((i) => (
            <U key={i} x={50 + i * 50} y={56} s={i % 2 ? 1.3 : 2} />
          ))}
        </g>
      );
      body = (
        <>
          {row}
          <g transform="translate(0 700) scale(1 -1)">{row}</g>
        </>
      );
      break;
    }
    case "frame": {
      const items = [];
      for (let x = 40; x <= 460; x += 42) {
        items.push(<U key={`t${x}`} x={x} y={34} s={1.15} r={180} />);
        items.push(<U key={`b${x}`} x={x} y={666} s={1.15} />);
      }
      for (let y = 82; y <= 618; y += 42) {
        items.push(<U key={`l${y}`} x={34} y={y} s={1.15} r={90} />);
        items.push(<U key={`r${y}`} x={466} y={y} s={1.15} r={-90} />);
      }
      body = (
        <>
          <rect x="60" y="60" width="380" height="580" fill="none" stroke={line} strokeWidth="1.2" />
          {items}
        </>
      );
      break;
    }
    case "archway": {
      const n = 13;
      const pts = range(n).map((i) => {
        const a = Math.PI - (i / (n - 1)) * Math.PI;
        return [250 + 196 * Math.cos(a), 236 - 190 * Math.sin(a), 90 - (a * 180) / Math.PI];
      });
      body = (
        <>
          <path d="M54 690 V236 A196 190 0 0 1 446 236 V690" fill="none" stroke={line} strokeWidth="1.6" />
          <path d="M66 690 V236 A184 178 0 0 1 434 236 V690" fill="none" stroke={alpha(p.primary, 0.25)} strokeWidth="0.8" />
          {pts.map(([x, y, r], i) => (
            <U key={i} x={x} y={y} s={i % 2 ? 1.2 : 1.8} r={r} />
          ))}
          {range(5).map((i) => (
            <U key={`b${i}`} x={130 + i * 60} y={660} s={i === 2 ? 1.8 : 1.2} />
          ))}
        </>
      );
      break;
    }
    case "garland": {
      const xs = [60, 155, 250, 345, 440];
      const len = [120, 150, 170, 150, 120];
      body = (
        <>
          <path d="M20 14 Q107 54 155 14 Q202 54 250 14 Q297 54 345 14 Q392 54 480 14" fill="none" stroke={p.primary} strokeWidth="1.6" />
          {xs.map((x, i) => (
            <g key={i}>
              <line x1={x} y1="14" x2={x} y2={len[i]} stroke={line} strokeWidth="1" />
              {range(3).map((j) => (
                <U key={j} x={x} y={40 + j * ((len[i] - 40) / 2.4)} s={j === 2 ? 1.7 : 1} />
              ))}
            </g>
          ))}
          <U x={250} y={640} s={2.4} />
          <U x={196} y={652} s={1.4} r={-40} />
          <U x={304} y={652} s={1.4} r={40} />
        </>
      );
      break;
    }
    case "scatter": {
      const rnd = seeded(motif.length * 97 + 13);
      const items = [];
      for (let i = 0; items.length < 34 && i < 400; i++) {
        const x = 24 + rnd() * 452;
        const y = 24 + rnd() * 652;
        const s = 0.7 + rnd() * 1.2;
        const r = rnd() * 360;
        const o = 0.65 + rnd() * 0.35;
        if (x > 86 && x < 414 && y > 110 && y < 590) continue;
        items.push(<U key={i} x={x} y={y} s={s} r={r} o={r2(o)} />);
      }
      body = <>{items}</>;
      break;
    }
    default: {
      // crown & base
      body = (
        <>
          <path d="M60 110 Q160 60 220 96 M440 110 Q340 60 280 96" fill="none" stroke={line} strokeWidth="1.4" />
          <path d="M90 620 Q170 680 220 640 M410 620 Q330 680 280 640" fill="none" stroke={line} strokeWidth="1.4" />
          <U x={250} y={72} s={3.4} />
          <U x={176} y={84} s={1.8} r={-35} />
          <U x={324} y={84} s={1.8} r={35} />
          <U x={108} y={92} s={1.1} r={-60} />
          <U x={392} y={92} s={1.1} r={60} />
          <U x={250} y={634} s={2.6} r={180} />
          <U x={186} y={642} s={1.3} r={150} />
          <U x={314} y={642} s={1.3} r={-150} />
          {CORNER_T.map((t, i) => (
            <g key={i} transform={t || undefined}>
              <U x={34} y={34} s={1} r={135} />
            </g>
          ))}
        </>
      );
    }
  }

  return (
    <svg {...VB}>
      <defs>
        <MotifDef id={id} motif={motif} p={p} />
      </defs>
      {body}
    </svg>
  );
}
