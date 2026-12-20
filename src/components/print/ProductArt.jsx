import { artOf, PALETTES } from "@/lib/printArt";
import { MEDIA_TYPES, mediaUrl } from "@/lib/printMedia";

/**
 * Product picture: an uploaded photo, otherwise the product's drawn design (shape × colours × pattern).
 * Plain SVG with no ids, so it renders the same on the server and in the browser.
 */
export function ProductArt({ product, className = "", compact = false }) {
  const m = product.media;
  if (m?.id) return <UploadedDesign m={m} name={product.name} className={className} compact={compact} />;
  if (product.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={product.image} alt={product.name} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  }
  const art = artOf(product);
  const P = PALETTES[art.palette];
  const Shape = SHAPES[art.shape] ?? Flat;
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className={`h-full w-full ${className}`} role="img" aria-label={product.name}>
      <rect width="400" height="300" fill={P.bg} />
      <circle cx="330" cy="40" r="90" fill={P.base} opacity="0.06" />
      <circle cx="50" cy="280" r="70" fill={P.foil} opacity="0.08" />
      <ellipse cx="200" cy="268" rx="135" ry="13" fill="#000" opacity="0.09" />
      <Shape P={P} motif={art.motif} />
    </svg>
  );
}

const f = (n) => Math.round(n * 10) / 10;

/** A printed pattern inside a w × h box (local coordinates). */
function Motif({ kind, w, h, c, sw = 1.6 }) {
  const m = Math.min(w, h);
  switch (kind) {
    case "mughal": {
      const arch = (s) => {
        const x1 = w / 2 - (w * s) / 2;
        const x2 = w / 2 + (w * s) / 2;
        const top = h * (0.5 - s * 0.42);
        return `M${f(x1)} ${f(h * 0.9)}V${f(h * 0.5)}Q${f(x1)} ${f(top + h * 0.12)} ${f(w / 2)} ${f(top)}Q${f(x2)} ${f(top + h * 0.12)} ${f(x2)} ${f(h * 0.5)}V${f(h * 0.9)}`;
      };
      return (
        <g fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round">
          <path d={arch(0.62)} />
          <path d={arch(0.44)} opacity="0.7" />
          <circle cx={f(w / 2)} cy={f(h * 0.5 - 0.62 * 0.42 * h - m * 0.05)} r={f(m * 0.025)} fill={c} />
          <path d={`M${f(w * 0.12)} ${f(h * 0.9)}H${f(w * 0.88)}`} />
        </g>
      );
    }
    case "floral": {
      const r = m * 0.2;
      const flower = (cx, cy, rr, o = 1) => (
        <g opacity={o}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <ellipse key={a} cx={f(cx + rr * 0.55)} cy={f(cy)} rx={f(rr * 0.42)} ry={f(rr * 0.17)} transform={`rotate(${a} ${f(cx)} ${f(cy)})`} fill={c} opacity="0.85" />
          ))}
          <circle cx={f(cx)} cy={f(cy)} r={f(rr * 0.2)} fill={c} />
        </g>
      );
      return (
        <g>
          {flower(w / 2, h / 2, r)}
          {flower(w * 0.16, h * 0.14, r * 0.45, 0.7)}
          {flower(w * 0.84, h * 0.14, r * 0.45, 0.7)}
          {flower(w * 0.16, h * 0.86, r * 0.45, 0.7)}
          {flower(w * 0.84, h * 0.86, r * 0.45, 0.7)}
        </g>
      );
    }
    case "geometric": {
      const cols = 4;
      const rows = Math.max(2, Math.round((h / w) * 4));
      const d = Math.min(w / cols, h / rows) * 0.36;
      const items = [];
      for (let i = 0; i < cols; i++)
        for (let j = 0; j < rows; j++) {
          const x = (w / cols) * (i + 0.5);
          const y = (h / rows) * (j + 0.5);
          items.push(<path key={`${i}-${j}`} d={`M${f(x)} ${f(y - d)}L${f(x + d)} ${f(y)}L${f(x)} ${f(y + d)}L${f(x - d)} ${f(y)}Z`} />);
        }
      return <g fill="none" stroke={c} strokeWidth={sw}>{items}</g>;
    }
    case "jaali": {
      const cols = 6;
      const rows = Math.max(3, Math.round((h / w) * 6));
      const items = [];
      for (let i = 0; i < cols; i++)
        for (let j = 0; j < rows; j++)
          items.push(<circle key={`${i}-${j}`} cx={f((w / cols) * (i + 0.5))} cy={f((h / rows) * (j + 0.5))} r={f(Math.min(w / cols, h / rows) * ((i + j) % 2 ? 0.14 : 0.26))} />);
      return (
        <g fill={c}>
          {items}
          <rect x="1" y="1" width={f(w - 2)} height={f(h - 2)} fill="none" stroke={c} strokeWidth={sw} />
        </g>
      );
    }
    case "paisley": {
      const s = m / 60;
      const p = "M0 0c8-16 32-14 32 6c0 18-22 30-40 26c14-6 18-16 8-32z";
      return (
        <g fill="none" stroke={c} strokeWidth={sw}>
          <path d={p} transform={`translate(${f(w * 0.36)} ${f(h * 0.4)}) scale(${f(s)})`} strokeWidth={f(sw / s)} />
          <path d={p} transform={`translate(${f(w * 0.64)} ${f(h * 0.62)}) scale(${f(-s)})`} strokeWidth={f(sw / s)} />
          <circle cx={f(w * 0.5)} cy={f(h * 0.5)} r={f(m * 0.04)} fill={c} stroke="none" />
          <path d={`M${f(w * 0.12)} ${f(h * 0.12)}H${f(w * 0.88)}M${f(w * 0.12)} ${f(h * 0.88)}H${f(w * 0.88)}`} />
        </g>
      );
    }
    case "vine": {
      const leaves = [0.14, 0.3, 0.46, 0.62, 0.78];
      return (
        <g>
          <path d={`M${f(w * 0.06)} ${f(h * 0.5)}Q${f(w * 0.28)} ${f(h * 0.2)} ${f(w * 0.5)} ${f(h * 0.5)}T${f(w * 0.94)} ${f(h * 0.5)}`} fill="none" stroke={c} strokeWidth={sw} />
          {leaves.map((t, i) => {
            const cx = f(w * t + w * 0.04);
            const cy = f(h * 0.5 + (i % 2 ? 1 : -1) * h * 0.12);
            return <ellipse key={t} cx={cx} cy={cy} rx={f(m * 0.08)} ry={f(m * 0.03)} transform={`rotate(${i % 2 ? 30 : -30} ${cx} ${cy})`} fill={c} />;
          })}
        </g>
      );
    }
    default:
      return (
        <g fill="none" stroke={c} strokeWidth={sw}>
          <rect x={f(w * 0.08)} y={f(h * 0.08)} width={f(w * 0.84)} height={f(h * 0.84)} />
          <rect x={f(w * 0.13)} y={f(h * 0.13)} width={f(w * 0.74)} height={f(h * 0.74)} opacity="0.6" />
          <path d={`M${f(w * 0.38)} ${f(h * 0.5)}H${f(w * 0.62)}`} />
        </g>
      );
  }
}

