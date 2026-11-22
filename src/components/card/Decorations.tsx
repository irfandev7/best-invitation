import type { Palette, TemplateStyle } from "@/lib/types";
import { seeded } from "@/lib/utils";
import { CoupleScene, GoldRose, Hydrangea, Palace, Portrait, PressedFoil } from "./Illustrated";

/** Round so server and browser render identical numbers (avoids hydration mismatches). */
const r2 = (n: number) => Math.round(n * 100) / 100;

/* All decorations draw in a 500 x 700 viewBox that matches the card ratio. */

function Corner({ color, rotate }: { color: string; rotate: number }) {
  return (
    <g transform={`rotate(${rotate} 250 350)`}>
      <path
        d="M24 110 C24 60 60 24 110 24 M24 80 C34 50 50 34 80 24 M40 40 C70 40 90 60 90 90 C70 90 50 80 40 60 Z M24 24 m8 0 a8 8 0 1 0 0.01 0"
        fill="none"
        stroke={color}
        strokeWidth="2"
      />
      <circle cx="40" cy="40" r="5" fill={color} />
      <path d="M110 24 q20 -2 30 8 q-14 2 -30 -8z M24 110 q-2 20 8 30 q2 -14 -8 -30z" fill={color} />
    </g>
  );
}

function Flower({ x, y, r, petal, center, rot = 0 }: { x: number; y: number; r: number; petal: string; center: string; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {Array.from({ length: 6 }).map((_, i) => (
        <ellipse key={i} cx="0" cy={-r * 0.6} rx={r * 0.42} ry={r * 0.7} fill={petal} opacity="0.92" transform={`rotate(${i * 60})`} />
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <ellipse key={"i" + i} cx="0" cy={-r * 0.35} rx={r * 0.22} ry={r * 0.4} fill={center} opacity="0.35" transform={`rotate(${i * 60 + 30})`} />
      ))}
      <circle r={r * 0.25} fill={center} />
    </g>
  );
}

function Leaf({ x, y, s, rot, color }: { x: number; y: number; s: number; rot: number; color: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
      d="M0 0 C10 -18 30 -22 44 -20 C40 -6 22 6 0 0 Z M0 0 L40 -19"
      fill={color}
      stroke={color}
      strokeWidth="0.6"
      opacity="0.9"
    />
  );
}

function Branch({ color, flip, y }: { color: string; flip?: boolean; y: number }) {
  const leaves = Array.from({ length: 9 });
  return (
    <g transform={flip ? `translate(500 0) scale(-1 1)` : undefined}>
      <path d={`M-10 ${y} C 80 ${y - 40}, 160 ${y - 20}, 230 ${y - 70}`} stroke={color} strokeWidth="2.2" fill="none" />
      {leaves.map((_, i) => {
        const t = i / leaves.length;
        const x = -10 + t * 240;
        const yy = r2(y - 10 - t * 55 + Math.sin(t * 6) * 6);
        return (
          <g key={i}>
            <Leaf x={x} y={yy} s={0.9 - t * 0.3} rot={-40 - i * 4} color={color} />
            <Leaf x={x + 6} y={yy + 2} s={0.8 - t * 0.3} rot={60 + i * 3} color={color} />
          </g>
        );
      })}
    </g>
  );
}

function Balloon({ x, y, c, s = 1 }: { x: number; y: number; c: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 42 q6 30 -4 60 q-8 25 4 50" stroke={c} strokeWidth="1.2" fill="none" opacity="0.7" />
      <ellipse cx="0" cy="0" rx="26" ry="32" fill={c} />
      <ellipse cx="-9" cy="-12" rx="6" ry="10" fill="#fff" opacity="0.45" />
      <path d="M-4 31 L4 31 L0 38 Z" fill={c} />
    </g>
  );
}

