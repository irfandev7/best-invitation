import { useId } from "react";
import { alpha, isDark, mix } from "./tone";
import { PatternOrnament } from "./PatternOrnament";

/*
 * Ornaments for "Design your own card" that the template catalogue does not have:
 * truck art, ajrak, phulkari and layered 3D paper art. All draw in the same 500 x 700
 * viewBox as Decorations and stay outside the text area set in lib/design.js (ORNAMENTS.pad).
 */

const VB = { viewBox: "0 0 500 700", className: "absolute inset-0 h-full w-full", preserveAspectRatio: "none", "aria-hidden": true };
const r2 = (n) => Math.round(n * 100) / 100;
const range = (n) => Array.from({ length: n }, (_, i) => i);

export function DesignOrnament({ kind, gen, p }) {
  const k = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (kind === "gen" && gen) return <PatternOrnament motif={gen[0]} arrangement={gen[1]} p={p} k={k} />;
  if (kind === "truckart") return <TruckArt p={p} k={k} />;
  if (kind === "ajrak") return <Ajrak p={p} k={k} />;
  if (kind === "phulkari") return <Phulkari p={p} k={k} />;
  if (kind === "paper3d") return <Paper3d p={p} k={k} />;
  return null;
}

/* ------------------------------------------------------------ truck art */

function Rosette({ x, y, r, cols, n = 10 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {range(n).map((i) => (
        <ellipse key={i} cx="0" cy={r2(-r * 0.55)} rx={r2(r * 0.26)} ry={r2(r * 0.5)} fill={cols[i % cols.length]} transform={`rotate(${(360 / n) * i})`} />
      ))}
      <circle r={r2(r * 0.42)} fill={cols[2 % cols.length]} />
      <circle r={r2(r * 0.26)} fill={cols[0]} />
      <circle r={r2(r * 0.1)} fill="#ffffff" opacity="0.85" />
    </g>
  );
}