/** Lines that read as printed names / details. */
function TextLines({ x, y, w, c, rows = [0.8, 0.45, 0.9, 0.6] }) {
  return (
    <g fill={c}>
      {rows.map((r, i) => (
        <rect key={i} x={f(x + (w * (1 - r)) / 2)} y={f(y + i * 11)} width={f(w * r)} height={i % 2 ? 3 : 5} rx="1.5" opacity={i % 2 ? 0.6 : 0.9} />
      ))}
    </g>
  );
}

// ---------- cards ----------

function Flat({ P, motif }) {
  return (
    <>
      <g transform="translate(58 122) rotate(-8)">
        <rect width="190" height="125" rx="6" fill={P.dark} />
        <path d="M0 0L95 68L190 0" fill="none" stroke={P.base} strokeWidth="3" />
        <circle cx="95" cy="68" r="13" fill={P.foil} />
      </g>
      <g transform="translate(178 34) rotate(6)">
        <rect width="150" height="212" rx="5" fill={P.base} />
        <rect x="9" y="9" width="132" height="194" rx="3" fill="none" stroke={P.foil} strokeWidth="2" />
        <g transform="translate(20 18)"><Motif kind={motif} w={110} h={90} c={P.foil} /></g>
        <TextLines x={25} y={125} w={100} c={P.foil} />
      </g>
    </>
  );
}

function Arch({ P, motif }) {
  return (
    <>
      <g transform="translate(95 70) rotate(-10)">
        <rect width="120" height="170" rx="4" fill={P.paper} stroke={P.dark} strokeOpacity="0.2" />
      </g>
      <g transform="translate(140 28)">
        <path d="M0 232V82Q0 0 70 0Q140 0 140 82V232Z" fill={P.base} />
        <path d="M9 224V84Q9 10 70 10Q131 10 131 84V224Z" fill="none" stroke={P.foil} strokeWidth="2" />
        <g transform="translate(25 40)"><Motif kind={motif} w={90} h={90} c={P.foil} /></g>
        <TextLines x={22} y={150} w={96} c={P.foil} />
      </g>
    </>
  );
}

function Folded({ P, motif }) {
  return (
    <>
      <path d="M88 62L196 40L196 242L88 262Z" fill={P.paper} stroke={P.dark} strokeOpacity="0.15" />
      <g transform="matrix(1 -0.2 0 1 88 62)">
        <TextLines x={14} y={60} w={80} c={P.base} rows={[0.7, 0.5, 0.85, 0.55, 0.8, 0.5]} />
      </g>
      <path d="M196 40L304 62L304 262L196 242Z" fill={P.base} />
      <g transform="matrix(1 0.2037 0 1 196 40)">
        <rect x="8" y="8" width="92" height="186" fill="none" stroke={P.foil} strokeWidth="2" />
        <g transform="translate(14 30)"><Motif kind={motif} w={80} h={110} c={P.foil} /></g>
        <TextLines x={14} y={150} w={80} c={P.foil} rows={[0.8, 0.5]} />
      </g>
      <path d="M196 40V242" stroke={P.dark} strokeWidth="2" opacity="0.5" />
    </>
  );
}