export function Decorations({ style, p, seed = 7, photo }: { style: TemplateStyle; p: Palette; seed?: number; photo?: string }) {
  const rnd = seeded(seed * 9973 + style.length * 31);

  switch (style) {
    case "hydrangea":
      return <Hydrangea p={p} seed={seed} />;
    case "palace":
      return <Palace p={p} seed={seed} />;
    case "goldrose":
      return <GoldRose p={p} />;
    case "portrait":
      return <Portrait p={p} seed={seed} photo={photo} />;
    case "couple":
      return <CoupleScene p={p} seed={seed} />;
    case "pressed":
      return <PressedFoil p={p} seed={seed} />;
    case "royal":
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <defs>
            <pattern id={`dots-${seed}`} width="22" height="22" patternUnits="userSpaceOnUse">
              <circle cx="11" cy="11" r="1.1" fill={p.primary} opacity="0.25" />
            </pattern>
          </defs>
          <rect width="500" height="700" fill={`url(#dots-${seed})`} />
          <rect x="14" y="14" width="472" height="672" fill="none" stroke={p.primary} strokeWidth="2.5" />
          <rect x="22" y="22" width="456" height="656" fill="none" stroke={p.primary} strokeWidth="0.8" />
          <Corner color={p.primary} rotate={0} />
          <g transform="translate(500 0) scale(-1 1)"><Corner color={p.primary} rotate={0} /></g>
          <g transform="translate(0 700) scale(1 -1)"><Corner color={p.primary} rotate={0} /></g>
          <g transform="translate(500 700) scale(-1 -1)"><Corner color={p.primary} rotate={0} /></g>
          <path d="M190 30 q60 26 120 0" stroke={p.primary} fill="none" strokeWidth="1.5" />
          <path d="M190 670 q60 -26 120 0" stroke={p.primary} fill="none" strokeWidth="1.5" />
        </svg>
      );

    case "floral": {
      const petal = p.accent;
      const center = p.primary;
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <defs>
            <filter id={`blur-${seed}`}><feGaussianBlur stdDeviation="22" /></filter>
          </defs>
          <circle cx="40" cy="40" r="110" fill={p.bg2} filter={`url(#blur-${seed})`} />
          <circle cx="470" cy="660" r="130" fill={p.bg2} filter={`url(#blur-${seed})`} />
          <circle cx="480" cy="120" r="60" fill={p.accent} opacity="0.25" filter={`url(#blur-${seed})`} />
          <g>
            <Leaf x={70} y={110} s={1.4} rot={20} color={p.primary} />
            <Leaf x={120} y={40} s={1.2} rot={-10} color={p.primary} />
            <Flower x={45} y={45} r={42} petal={petal} center={center} />
            <Flower x={115} y={30} r={24} petal={center} center={petal} rot={20} />
            <Flower x={30} y={125} r={22} petal={center} center={petal} rot={10} />
          </g>
          <g transform="translate(500 700) rotate(180)">
            <Leaf x={70} y={110} s={1.4} rot={20} color={p.primary} />
            <Leaf x={120} y={40} s={1.2} rot={-10} color={p.primary} />
            <Flower x={50} y={50} r={48} petal={petal} center={center} />
            <Flower x={125} y={32} r={26} petal={center} center={petal} rot={20} />
            <Flower x={32} y={135} r={24} petal={center} center={petal} rot={10} />
          </g>
          <rect x="26" y="26" width="448" height="648" rx="16" fill="none" stroke={p.primary} strokeOpacity="0.35" strokeWidth="1.2" />
        </svg>
      );
    }

    case "arch":
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <defs>
            <pattern id={`jaali-${seed}`} width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" fill="none" stroke={p.primary} strokeWidth="0.8" opacity="0.35" />
            </pattern>
            <clipPath id={`archclip-${seed}`}>
              <path d="M40 690 L40 250 C40 150 130 120 180 95 C220 75 240 50 250 20 C260 50 280 75 320 95 C370 120 460 150 460 250 L460 690 Z" />
            </clipPath>
          </defs>
          <rect width="500" height="700" fill={`url(#jaali-${seed})`} />
          <g clipPath={`url(#archclip-${seed})`}>
            <rect width="500" height="700" fill={p.bg} />
            <rect width="500" height="700" fill={p.bg2} opacity="0.35" />
          </g>
          <path d="M40 690 L40 250 C40 150 130 120 180 95 C220 75 240 50 250 20 C260 50 280 75 320 95 C370 120 460 150 460 250 L460 690" fill="none" stroke={p.primary} strokeWidth="3" />
          <path d="M56 690 L56 256 C56 165 140 136 188 110 C224 92 242 72 250 46 C258 72 276 92 312 110 C360 136 444 165 444 256 L444 690" fill="none" stroke={p.primary} strokeWidth="1" />
          {[110, 390].map((x) => (
            <g key={x}>
              <line x1={x} y1="0" x2={x} y2="95" stroke={p.primary} strokeWidth="1" />
              <path d={`M${x - 11} 95 L${x + 11} 95 L${x + 7} 126 L${x - 7} 126 Z`} fill={p.primary} opacity="0.9" />
              <circle cx={x} cy="111" r="3.5" fill={p.accent} />
              <path d={`M${x - 7} 126 L${x} 138 L${x + 7} 126`} fill={p.primary} />
            </g>
          ))}
          <circle cx="250" cy="20" r="6" fill={p.primary} />
        </svg>
      );

    case "minimal":
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <rect x="30" y="30" width="440" height="640" fill="none" stroke={p.accent} strokeWidth="1" />
          <line x1="230" y1="30" x2="270" y2="30" stroke={p.bg} strokeWidth="4" />
          <circle cx="250" cy="30" r="4" fill={p.accent} />
          <line x1="230" y1="670" x2="270" y2="670" stroke={p.bg} strokeWidth="4" />
          <circle cx="250" cy="670" r="4" fill={p.accent} />
        </svg>
      );

    case "celestial": {
      const stars = Array.from({ length: 70 }).map(() => ({ x: rnd() * 500, y: rnd() * 700, r: rnd() * 1.8 + 0.3, o: rnd() * 0.7 + 0.3 }));
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <defs>
            <radialGradient id={`glow-${seed}`} cx="0.8" cy="0.12" r="0.5">
              <stop offset="0" stopColor={p.accent} stopOpacity="0.35" />
              <stop offset="1" stopColor={p.accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="500" height="700" fill={`url(#glow-${seed})`} />
          {stars.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={i % 5 === 0 ? p.accent : p.text} opacity={s.o} className={i % 4 === 0 ? "twinkle" : undefined} style={{ animationDelay: `${(i % 7) * 0.4}s` }} />
          ))}
          <g transform="translate(400 90)">
            <circle r="38" fill={p.accent} />
            <circle r="34" cx="14" cy="-8" fill={p.bg} />
          </g>
          {[[80, 120], [440, 520], [60, 600]].map(([x, y], i) => (
            <path key={i} transform={`translate(${x} ${y}) scale(${0.8 + i * 0.2})`} d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5Z" fill={p.accent} />
          ))}
          <rect x="22" y="22" width="456" height="656" rx="230" ry="230" fill="none" stroke={p.primary} strokeOpacity="0.5" strokeWidth="1.2" />
        </svg>
      );
    }

    case "playful": {
      const colors = [p.primary, p.accent, p.bg2, "#ffd166", "#8ecae6"];
      const confetti = Array.from({ length: 46 }).map(() => ({
        x: rnd() * 500, y: rnd() * 700, w: rnd() * 10 + 4, h: rnd() * 5 + 3, r: rnd() * 360, c: colors[Math.floor(rnd() * colors.length)], circle: rnd() > 0.6,
      })).filter((c) => !(c.x > 90 && c.x < 410 && c.y > 170 && c.y < 560));
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          {confetti.map((c, i) =>
            c.circle ? <circle key={i} cx={c.x} cy={c.y} r={c.w / 2.5} fill={c.c} /> : <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} rx="1.5" fill={c.c} transform={`rotate(${c.r} ${c.x} ${c.y})`} />,
          )}
          <g className="float-slow"><Balloon x={60} y={90} c={p.primary} /></g>
          <g className="float-slow" style={{ animationDelay: "1s" }}><Balloon x={110} y={70} c={p.accent} s={0.8} /></g>
          <g className="float-slow" style={{ animationDelay: "0.5s" }}><Balloon x={440} y={95} c={p.accent} /></g>
          <g className="float-slow" style={{ animationDelay: "1.5s" }}><Balloon x={392} y={70} c="#ffd166" s={0.75} /></g>
          <path d="M0 0 L500 0 L500 14 Q470 34 440 14 Q410 34 380 14 Q350 34 320 14 Q290 34 260 14 Q230 34 200 14 Q170 34 140 14 Q110 34 80 14 Q50 34 20 14 Q10 24 0 14Z" fill={p.primary} opacity="0.9" />
        </svg>
      );
    }

    case "modern":
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <path d="M0 0 L500 0 L500 120 L0 220 Z" fill={p.bg2} />
          <path d="M0 220 L500 120 L500 128 L0 228 Z" fill={p.primary} />
          <path d="M0 700 L500 700 L500 610 L0 660 Z" fill={p.bg2} />
          <circle cx="430" cy="70" r="90" fill="none" stroke={p.primary} strokeWidth="1.5" opacity="0.6" />
          <circle cx="430" cy="70" r="60" fill="none" stroke={p.accent} strokeWidth="1" opacity="0.6" />
          <rect x="34" y="36" width="60" height="4" fill={p.primary} />
          <rect x="34" y="46" width="30" height="4" fill={p.accent} />
          {Array.from({ length: 5 }).map((_, i) => (
            <circle key={i} cx={40 + i * 14} cy={640 - i * 2} r="3" fill={p.primary} />
          ))}
        </svg>
      );

    case "botanical":
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <Branch color={p.primary} y={90} />
          <Branch color={p.accent} y={70} flip />
          <g transform="translate(0 700) scale(1 -1)">
            <Branch color={p.accent} y={90} />
            <Branch color={p.primary} y={70} flip />
          </g>
          <rect x="32" y="32" width="436" height="636" rx="6" fill="none" stroke={p.primary} strokeOpacity="0.3" />
        </svg>
      );

    case "deco": {
      const rays = Array.from({ length: 19 });
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          {/* sunburst fans */}
          {[0, 1].map((flip) => (
            <g key={flip} transform={flip ? "translate(0 700) scale(1 -1)" : undefined}>
              {rays.map((_, i) => {
                const a = Math.PI * (0.08 + (0.84 * i) / (rays.length - 1));
                return <line key={i} x1="250" y1="22" x2={r2(250 - Math.cos(a) * 190)} y2={r2(22 + Math.sin(a) * 120)} stroke={p.primary} strokeWidth="0.8" opacity="0.55" />;
              })}
              <path d="M150 22 A100 70 0 0 0 350 22" fill="none" stroke={p.primary} strokeWidth="1.4" />
              <path d="M190 22 A60 42 0 0 0 310 22" fill={p.bg2} stroke={p.primary} strokeWidth="1.4" />
              <path d="M225 22 A25 18 0 0 0 275 22" fill={p.primary} />
            </g>
          ))}
          {/* stepped frame */}
          <path
            d="M18 60 L18 18 L60 18 M440 18 L482 18 L482 60 M482 640 L482 682 L440 682 M60 682 L18 682 L18 640"
            fill="none" stroke={p.primary} strokeWidth="3"
          />
          <path
            d="M30 80 L30 50 L50 50 L50 30 L80 30 M420 30 L450 30 L450 50 L470 50 L470 80 M470 620 L470 650 L450 650 L450 670 L420 670 M80 670 L50 670 L50 650 L30 650 L30 620"
            fill="none" stroke={p.primary} strokeWidth="1.4"
          />
          {[30, 470].map((x) => (
            <g key={x}>
              <line x1={x} y1="100" x2={x} y2="600" stroke={p.primary} strokeWidth="1.4" />
              <line x1={x + (x < 250 ? 8 : -8)} y1="130" x2={x + (x < 250 ? 8 : -8)} y2="570" stroke={p.primary} strokeWidth="0.7" />
              <path d={`M${x} 340 l${x < 250 ? 12 : -12} 10 l${x < 250 ? -12 : 12} 10 l${x < 250 ? 12 : -12} 10 l${x < 250 ? -12 : 12} 10`} fill="none" stroke={p.primary} strokeWidth="1.2" />
            </g>
          ))}
          {[[60, 60], [440, 60], [60, 640], [440, 640]].map(([x, y], i) => (
            <path key={i} transform={`translate(${x} ${y})`} d="M0 -9 L9 0 L0 9 L-9 0 Z" fill={p.primary} />
          ))}
        </svg>
      );
    }

    case "mandala": {
      const Mandala = ({ cx, cy, r }: { cx: number; cy: number; r: number }) => (
        <g transform={`translate(${cx} ${cy})`} opacity="0.85">
          {[1, 2, 3, 4, 5].map((k) => {
            const rk = (r * k) / 5;
            const n = 6 + k * 4;
            return (
              <g key={k}>
                <circle r={rk} fill="none" stroke={k % 2 ? p.primary : p.accent} strokeWidth="0.9" />
                {Array.from({ length: n }).map((_, i) => (
                  <ellipse
                    key={i}
                    cx="0"
                    cy={-(rk - r / 10)}
                    rx={r / (12 + k)}
                    ry={r / 11}
                    fill={k % 2 ? p.accent : "none"}
                    fillOpacity={k % 2 ? 0.35 : 0}
                    stroke={k % 2 ? p.primary : p.accent}
                    strokeWidth="0.8"
                    transform={`rotate(${(360 / n) * i + (k % 2 ? 0 : 180 / n)})`}
                  />
                ))}
              </g>
            );
          })}
          <circle r={r / 9} fill={p.primary} />
          <circle r={r / 18} fill={p.accent} />
        </g>
      );
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <g opacity="0.75">
            <Mandala cx={250} cy={-20} r={150} />
            <Mandala cx={250} cy={720} r={150} />
          </g>
          <Mandala cx={-20} cy={350} r={70} />
          <Mandala cx={520} cy={350} r={70} />
          {Array.from({ length: 40 }).map((_, i) => (
            <g key={i}>
              <circle cx={16} cy={20 + i * 17} r="1.6" fill={p.primary} opacity="0.6" />
              <circle cx={484} cy={20 + i * 17} r="1.6" fill={p.primary} opacity="0.6" />
            </g>
          ))}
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
      const dots = Array.from({ length: 30 }).map(() => ({ x: rnd() * 500, y: rnd() < 0.5 ? rnd() * 200 : 500 + rnd() * 200, r: rnd() * 3 + 0.8 }));
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <defs>
            <filter id={`wc-${seed}`} x="-50%" y="-50%" width="200%" height="200%">
              <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="3" seed={seed} />
              <feDisplacementMap in="SourceGraphic" scale="55" />
              <feGaussianBlur stdDeviation="9" />
            </filter>
          </defs>
          <g filter={`url(#wc-${seed})`}>
            {blobs.map((b, i) => (
              <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={b.c} opacity={b.o} />
            ))}
          </g>
          {dots.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={i % 2 ? p.primary : p.accent} opacity="0.35" />
          ))}
          <rect x="36" y="36" width="428" height="628" fill="none" stroke={p.primary} strokeWidth="1" opacity="0.5" />
          <rect x="44" y="44" width="412" height="612" fill="none" stroke={p.primary} strokeWidth="0.5" opacity="0.35" />
        </svg>
      );
    }

    case "garland": {
      // Marigold swags across the top, fairy lights below, little diyas at the bottom.
      const swag = (x0: number, x1: number, sag: number, y = 6) => {
        const pts: [number, number][] = [];
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          pts.push([r2(x0 + (x1 - x0) * t), r2(y + Math.sin(Math.PI * t) * sag)]);
        }
        return pts;
      };
      const flowerColors = [p.primary, p.accent, "#ff9f1c"];
      const swags = [swag(-10, 170, 60), swag(165, 335, 70), swag(330, 510, 60)];
      const lights = swag(-10, 510, 110, 30);
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <defs>
            <filter id={`glow-g-${seed}`} x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </defs>
          <path d={`M${lights.map(([x, y]) => `${x} ${y}`).join(" L")}`} fill="none" stroke={p.text} strokeOpacity="0.35" strokeWidth="0.8" />
          {lights.filter((_, i) => i % 1 === 0).map(([x, y], i) => (
            <g key={"l" + i} className={i % 3 === 0 ? "twinkle" : undefined} style={{ animationDelay: `${(i % 5) * 0.3}s` }}>
              <circle cx={x} cy={y + 6} r="7" fill="#ffd56b" opacity="0.55" filter={`url(#glow-g-${seed})`} />
              <circle cx={x} cy={y + 6} r="2.6" fill="#fff3c4" />
            </g>
          ))}
          {swags.map((s, k) => (
            <g key={k}>
              {s.map(([x, y], i) => (
                <g key={i}>
                  <circle cx={x} cy={y} r="10" fill={flowerColors[(i + k) % 3]} />
                  <circle cx={x} cy={y} r="5.5" fill={flowerColors[(i + k + 1) % 3]} opacity="0.8" />
                  <circle cx={x} cy={y} r="2" fill="#fff" opacity="0.5" />
                </g>
              ))}
            </g>
          ))}
          {[165, 335].map((x) => (
            <g key={x}>
              <line x1={x} y1="6" x2={x} y2="80" stroke={p.primary} strokeWidth="1" />
              {[22, 38, 54, 70].map((y, i) => (
                <circle key={y} cx={x} cy={y} r={6 - i * 0.4} fill={flowerColors[i % 3]} />
              ))}
              <path d={`M${x - 4} 80 L${x + 4} 80 L${x} 94 Z`} fill={p.primary} />
            </g>
          ))}
          {[110, 250, 390].map((x, i) => (
            <g key={x} transform={`translate(${x} 668)`}>
              <ellipse cx="0" cy="-30" rx="9" ry="14" fill="#ffd56b" opacity="0.6" filter={`url(#glow-g-${seed})`} />
              <path d="M0 -40 C6 -30 5 -22 0 -18 C-5 -22 -6 -30 0 -40Z" fill="#ffb703" className={i === 1 ? "twinkle" : undefined} />
              <path d="M-24 -16 Q0 10 24 -16 Z" fill={p.primary} />
              <path d="M-24 -16 L24 -16" stroke={p.accent} strokeWidth="2" />
            </g>
          ))}
          <rect x="22" y="22" width="456" height="656" fill="none" stroke={p.primary} strokeOpacity="0.4" strokeWidth="1" />
        </svg>
      );
    }
    case "jaali": {
      // Islamic geometric lattice bands (8-point stars) top & bottom, framed by a pointed arch.
      const Star = ({ x, y, s, fill }: { x: number; y: number; s: number; fill?: boolean }) => (
        <g transform={`translate(${x} ${y})`}>
          <rect x={-s} y={-s} width={s * 2} height={s * 2} fill={fill ? p.primary : "none"} fillOpacity={fill ? 0.18 : 0} stroke={p.primary} strokeWidth="1" />
          <rect x={-s} y={-s} width={s * 2} height={s * 2} transform="rotate(45)" fill="none" stroke={p.primary} strokeWidth="1" />
          <circle r={s * 0.35} fill={p.accent} opacity="0.8" />
        </g>
      );
      const band = (y0: number) =>
        Array.from({ length: 3 }).flatMap((_, row) =>
          Array.from({ length: 9 }).map((_, i) => {
            const x = 30 + i * 55 + (row % 2 ? 27.5 : 0);
            return x < 490 ? <Star key={`${y0}-${row}-${i}`} x={x} y={y0 + row * 34} s={12} fill={(i + row) % 2 === 0} /> : null;
          }),
        );
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          <defs>
            <clipPath id={`jt-${seed}`}><path d="M0 0 H500 V150 H340 Q250 70 160 150 H0 Z" /></clipPath>
            <clipPath id={`jb-${seed}`}><path d="M0 700 H500 V590 H0 Z" /></clipPath>
          </defs>
          <g clipPath={`url(#jt-${seed})`}>{band(28)}</g>
          <g clipPath={`url(#jb-${seed})`}>{band(612)}</g>
          <path d="M14 150 H160 Q250 70 340 150 H486" fill="none" stroke={p.primary} strokeWidth="2" />
          <path d="M14 160 H164 Q250 86 336 160 H486" fill="none" stroke={p.primary} strokeWidth="0.8" />
          <path d="M14 590 H486 M14 582 H486" stroke={p.primary} strokeWidth="1" />
          <rect x="14" y="14" width="472" height="672" fill="none" stroke={p.primary} strokeWidth="2.5" />
          {[40, 460].map((x) => (
            <g key={x}>
              <line x1={x} y1="175" x2={x} y2="570" stroke={p.primary} strokeWidth="0.8" />
              {Array.from({ length: 8 }).map((_, i) => (
                <path key={i} transform={`translate(${x} ${200 + i * 50})`} d="M0 -7 L7 0 L0 7 L-7 0 Z" fill={p.primary} opacity="0.75" />
              ))}
            </g>
          ))}
        </svg>
      );
    }

    case "bunting": {
      // Party bunting along two swags, confetti around the edges and a wavy ribbon at the bottom.
      const colors = [p.primary, p.accent, p.bg2, "#ffd166", "#8ecae6", "#f28482"];
      const flags = (y0: number, sag: number, x0: number, x1: number, n: number, off: number) =>
        Array.from({ length: n }).map((_, i) => {
          const t = (i + 0.5) / n;
          const x = x0 + (x1 - x0) * t;
          const y = y0 + Math.sin(Math.PI * t) * sag;
          const ang = Math.cos(Math.PI * t) * -12;
          return <path key={`${y0}-${i}`} transform={`translate(${r2(x)} ${r2(y)}) rotate(${r2(ang)})`} d="M-13 0 H13 L0 26 Z" fill={colors[(i + off) % colors.length]} />;
        });
      const bits = Array.from({ length: 60 })
        .map(() => ({ x: rnd() * 500, y: rnd() * 700, r: rnd() * 360, s: rnd() * 5 + 2.5, c: colors[Math.floor(rnd() * colors.length)], k: Math.floor(rnd() * 3) }))
        .filter((b) => !(b.x > 70 && b.x < 430 && b.y > 150 && b.y < 600));
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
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
          <path d="M0 655 Q62 630 125 655 T250 655 T375 655 T500 655 V700 H0 Z" fill={p.primary} opacity="0.9" />
          <path d="M0 668 Q62 643 125 668 T250 668 T375 668 T500 668" fill="none" stroke={p.accent} strokeWidth="2" />
        </svg>
      );
    }
    case "winter": {
      // Snowflakes drifting around a frame, pine branches with berries top & bottom.
      const Flake = ({ x, y, s, o }: { x: number; y: number; s: number; o: number }) => (
        <g transform={`translate(${x} ${y}) scale(${s})`} stroke={p.accent} strokeWidth={1.2 / s} strokeLinecap="round" opacity={o}>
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
        .filter((f) => !(f.x > 80 && f.x < 420 && f.y > 150 && f.y < 560));
      const Pine = ({ flip }: { flip?: boolean }) => (
        <g transform={flip ? "translate(500 0) scale(-1 1)" : undefined}>
          <path d="M-10 40 C 70 70 150 60 230 30" stroke={p.primary} strokeWidth="2.4" fill="none" />
          {Array.from({ length: 22 }).map((_, i) => {
            const t = i / 21;
            const x = r2(-10 + t * 240);
            const y = r2(40 + Math.sin(t * Math.PI) * 26 - t * 10);
            return <path key={i} d={`M${x} ${y} l${i % 2 ? 9 : -6} ${i % 2 ? 22 : 20} M${x} ${y} l${i % 2 ? -4 : 10} ${i % 2 ? 24 : 18}`} stroke={p.primary} strokeWidth="1.6" opacity="0.9" />;
          })}
          {[[60, 70], [72, 76], [150, 72], [162, 66]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="5" fill="#c1121f" stroke={p.bg} strokeWidth="1" />
          ))}
        </g>
      );
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          {flakes.map((f, i) => <Flake key={i} {...f} />)}
          <Pine />
          <Pine flip />
          <g transform="translate(0 700) scale(1 -1)">
            <Pine />
            <Pine flip />
          </g>
          <rect x="24" y="24" width="452" height="652" rx="10" fill="none" stroke={p.primary} strokeWidth="1.4" strokeDasharray="2 6" strokeLinecap="round" />
          <path d="M250 108 l4 9 l10 1 l-8 6 l3 10 l-9 -5 l-9 5 l3 -10 l-8 -6 l10 -1 Z" fill={p.accent} />
        </svg>
      );
    }

    case "fireworks": {
      // Firework bursts in the corners with twinkling sparkles.
      const burst = (cx: number, cy: number, rad: number, c: string, n: number) => (
        <g transform={`translate(${cx} ${cy})`}>
          {Array.from({ length: n }).map((_, i) => {
            const a = (Math.PI * 2 * i) / n;
            const x1 = r2(Math.cos(a) * rad * 0.25), y1 = r2(Math.sin(a) * rad * 0.25);
            const x2 = r2(Math.cos(a) * rad), y2 = r2(Math.sin(a) * rad);
            return (
              <g key={i}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth="2" strokeLinecap="round" />
                <circle cx={r2(x2 * 1.12)} cy={r2(y2 * 1.12)} r="2.4" fill={c} />
              </g>
            );
          })}
          <circle r={rad * 0.12} fill={c} />
        </g>
      );
      const colors = [p.primary, p.accent, "#ff6b9d", "#8ecae6", "#ffd166"];
      const sparkles = Array.from({ length: 40 })
        .map(() => ({ x: r2(rnd() * 500), y: r2(rnd() * 700), s: r2(rnd() * 0.8 + 0.3), c: colors[Math.floor(rnd() * colors.length)] }))
        .filter((b) => !(b.x > 80 && b.x < 420 && b.y > 160 && b.y < 600));
      return (
        <svg viewBox="0 0 500 700" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          {sparkles.map((b, i) => (
            <path key={i} transform={`translate(${b.x} ${b.y}) scale(${b.s})`} d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2 Z" fill={b.c} opacity="0.85" />
          ))}
          {burst(95, 95, 70, colors[0], 16)}
          {burst(400, 70, 52, colors[1], 14)}
          {burst(270, 40, 30, colors[2], 12)}
          {burst(430, 620, 60, colors[3], 16)}
          {burst(70, 640, 40, colors[4], 12)}
          <path d="M95 165 C 92 230 100 300 96 360" stroke={colors[0]} strokeWidth="1" strokeDasharray="2 5" fill="none" opacity="0.6" />
          <path d="M400 122 C 404 200 398 260 402 330" stroke={colors[1]} strokeWidth="1" strokeDasharray="2 5" fill="none" opacity="0.6" />
        </svg>
      );
    }
  }
}