function TruckArt({ p, k }) {
  const tint = (c) => mix(c, p.primary, 0.12);
  const cols = ["#e63946", "#ffb703", "#2a9d8f", "#3a86ff", "#ff006e", "#8ac926"].map(tint);
  const band = isDark(p.bg) ? mix(p.bg, "#000000", 0.25) : mix(p.primary, "#000000", 0.35);
  // Chamak patti: a run of bright triangles along each edge.
  const tri = [];
  const step = 20;
  for (let x = 0, i = 0; x < 500; x += step, i++) {
    tri.push(<path key={`t${i}`} d={`M${x} 0 L${x + step / 2} 20 L${x + step} 0 Z`} fill={cols[i % cols.length]} />);
    tri.push(<path key={`b${i}`} d={`M${x} 700 L${x + step / 2} 680 L${x + step} 700 Z`} fill={cols[(i + 3) % cols.length]} />);
  }
  for (let y = 20, i = 0; y < 680; y += step, i++) {
    tri.push(<path key={`l${i}`} d={`M0 ${y} L20 ${y + step / 2} L0 ${y + step} Z`} fill={cols[(i + 1) % cols.length]} />);
    tri.push(<path key={`r${i}`} d={`M500 ${y} L480 ${y + step / 2} L500 ${y + step} Z`} fill={cols[(i + 4) % cols.length]} />);
  }
  const scroll = "M250 62 C 210 30 170 40 150 62 C 130 84 100 80 86 62 C 74 46 56 50 50 62";
  return (
    <svg {...VB}>
      <rect x="0" y="0" width="500" height="700" fill="none" stroke={band} strokeWidth="44" />
      {tri}
      <rect x="26" y="26" width="448" height="648" fill="none" stroke={p.primary} strokeWidth="2.4" />
      <rect x="33" y="33" width="434" height="634" fill="none" stroke={cols[1]} strokeWidth="1" strokeDasharray="1 6" strokeLinecap="round" />

      {/* top: medallion with leafy scrolls */}
      <g fill="none" strokeLinecap="round">
        {[scroll, scroll].map((d, i) => (
          <path key={i} d={d} stroke={cols[2]} strokeWidth="4" transform={i ? "translate(500 0) scale(-1 1)" : ""} />
        ))}
      </g>
      {[[160, 50], [118, 74], [86, 60], [340, 50], [382, 74], [414, 60]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="9" ry="4.5" fill={cols[5]} transform={`rotate(${i % 2 ? 30 : -30} ${x} ${y})`} />
      ))}
      <Rosette x={150} y={62} r={13} cols={[cols[4], cols[1], cols[0]]} n={8} />
      <Rosette x={350} y={62} r={13} cols={[cols[4], cols[1], cols[0]]} n={8} />
      <Rosette x={250} y={64} r={34} cols={[cols[0], cols[1], cols[3]]} n={12} />

      {/* corners */}
      {[[44, 44], [456, 44], [44, 656], [456, 656]].map(([x, y], i) => (
        <Rosette key={i} x={x} y={y} r={20} cols={[cols[(i + 1) % 6], cols[(i + 3) % 6], cols[(i + 5) % 6]]} n={10} />
      ))}

      {/* bottom: jhalar — hanging chains with bells */}
      <path d="M70 596 Q 250 616 430 596" fill="none" stroke={p.primary} strokeWidth="2" />
      {range(15).map((i) => {
        const x = 82 + i * 24.7;
        const y0 = 596 + 20 * (1 - ((x - 250) / 180) ** 2) * 0.5;
        const len = i % 2 ? 20 : 34;
        return (
          <g key={i}>
            <line x1={r2(x)} y1={r2(y0)} x2={r2(x)} y2={r2(y0 + len)} stroke={p.primary} strokeWidth="1.2" strokeDasharray="2 2" />
            <path d={`M${r2(x)} ${r2(y0 + len)} c -5 0 -6 9 0 13 c 6 -4 5 -13 0 -13 z`} fill={cols[i % 6]} />
          </g>
        );
      })}
      <Rosette x={250} y={640} r={18} cols={[cols[1], cols[0], cols[2]]} n={10} />
      {/* side flowers */}
      {[[50, 350], [450, 350]].map(([x, y], i) => (
        <g key={i}>
          <Rosette x={x} y={y} r={14} cols={[cols[(i + 2) % 6], cols[(i + 4) % 6], cols[1]]} n={8} />
          <ellipse cx={x} cy={y - 30} rx="4" ry="9" fill={cols[5]} />
          <ellipse cx={x} cy={y + 30} rx="4" ry="9" fill={cols[5]} />
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------ ajrak */

function Ajrak({ p, k }) {
  const dark = isDark(p.bg);
  const band = dark ? mix(p.bg, "#000000", 0.35) : mix(p.primary, "#120408", 0.55);
  const red = mix("#b3122e", p.primary, 0.3);
  const light = mix(p.accent, "#ffffff", 0.45);
  const star = `M0 -20 L5.9 -14.1 L14.1 -14.1 L14.1 -5.9 L20 0 L14.1 5.9 L14.1 14.1 L5.9 14.1 L0 20 L-5.9 14.1 L-14.1 14.1 L-14.1 5.9 L-20 0 L-14.1 -5.9 L-14.1 -14.1 L-5.9 -14.1 Z`;
  const Band = () => (
    <g>
      <rect x="0" y="0" width="500" height="124" fill={band} />
      {/* thin top strip of squares */}
      {range(25).map((i) => (
        <rect key={i} x={i * 20 + 6} y="7" width="8" height="8" fill={i % 2 ? red : light} transform={`rotate(45 ${i * 20 + 10} 11)`} />
      ))}
      <line x1="0" y1="24" x2="500" y2="24" stroke={light} strokeWidth="1.4" />
      {/* main row: stars in roundels */}
      {range(9).map((i) => {
        const x = 250 + (i - 4) * 62;
        return (
          <g key={i} transform={`translate(${x} 66)`}>
            <circle r="30" fill={red} />
            <circle r="26" fill="none" stroke={light} strokeWidth="1.2" strokeDasharray="2 3" />
            <use href={`#aj-${k}`} fill={band} />
            <use href={`#aj-${k}`} fill="none" stroke={light} strokeWidth="1.4" transform="scale(0.62)" />
            <circle r="4" fill={light} />
          </g>
        );
      })}
      {range(8).map((i) => (
        <path key={i} d="M0 -9 L7 0 L0 9 L-7 0 Z" fill={light} transform={`translate(${250 + (i - 3.5) * 62} 66)`} />
      ))}
      <line x1="0" y1="106" x2="500" y2="106" stroke={light} strokeWidth="1.4" />
      {range(50).map((i) => (
        <circle key={i} cx={i * 10 + 5} cy="115" r="2.2" fill={i % 3 ? light : red} />
      ))}
    </g>
  );
  const Side = () => (
    <g>
      <rect x="0" y="124" width="46" height="452" fill={band} />
      <line x1="46" y1="124" x2="46" y2="576" stroke={light} strokeWidth="1.4" />
      {range(15).map((i) => (
        <g key={i} transform={`translate(23 ${144 + i * 30})`}>
          <path d="M0 -12 L12 0 L0 12 L-12 0 Z" fill={i % 2 ? red : light} />
          <path d="M0 -5 L5 0 L0 5 L-5 0 Z" fill={band} />
        </g>
      ))}
    </g>
  );
  return (
    <svg {...VB}>
      <defs>
        <path id={`aj-${k}`} d={star} />
      </defs>
      <Band />
      <g transform="translate(0 700) scale(1 -1)">
        <Band />
      </g>
      <Side />
      <g transform="translate(500 0) scale(-1 1)">
        <Side />
      </g>
      <rect x="52" y="130" width="396" height="440" fill="none" stroke={alpha(p.primary, 0.55)} strokeWidth="1" />
    </svg>
  );
}

/* ------------------------------------------------------------ phulkari */

function Phulkari({ p, k }) {
  const threads = ["#f77f00", "#d00070", "#ffbe0b", "#e63946", "#2a9d8f"].map((c) => mix(c, p.primary, 0.15));
  const diamond = (x, y, s) => `M${x} ${y - s} L${x + s} ${y} L${x} ${y + s} L${x - s} ${y} Z`;
  const fill = (i) => `url(#ph-${k}-${i % threads.length})`;
  const edge = [];
  for (let x = 22, i = 0; x <= 478; x += 26, i++) {
    edge.push(<path key={`t${i}`} d={diamond(x, 20, 11)} fill={fill(i)} />);
    edge.push(<path key={`b${i}`} d={diamond(x, 680, 11)} fill={fill(i + 2)} />);
  }
  for (let y = 48, i = 0; y <= 652; y += 26, i++) {
    edge.push(<path key={`l${i}`} d={diamond(20, y, 11)} fill={fill(i + 1)} />);
    edge.push(<path key={`r${i}`} d={diamond(480, y, 11)} fill={fill(i + 3)} />);
  }
  // A "bagh" flower: four stitched diamonds around a small centre.
  const Bagh = ({ x, y, s, o = 0 }) => (
    <g>
      {[[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy], i) => (
        <path key={i} d={diamond(x + dx * s, y + dy * s, s * 0.78)} fill={fill(i + o)} />
      ))}
      <path d={diamond(x, y, s * 0.42)} fill={fill(o + 4)} />
      <path d={diamond(x, y, s * 1.9)} fill="none" stroke={threads[(o + 2) % 5]} strokeWidth="1.2" strokeDasharray="3 3" />
    </g>
  );
  return (
    <svg {...VB}>
      <defs>
        {threads.map((c, i) => (
          <pattern key={i} id={`ph-${k}-${i}`} width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform={`rotate(${i % 2 ? 45 : -45})`}>
            <rect width="3.4" height="3.4" fill={c} />
            <line x1="0" y1="0" x2="0" y2="3.4" stroke={mix(c, "#ffffff", 0.35)} strokeWidth="1.3" />
          </pattern>
        ))}
      </defs>
      {edge}
      <rect x="40" y="40" width="420" height="620" fill="none" stroke={p.primary} strokeOpacity="0.5" strokeWidth="1.2" />
      {[[78, 78], [422, 78], [78, 622], [422, 622]].map(([x, y], i) => (
        <Bagh key={i} x={x} y={y} s={17} o={i} />
      ))}
      <Bagh x={250} y={64} s={18} o={1} />
      <Bagh x={250} y={636} s={18} o={3} />
      {[160, 340].map((x, i) => (
        <g key={x}>
          <path d={diamond(x, 60, 10)} fill={fill(i + 2)} />
          <path d={diamond(x, 640, 10)} fill={fill(i)} />
        </g>
      ))}
      {[250, 350, 450].map((y, i) => (
        <g key={y}>
          <path d={diamond(62, y, 12)} fill={fill(i + 1)} />
          <path d={diamond(438, y, 12)} fill={fill(i + 3)} />
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------ 3D paper art */

/** Top edge layer: straight across, then a row of scallops at height y. */
function scallops(y, n) {
  const w = 500 / n;
  let d = `M0 0 H500 V${y}`;
  for (let i = n - 1; i >= 0; i--) d += ` A ${r2(w / 2)} ${r2(w / 2.4)} 0 0 1 ${r2(i * w)} ${y}`;
  return d + " Z";
}

/** Bottom edge layer: a soft wave starting at height y. */
function hills(y, amp, n, phase = 0) {
  const w = 500 / n;
  let d = `M0 700 V${y}`;
  for (let i = 0; i < n; i++) {
    const up = (i + phase) % 2 ? amp : -amp;
    d += ` Q ${r2(i * w + w / 2)} ${r2(y + up)} ${r2((i + 1) * w)} ${y}`;
  }
  return d + " V700 Z";
}

function PaperFlower({ x, y, r, c, core, sh }) {
  return (
    <g transform={`translate(${x} ${y})`} filter={sh}>
      {range(6).map((i) => (
        <ellipse key={i} cx="0" cy={r2(-r * 0.6)} rx={r2(r * 0.38)} ry={r2(r * 0.62)} fill={c} transform={`rotate(${i * 60})`} />
      ))}
      <circle r={r2(r * 0.34)} fill={core} />
    </g>
  );
}

function Paper3d({ p, k }) {
  const sh = `url(#sh-${k})`;
  const top = [mix(p.primary, p.bg, 0.62), mix(p.primary, p.bg, 0.38), mix(p.primary, p.bg, 0.1)];
  const low = [mix(p.accent, p.bg, 0.6), mix(p.accent, p.primary, 0.3), mix(p.primary, "#000000", 0.08)];
  const petal = mix(p.accent, "#ffffff", 0.3);
  return (
    <svg {...VB}>
      <defs>
        <filter id={`sh-${k}`} x="-10%" y="-10%" width="120%" height="140%">
          <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#000000" floodOpacity={isDark(p.bg) ? 0.5 : 0.26} />
        </filter>
      </defs>
      <path d={scallops(122, 5)} fill={top[0]} filter={sh} />
      <path d={scallops(92, 7)} fill={top[1]} filter={sh} />
      <path d={scallops(58, 9)} fill={top[2]} filter={sh} />
      {/* hanging paper flowers */}
      {[[96, 0, 150, 14], [404, 0, 156, 14], [250, 0, 132, 12]].map(([x, , y, r], i) => (
        <g key={i}>
          <line x1={x} y1="60" x2={x} y2={y} stroke={p.primary} strokeWidth="1.2" />
          <PaperFlower x={x} y={y} r={r} c={petal} core={p.primary} sh={sh} />
        </g>
      ))}

      <path d={hills(562, 22, 3, 1)} fill={low[0]} filter={sh} />
      <path d={hills(604, 18, 4)} fill={low[1]} filter={sh} />
      <path d={hills(646, 14, 5, 1)} fill={low[2]} filter={sh} />
      <PaperFlower x={118} y={600} r={16} c={petal} core={p.primary} sh={sh} />
      <PaperFlower x={392} y={590} r={18} c={mix(p.primary, "#ffffff", 0.35)} core={p.accent} sh={sh} />
      <PaperFlower x={250} y={652} r={13} c={petal} core={p.primary} sh={sh} />

      {/* side leaves */}
      {[[30, 330, 1], [470, 380, -1]].map(([x, y, dir], i) => (
        <g key={i} filter={sh}>
          {range(4).map((j) => (
            <ellipse key={j} cx={x} cy={y + j * 26} rx="9" ry="18" fill={mix(top[1], p.accent, j * 0.15)} transform={`rotate(${dir * (j % 2 ? 28 : -28)} ${x} ${y + j * 26})`} />
          ))}
        </g>
      ))}
    </svg>
  );
}