function Scroll({ P, motif }) {
  return (
    <>
      <g transform="translate(60 205) rotate(-12)">
        <rect width="120" height="34" rx="17" fill={P.dark} />
        <rect x="100" width="20" height="34" rx="10" fill={P.foil} />
      </g>
      <rect x="150" y="54" width="120" height="186" fill={P.paper} stroke={P.dark} strokeOpacity="0.15" />
      <rect x="158" y="62" width="104" height="170" fill="none" stroke={P.base} strokeWidth="1.5" />
      <g transform="translate(170 72)"><Motif kind={motif} w={80} h={80} c={P.base} /></g>
      <TextLines x={170} y={168} w={80} c={P.dark} />
      {[38, 236].map((y) => (
        <g key={y}>
          <rect x="136" y={y} width="148" height="20" rx="10" fill={P.base} />
          <circle cx="132" cy={y + 10} r="9" fill={P.foil} />
          <circle cx="288" cy={y + 10} r="9" fill={P.foil} />
        </g>
      ))}
      <path d="M210 256V276" stroke={P.foil} strokeWidth="2" />
      <path d="M204 276h12l-3 14h-6z" fill={P.foil} />
    </>
  );
}

function Pocket({ P, motif }) {
  return (
    <>
      <g transform="translate(128 34)">
        <rect width="144" height="170" rx="4" fill={P.paper} stroke={P.dark} strokeOpacity="0.15" />
        <TextLines x={22} y={22} w={100} c={P.base} />
      </g>
      <rect x="108" y="104" width="184" height="152" rx="6" fill={P.base} />
      <path d="M108 104L200 146L292 104Z" fill={P.dark} />
      <g transform="translate(124 152)"><Motif kind={motif} w={152} h={92} c={P.foil} sw={1.4} /></g>
      <rect x="108" y="190" width="184" height="18" fill={P.foil} opacity="0.95" />
      <circle cx="200" cy="199" r="13" fill={P.dark} stroke={P.foil} strokeWidth="2" />
    </>
  );
}

// ---------- boxes ----------

function Cube({ P, motif }) {
  return (
    <>
      <path d="M95 130L200 165L200 260L95 225Z" fill={P.base} />
      <path d="M200 165L305 130L305 225L200 260Z" fill={P.dark} />
      <g transform="matrix(1 0.3333 0 1 95 130)"><Motif kind={motif} w={105} h={95} c={P.foil} sw={1.4} /></g>
      <path d="M85 118L200 80L315 118L200 156Z" fill={P.base} />
      <path d="M85 118L200 156L200 170L85 132Z" fill={P.dark} opacity="0.85" />
      <path d="M200 156L315 118L315 132L200 170Z" fill={P.dark} />
      <path d="M142 99L257 137L257 151L142 113Z" fill={P.foil} />
      <path d="M200 112c-30-40-60-10-30 5c10 5 25-2 30-5c5 3 20 10 30 5c30-15 0-45-30-5" fill={P.foil} />
    </>
  );
}

function Tall({ P, motif }) {
  return (
    <>
      <path d="M120 100L200 125L200 265L120 240Z" fill={P.base} />
      <path d="M200 125L280 100L280 240L200 265Z" fill={P.dark} />
      <path d="M120 100L200 75L280 100L200 125Z" fill={P.base} opacity="0.9" />
      <path d="M120 100L200 125L280 100" fill="none" stroke={P.foil} strokeWidth="2" />
      <g transform="matrix(1 0.3125 0 1 120 100)">
        <g transform="translate(8 14)"><Motif kind={motif} w={64} h={100} c={P.foil} sw={1.3} /></g>
      </g>
      <path d="M120 205L200 230L200 244L120 219Z" fill={P.foil} />
      <path d="M200 230L280 205L280 219L200 244Z" fill={P.foil} opacity="0.8" />
    </>
  );
}

function Pillow({ P, motif }) {
  return (
    <>
      <path d="M96 84C150 106 250 106 304 84C326 130 326 176 304 222C250 200 150 200 96 222C74 176 74 130 96 84Z" fill={P.base} />
      <path d="M96 84C116 130 116 176 96 222M304 84C284 130 284 176 304 222" fill="none" stroke={P.dark} strokeWidth="3" />
      <g transform="translate(128 112)"><Motif kind={motif} w={144} h={84} c={P.foil} sw={1.4} /></g>
      <rect x="186" y="96" width="28" height="112" fill={P.foil} opacity="0.9" />
      <path d="M200 108c-16-18-34-6-18 4c6 3 14 0 18-4c4 4 12 7 18 4c16-10-2-22-18-4" fill={P.dark} />
    </>
  );
}

function Drawer({ P, motif }) {
  return (
    <>
      <rect x="140" y="62" width="180" height="140" rx="4" fill={P.base} />
      <rect x="140" y="62" width="180" height="140" rx="4" fill="#000" opacity="0.12" />
      <g transform="translate(152 74)"><Motif kind={motif} w={156} h={66} c={P.foil} sw={1.3} /></g>
      <rect x="92" y="150" width="190" height="26" fill={P.paper} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx={112 + i * 30} cy="160" r="10" fill={i % 2 ? P.foil : P.base} opacity="0.85" />
      ))}
      <rect x="92" y="172" width="190" height="62" rx="3" fill={P.dark} />
      <rect x="100" y="180" width="174" height="46" rx="2" fill="none" stroke={P.foil} strokeWidth="1.5" />
      <path d="M92 203c-14 0-18 14-4 14" fill="none" stroke={P.foil} strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

function Hex({ P, motif }) {
  return (
    <>
      <path d="M100 100L150 135L150 245L100 210Z" fill={P.dark} />
      <path d="M250 135L300 100L300 210L250 245Z" fill={P.dark} opacity="0.85" />
      <path d="M150 135H250V245H150Z" fill={P.base} />
      <g transform="translate(158 145)"><Motif kind={motif} w={84} h={90} c={P.foil} sw={1.3} /></g>
      <path d="M100 100L150 135H250L300 100L250 65H150Z" fill={P.base} />
      <path d="M100 100L150 135H250L300 100L250 65H150Z" fill="#fff" opacity="0.12" />
      <path d="M100 100L150 135H250L300 100" fill="none" stroke={P.foil} strokeWidth="3" />
      <ellipse cx="200" cy="100" rx="34" ry="14" fill="none" stroke={P.foil} strokeWidth="2" />
      <circle cx="200" cy="100" r="5" fill={P.foil} />
    </>
  );
}

function Window({ P, motif }) {
  const sweets = [[160, 150], [195, 145], [230, 152], [175, 180], [212, 182], [245, 178]];
  return (
    <>
      <rect x="95" y="84" width="210" height="166" rx="5" fill={P.base} />
      <rect x="88" y="70" width="224" height="30" rx="4" fill={P.dark} />
      <path d="M88 85H312" stroke={P.foil} strokeWidth="2" />
      <g transform="translate(103 108)"><Motif kind={motif} w={26} h={130} c={P.foil} sw={1.1} /></g>
      <g transform="translate(271 108)"><Motif kind={motif} w={26} h={130} c={P.foil} sw={1.1} /></g>
      <rect x="138" y="118" width="124" height="96" rx="12" fill={P.paper} stroke={P.foil} strokeWidth="2.5" />
      {sweets.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="14" fill={i % 3 === 0 ? P.foil : i % 3 === 1 ? "#e9b96e" : "#f3d9a6"} />
          <circle cx={x - 4} cy={y - 4} r="4" fill="#fff" opacity="0.45" />
        </g>
      ))}
      <path d="M146 124h22" stroke="#fff" strokeWidth="3" opacity="0.6" strokeLinecap="round" />
      <rect x="150" y="226" width="100" height="12" rx="6" fill={P.foil} />
    </>
  );
}

// ---------- visiting cards ----------

function ContactRows({ x, y, P, widths = [110, 90, 120] }) {
  return widths.map((w, i) => (
    <g key={i}>
      <circle cx={x} cy={y + i * 12} r="3" fill={P.base} />
      <rect x={x + 8} y={y - 2 + i * 12} width={w} height="4" rx="2" fill={P.dark} opacity="0.45" />
    </g>
  ));
}

function VcClassic({ P, motif }) {
  return (
    <>
      <g transform="translate(62 62) rotate(-9)">
        <rect width="200" height="114" rx="6" fill={P.base} />
        <g transform="translate(14 12)"><Motif kind={motif} w={172} h={90} c={P.foil} sw={1.2} /></g>
        <circle cx="100" cy="57" r="20" fill={P.dark} stroke={P.foil} strokeWidth="2" />
        <rect x="90" y="54" width="20" height="6" rx="2" fill={P.foil} />
      </g>
      <g transform="translate(150 122) rotate(5)">
        <rect width="200" height="114" rx="6" fill={P.paper} stroke={P.dark} strokeOpacity="0.12" />
        <path d="M6 0H12V114H6A6 6 0 0 1 0 108V6A6 6 0 0 1 6 0Z" fill={P.base} />
        <circle cx="44" cy="38" r="16" fill={P.base} />
        <circle cx="44" cy="38" r="7" fill={P.foil} />
        <rect x="70" y="28" width="92" height="7" rx="2" fill={P.dark} />
        <rect x="70" y="40" width="60" height="4" rx="2" fill={P.base} opacity="0.7" />
        <ContactRows x={30} y={72} P={P} widths={[120, 96, 132]} />
      </g>
    </>
  );
}

function VcVertical({ P, motif }) {
  return (
    <>
      <g transform="translate(92 52) rotate(-7)">
        <rect width="112" height="192" rx="6" fill={P.base} />
        <g transform="translate(12 14)"><Motif kind={motif} w={88} h={164} c={P.foil} sw={1.2} /></g>
        <circle cx="56" cy="96" r="20" fill={P.dark} stroke={P.foil} strokeWidth="2" />
      </g>
      <g transform="translate(200 50) rotate(4)">
        <rect width="112" height="192" rx="6" fill={P.paper} stroke={P.dark} strokeOpacity="0.12" />
        <path d="M6 0H106A6 6 0 0 1 112 6V62H0V6A6 6 0 0 1 6 0Z" fill={P.base} />
        <g transform="translate(8 6)"><Motif kind={motif} w={96} h={50} c={P.foil} sw={1} /></g>
        <circle cx="56" cy="62" r="18" fill={P.paper} stroke={P.base} strokeWidth="3" />
        <circle cx="56" cy="62" r="7" fill={P.foil} />
        <rect x="24" y="92" width="64" height="6" rx="2" fill={P.dark} />
        <rect x="34" y="103" width="44" height="4" rx="2" fill={P.base} opacity="0.7" />
        <ContactRows x={18} y={130} P={P} widths={[70, 60, 76]} />
      </g>
    </>
  );
}

function VcRounded({ P, motif }) {
  return (
    <>
      <rect x="110" y="104" width="190" height="110" rx="18" fill={P.dark} transform="rotate(-14 205 159)" />
      <rect x="110" y="104" width="190" height="110" rx="18" fill={P.base} transform="rotate(-4 205 159)" />
      <g transform="rotate(7 205 159)">
        <rect x="110" y="104" width="190" height="110" rx="18" fill={P.paper} stroke={P.dark} strokeOpacity="0.12" />
        <g transform="translate(122 114)"><Motif kind={motif} w={166} h={90} c={P.base} sw={1} /></g>
        <rect x="150" y="140" width="110" height="40" rx="10" fill={P.paper} />
        <rect x="168" y="148" width="74" height="7" rx="2" fill={P.dark} />
        <rect x="182" y="161" width="46" height="4" rx="2" fill={P.base} />
        <rect x="176" y="170" width="58" height="3" rx="1.5" fill={P.foil} />
      </g>
    </>
  );
}

// ---------- banners ----------

function Flex({ P, motif }) {
  return (
    <>
      {[44, 356].map((x) => <rect key={x} x={x - 3} y="38" width="6" height="226" rx="3" fill="#8a8f94" />)}
      <path d="M44 62L66 78M356 62L334 78M44 214L66 198M356 214L334 198" stroke="#8a8f94" strokeWidth="1.5" />
      <rect x="62" y="74" width="276" height="128" rx="3" fill={P.base} />
      <rect x="62" y="74" width="104" height="128" fill={P.dark} />
      <g transform="translate(72 84)"><Motif kind={motif} w={84} h={108} c={P.foil} sw={1.3} /></g>
      <rect x="184" y="96" width="132" height="14" rx="3" fill={P.paper} />
      <rect x="184" y="118" width="96" height="9" rx="3" fill={P.paper} opacity="0.75" />
      <rect x="184" y="140" width="120" height="5" rx="2" fill={P.paper} opacity="0.55" />
      <rect x="184" y="151" width="104" height="5" rx="2" fill={P.paper} opacity="0.55" />
      <rect x="184" y="172" width="78" height="18" rx="9" fill={P.foil} />
      {[[68, 80], [332, 80], [68, 196], [332, 196]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" fill="#e4e6e8" stroke="#8a8f94" />)}
    </>
  );
}

function Rollup({ P, motif }) {
  return (
    <>
      <rect x="146" y="26" width="108" height="5" rx="2" fill="#9aa0a6" />
      <rect x="150" y="30" width="100" height="216" fill={P.paper} />
      <rect x="150" y="30" width="100" height="74" fill={P.base} />
      <g transform="translate(158 36)"><Motif kind={motif} w={84} h={62} c={P.foil} sw={1.1} /></g>
      <rect x="164" y="114" width="72" height="10" rx="2" fill={P.dark} />
      <rect x="172" y="130" width="56" height="5" rx="2" fill={P.base} opacity="0.7" />
      <rect x="160" y="146" width="80" height="54" rx="6" fill={P.base} opacity="0.9" />
      <g transform="translate(166 152)"><Motif kind={motif} w={68} h={42} c={P.paper} sw={1} /></g>
      <rect x="166" y="210" width="68" height="14" rx="7" fill={P.foil} />
      <rect x="150" y="232" width="100" height="14" fill={P.dark} />
      <rect x="140" y="246" width="120" height="13" rx="4" fill="#9aa0a6" />
      <path d="M146 259l-10 8M254 259l10 8" stroke="#8a8f94" strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

function Backdrop({ P, motif }) {
  return (
    <>
      <path d="M70 226v36M330 226v36M58 262h24M318 262h24" stroke="#8a8f94" strokeWidth="5" strokeLinecap="round" />
      <rect x="48" y="40" width="304" height="188" rx="4" fill={P.base} />
      <rect x="48" y="40" width="40" height="188" fill={P.dark} />
      <rect x="312" y="40" width="40" height="188" fill={P.dark} />
      <g transform="translate(52 48)"><Motif kind="vine" w={32} h={172} c={P.foil} sw={1} /></g>
      <g transform="translate(316 48)"><Motif kind="vine" w={32} h={172} c={P.foil} sw={1} /></g>
      <path d="M130 228V120Q130 62 200 56Q270 62 270 120V228Z" fill={P.paper} opacity="0.95" />
      <g transform="translate(146 76)"><Motif kind={motif} w={108} h={80} c={P.base} sw={1.3} /></g>
      <rect x="156" y="168" width="88" height="10" rx="2" fill={P.dark} />
      <rect x="170" y="184" width="60" height="5" rx="2" fill={P.base} />
      <rect x="164" y="196" width="72" height="4" rx="2" fill={P.foil} />
      {[100, 120, 280, 300].map((x, i) => <circle key={x} cx={x} cy="222" r={i % 2 ? 7 : 9} fill={i % 2 ? P.foil : "#f3d9a6"} />)}
    </>
  );
}

// ---------- flyers & brochures ----------

function Flyer({ P, motif }) {
  return (
    <>
      <g transform="translate(92 66) rotate(-9)">
        <rect width="132" height="186" rx="3" fill={P.base} />
        <g transform="translate(10 10)"><Motif kind={motif} w={112} h={166} c={P.foil} sw={1.2} /></g>
      </g>
      <g transform="translate(186 44) rotate(5)">
        <rect width="132" height="186" rx="3" fill={P.paper} stroke={P.dark} strokeOpacity="0.12" />
        <rect x="10" y="10" width="112" height="72" rx="3" fill={P.base} />
        <g transform="translate(18 16)"><Motif kind={motif} w={96} h={60} c={P.foil} sw={1.1} /></g>
        <rect x="14" y="94" width="92" height="9" rx="2" fill={P.dark} />
        <TextLines x={14} y={110} w={104} c={P.dark} rows={[0.95, 0.8, 0.9]} />
        <rect x="14" y="146" width="54" height="14" rx="7" fill={P.base} />
        <rect x="0" y="172" width="132" height="14" fill={P.foil} />
      </g>
    </>
  );
}

function Trifold({ P, motif }) {
  return (
    <>
      <path d="M95 72L175 56V236L95 252Z" fill={P.paper} stroke={P.dark} strokeOpacity="0.12" />
      <g transform="matrix(1 -0.2 0 1 95 72)">
        <rect x="10" y="12" width="60" height="7" rx="2" fill={P.base} />
        <TextLines x={10} y={30} w={60} c={P.dark} rows={[0.9, 0.7, 0.95, 0.6, 0.85, 0.7, 0.9]} />
      </g>
      <path d="M175 56L255 72V252L175 236Z" fill={P.base} />
      <g transform="matrix(1 0.2 0 1 175 56)">
        <g transform="translate(8 14)"><Motif kind={motif} w={64} h={90} c={P.foil} sw={1.2} /></g>
        <rect x="12" y="120" width="56" height="8" rx="2" fill={P.paper} />
        <rect x="20" y="134" width="40" height="4" rx="2" fill={P.foil} />
      </g>
      <path d="M255 72L335 56V236L255 252Z" fill={P.paper} stroke={P.dark} strokeOpacity="0.12" />
      <g transform="matrix(1 -0.2 0 1 255 72)">
        <rect x="10" y="12" width="60" height="44" rx="3" fill={P.base} opacity="0.85" />
        <TextLines x={10} y={66} w={60} c={P.dark} rows={[0.85, 0.6, 0.9, 0.7, 0.8]} />
      </g>
      <path d="M175 56V236M255 72V252" stroke={P.dark} strokeOpacity="0.25" />
    </>
  );
}

// ---------- stickers & labels ----------

function RoundStickers({ P, motif }) {
  const spots = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) spots.push([142 + c * 58, 68 + r * 54, (r + c) % 2]);
  return (
    <>
      <rect x="110" y="38" width="180" height="222" rx="6" fill={P.paper} stroke={P.dark} strokeOpacity="0.12" />
      {spots.map(([x, y, alt], i) =>
        i === 11 ? (
          <circle key={i} cx={x} cy={y} r="22" fill="none" stroke={P.dark} strokeOpacity="0.3" strokeDasharray="3 3" />
        ) : (
          <g key={i}>
            <circle cx={x} cy={y} r="22" fill={alt ? P.dark : P.base} />
            <circle cx={x} cy={y} r="18" fill="none" stroke={P.foil} strokeWidth="1" />
            <g transform={`translate(${x - 12} ${y - 12})`}><Motif kind={motif} w={24} h={24} c={P.foil} sw={0.9} /></g>
          </g>
        ),
      )}
      <g transform="translate(318 214) rotate(18)">
        <ellipse cx="2" cy="6" rx="26" ry="24" fill="#000" opacity="0.1" />
        <circle r="26" fill={P.base} />
        <circle r="21" fill="none" stroke={P.foil} strokeWidth="1.2" />
        <g transform="translate(-14 -14)"><Motif kind={motif} w={28} h={28} c={P.foil} sw={1} /></g>
      </g>
    </>
  );
}

function Labels({ P, motif }) {
  return (
    <>
      {[[70, 96, -16], [88, 168, 10]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <rect width="78" height="46" rx="8" fill={i ? P.dark : P.base} />
          <rect x="6" y="6" width="66" height="34" rx="5" fill="none" stroke={P.foil} strokeWidth="1" />
          <rect x="18" y="18" width="42" height="5" rx="2" fill={P.paper} />
        </g>
      ))}
      <rect x="182" y="52" width="112" height="26" rx="5" fill={P.dark} />
      <rect x="182" y="64" width="112" height="3" fill={P.foil} opacity="0.7" />
      <path d="M176 92Q176 78 190 78H286Q300 78 300 92V240Q300 256 284 256H192Q176 256 176 240Z" fill="#eef1f2" stroke="#c9d0d4" />
      <path d="M186 98V236" stroke="#fff" strokeWidth="6" opacity="0.6" strokeLinecap="round" />
      <rect x="176" y="118" width="124" height="98" fill={P.base} />
      <g transform="translate(184 124)"><Motif kind={motif} w={108} h={46} c={P.foil} sw={1} /></g>
      <rect x="196" y="176" width="84" height="9" rx="2" fill={P.paper} />
      <rect x="210" y="191" width="56" height="4" rx="2" fill={P.foil} />
    </>
  );
}

// ---------- letterheads & stationery ----------

function LetterSet({ P, motif }) {
  return (
    <>
      <g transform="translate(86 32) rotate(-5)">
        <rect width="156" height="218" rx="2" fill={P.paper} stroke={P.dark} strokeOpacity="0.12" />
        <rect width="156" height="36" fill={P.base} />
        <g transform="translate(96 4)"><Motif kind={motif} w={56} h={28} c={P.foil} sw={0.9} /></g>
        <circle cx="22" cy="18" r="10" fill={P.foil} />
        <rect x="38" y="13" width="52" height="6" rx="2" fill={P.paper} />
        <rect x="38" y="22" width="34" height="3" rx="1.5" fill={P.paper} opacity="0.7" />
        <TextLines x={14} y={56} w={128} c={P.dark} rows={[0.4, 0.95, 0.9, 0.97, 0.85, 0.92, 0.6]} />
        <rect y="206" width="156" height="12" fill={P.foil} opacity="0.85" />
      </g>
      <g transform="translate(186 150) rotate(4)">
        <rect width="170" height="88" rx="3" fill={P.paper} stroke={P.dark} strokeOpacity="0.15" />
        <path d="M0 0L85 46L170 0" fill="none" stroke={P.dark} strokeOpacity="0.18" />
        <rect x="0" y="80" width="170" height="8" fill={P.base} />
        <circle cx="20" cy="20" r="8" fill={P.base} />
        <rect x="32" y="16" width="40" height="5" rx="2" fill={P.base} />
        <rect x="92" y="52" width="62" height="4" rx="2" fill={P.dark} opacity="0.5" />
        <rect x="92" y="61" width="48" height="4" rx="2" fill={P.dark} opacity="0.35" />
      </g>
    </>
  );
}

function Notepad({ P, motif }) {
  return (
    <>
      <rect x="131" y="51" width="148" height="206" rx="4" fill={P.dark} opacity="0.35" />
      <rect x="128" y="48" width="148" height="206" rx="4" fill="#f1f1ee" />
      <rect x="124" y="44" width="148" height="206" rx="4" fill={P.paper} stroke={P.dark} strokeOpacity="0.12" />
      <rect x="124" y="44" width="148" height="44" rx="4" fill={P.base} />
      <g transform="translate(132 50)"><Motif kind={motif} w={84} h={32} c={P.foil} sw={0.9} /></g>
      <circle cx="248" cy="66" r="11" fill={P.foil} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <path key={i} d={`M138 ${110 + i * 15}H258`} stroke={P.base} strokeOpacity="0.25" />)}
      <rect x="124" y="236" width="148" height="14" fill={P.base} opacity="0.85" />
      <g transform="rotate(32 300 170)">
        <rect x="294" y="80" width="12" height="150" rx="5" fill={P.dark} />
        <rect x="294" y="96" width="12" height="10" fill={P.foil} />
        <path d="M294 230L300 246L306 230Z" fill={P.foil} />
      </g>
    </>
  );
}

// ---------- shagun & gift envelopes ----------

function Shagun({ P, motif }) {
  return (
    <>
      <path d="M86 112L200 46L314 112Z" fill={P.dark} />
      <rect x="86" y="112" width="228" height="128" rx="4" fill={P.base} />
      <rect x="112" y="78" width="176" height="80" rx="3" fill="#7fa86b" transform="rotate(-4 200 118)" />
      <rect x="120" y="86" width="176" height="80" rx="3" fill="#9cc08a" transform="rotate(3 208 126)" />
      <circle cx="210" cy="112" r="14" fill="none" stroke="#5f8a4c" strokeWidth="2" transform="rotate(3 208 126)" />
      <path d="M86 128L200 176L314 128V240H86Z" fill={P.base} />
      <path d="M86 128L200 176L314 128" fill="none" stroke={P.dark} strokeOpacity="0.4" />
      <g transform="translate(110 182)"><Motif kind={motif} w={180} h={50} c={P.foil} sw={1.2} /></g>
      <circle cx="200" cy="176" r="15" fill={P.dark} stroke={P.foil} strokeWidth="2" />
      <circle cx="200" cy="176" r="5" fill={P.foil} />
    </>
  );
}

function Tassel({ P, motif }) {
  return (
    <>
      <g transform="translate(98 74) rotate(-10)">
        <rect width="104" height="168" rx="4" fill={P.paper} stroke={P.dark} strokeOpacity="0.15" />
        <path d="M0 0L52 40L104 0" fill="none" stroke={P.dark} strokeOpacity="0.2" />
      </g>
      <rect x="168" y="42" width="128" height="206" rx="4" fill={P.base} />
      <rect x="176" y="50" width="112" height="190" rx="2" fill="none" stroke={P.foil} strokeWidth="1.5" />
      <g transform="translate(184 116)"><Motif kind={motif} w={96} h={86} c={P.foil} sw={1.2} /></g>
      <rect x="196" y="212" width="72" height="6" rx="2" fill={P.foil} />
      <path d="M168 42H296L232 102Z" fill={P.dark} />
      <path d="M168 42L232 102L296 42" fill="none" stroke={P.foil} strokeWidth="1.5" />
      <path d="M232 102C226 130 214 136 212 150" fill="none" stroke={P.foil} strokeWidth="2" />
      <circle cx="212" cy="152" r="5" fill={P.foil} />
      <path d="M207 156h10l4 30h-18z" fill={P.foil} />
    </>
  );
}

const SHAPES = {
  flat: Flat, arch: Arch, folded: Folded, scroll: Scroll, pocket: Pocket,
  cube: Cube, tall: Tall, pillow: Pillow, drawer: Drawer, hex: Hex, window: Window,
  "vc-classic": VcClassic, "vc-vertical": VcVertical, "vc-rounded": VcRounded,
  flex: Flex, rollup: Rollup, backdrop: Backdrop,
  flyer: Flyer, trifold: Trifold,
  round: RoundStickers, label: Labels,
  set: LetterSet, notepad: Notepad,
  shagun: Shagun, tassel: Tassel,
};

/** A list thumbnail of an uploaded design. The full view (video sound, PDF pages, a working HTML design) is in DesignPreview. */
function UploadedDesign({ m, name, className, compact }) {
  const cover = m.cover ? mediaUrl(m.cover) : "";
  let view;
  if (m.type === "image" || (cover && m.type !== "video")) {
    // eslint-disable-next-line @next/next/no-img-element
    view = <img src={mediaUrl(m.type === "image" ? m.id : m.cover)} alt={name} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  } else if (m.type === "video") {
    view = <video src={`${mediaUrl(m.id)}#t=0.1`} poster={cover || undefined} muted loop playsInline autoPlay={!compact} preload="metadata" className={`h-full w-full object-cover ${className}`} />;
  } else if (m.type === "html") {
    // The live design, drawn at desktop size and scaled down. Its scripts run, but the server sends it with a
    // CSP sandbox header, so it is cut off from the site (no cookies, no access to our pages).
    view = (
      <div className={`relative h-full w-full overflow-hidden bg-snow ${className}`}>
        <iframe
          src={mediaUrl(m.id)}
          title={name}
          loading="lazy"
          tabIndex={-1}
          aria-hidden="true"
          className="pointer-events-none absolute start-0 top-0 h-[400%] w-[400%] origin-top-left border-0 rtl:origin-top-right"
          style={{ transform: "scale(0.25)" }}
        />
      </div>
    );
  } else {
    view = (
      <div className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-ink-2 to-gold/15 p-3 text-center ${className}`}>
        <div className="relative h-[46%] aspect-[3/4] rounded-md bg-snow shadow-md ring-1 ring-black/5">
          <div className="absolute inset-x-[18%] top-[22%] space-y-1.5">
            {[1, 0.7, 0.9, 0.55].map((w, i) => <div key={i} className="h-[3px] rounded bg-white/20" style={{ width: `${w * 100}%` }} />)}
          </div>
          <span className="absolute -bottom-2 -end-3 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-snow">PDF</span>
        </div>
        {!compact ? <div className="line-clamp-1 max-w-full text-xs text-white/60">{m.name || name}</div> : null}
      </div>
    );
  }
  if (compact || m.type === "image") return view;
  return (
    <div className="relative h-full w-full">
      {view}
      <span className="pointer-events-none absolute bottom-2.5 end-2.5 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold text-snow backdrop-blur">
        {MEDIA_TYPES[m.type].icon} {m.type === "html" ? "Live design" : MEDIA_TYPES[m.type].en}
      </span>
    </div>
  );
}
