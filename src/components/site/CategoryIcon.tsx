import type { ReactNode } from "react";

/**
 * Hand-drawn line icons for the built-in events (48×48 grid, gold gradient stroke,
 * soft fill in the event colour). Categories without a drawing fall back to their emoji.
 */
type Draw = (fill: string) => ReactNode;

const ICONS: Record<string, Draw> = {
  // Crown
  "full-wedding": (f) => (
    <>
      <path d="M9 35 L6.5 15.5 L16.5 23.5 L24 10 L31.5 23.5 L41.5 15.5 L39 35 Z" fill={f} />
      <path d="M9 40 H39" />
      <path d="M13 30 H35" opacity="0.6" />
      <circle cx="24" cy="8.5" r="2.2" />
      <circle cx="6" cy="14" r="2" />
      <circle cx="42" cy="14" r="2" />
      <path d="M24 26 l2.5 2.5 l-2.5 2.5 l-2.5 -2.5 Z" />
    </>
  ),
  // Two interlocked rings with a stone
  wedding: (f) => (
    <>
      <circle cx="18.5" cy="29" r="10" fill={f} />
      <circle cx="29.5" cy="29" r="10" />
      <path d="M14.5 15 L16.5 11.5 H20.5 L22.5 15 L18.5 19 Z" />
      <path d="M14.5 15 H22.5" opacity="0.7" />
      <path d="M37 9 v4 M35 11 h4" opacity="0.8" />
    </>
  ),
  // Nikah nama scroll with a pen and crescent
  nikah: (f) => (
    <>
      <path d="M12 10 H32 a4 4 0 0 1 4 4 V38 H16 a4 4 0 0 1 -4 -4 Z" fill={f} />
      <path d="M12 34 a4 4 0 0 0 8 0 V12 a2 2 0 0 0 -4 0" />
      <path d="M22 18 H31 M22 23 H31 M22 28 H28" opacity="0.75" />
      <path d="M33 33 L42 20 L44 21.5 L35 34.5 L32.5 35.5 Z" />
      <path d="M30 7 a4 4 0 1 0 4 5 a3 3 0 1 1 -4 -5 Z" opacity="0.9" />
    </>
  ),
  // Henna hand with a mandala on the palm
  mehndi: (f) => (
    <>
      <path
        d="M16 42 C13 37 12.5 31 13 26 L10.5 20 a2.2 2.2 0 0 1 3.8 -2.2 L17 22 V11 a2.2 2.2 0 0 1 4.4 0 V20 V8.5 a2.2 2.2 0 0 1 4.4 0 V20 V10 a2.2 2.2 0 0 1 4.4 0 V21 V14 a2.2 2.2 0 0 1 4.4 0 V29 C34.6 35 32 39 30 42 Z"
        fill={f}
      />
      <circle cx="24" cy="31" r="4.2" />
      <circle cx="24" cy="31" r="1.2" />
      <path d="M24 24.5 v1.6 M24 35.9 v1.6 M17.5 31 h1.6 M28.9 31 h1.6" opacity="0.8" />
      <path d="M19.2 14 h0.01 M23.6 12 h0.01 M28 13.5 h0.01" strokeWidth="2.6" />
    </>
  ),
  // Groom's turban with kalgi and sehra strands
  barat: (f) => (
    <>
      <path d="M10 29 C10 19 17 13 24 13 C31 13 38 19 38 29 Z" fill={f} />
      <path d="M11.5 24 C18 20.5 30 20.5 36.5 24" opacity="0.75" />
      <path d="M10.5 27 C18 23.5 30 23.5 37.5 27" opacity="0.5" />
      <path d="M24 18 C21 12 24 7 29 4 C27.5 9 28.5 13 24 18 Z" />
      <circle cx="24" cy="19" r="1.8" />
      <path d="M10 29 H38" />
      <path d="M13 29 V38 M17 29 V41 M21 29 V43 M27 29 V43 M31 29 V41 M35 29 V38" strokeDasharray="0.1 3" strokeWidth="2.2" />
    </>
  ),
  // Serving cloche
  walima: (f) => (
    <>
      <path d="M10 33 C10 23 16.5 17 24 17 C31.5 17 38 23 38 33 Z" fill={f} />
      <path d="M6 33 H42" />
      <path d="M8.5 38 H39.5" opacity="0.6" />
      <path d="M24 17 v-3" />
      <circle cx="24" cy="11.5" r="2.3" />
      <path d="M16 26 C17 23 19 21.5 21 21" opacity="0.6" />
    </>
  ),
  // Solitaire ring
  engagement: (f) => (
    <>
      <circle cx="24" cy="31" r="11" />
      <circle cx="24" cy="31" r="7.5" opacity="0.45" />
      <path d="M17 15 L20.5 10 H27.5 L31 15 L24 22 Z" fill={f} />
      <path d="M17 15 H31 M21.5 15 L24 22 L26.5 15 M20.5 10 L21.5 15 M27.5 10 L26.5 15" opacity="0.8" />
      <path d="M36 8 v4 M34 10 h4 M11 9 v3 M9.5 10.5 h3" opacity="0.8" />
    </>
  ),
  // Two-tier cake with candles
  birthday: (f) => (
    <>
      <rect x="9" y="29" width="30" height="12" rx="2" fill={f} />
      <rect x="13" y="20" width="22" height="9" rx="2" />
      <path d="M9 33 C13 35.5 16 35.5 19 33 C22 35.5 26 35.5 29 33 C32 35.5 35 35.5 39 33" opacity="0.75" />
      <path d="M6 41 H42" />
      <path d="M18.5 20 V14 M24 20 V13 M29.5 20 V14" />
      <path d="M18.5 10.5 c1.2 1.2 0 2.4 0 2.4 c0 0 -1.2 -1.2 0 -2.4 Z M24 9.5 c1.2 1.2 0 2.4 0 2.4 c0 0 -1.2 -1.2 0 -2.4 Z M29.5 10.5 c1.2 1.2 0 2.4 0 2.4 c0 0 -1.2 -1.2 0 -2.4 Z" />
    </>
  ),
  // Pram
  "baby-shower": (f) => (
    <>
      <path d="M22 12 A13 13 0 0 0 9 25 H22 Z" fill={f} />
      <path d="M9 25 H37 C37 31 32 35 25 35 H19 C13 35 9 31 9 25 Z" />
      <path d="M37 25 L40 16 H44" />
      <circle cx="15" cy="39.5" r="3.3" />
      <circle cx="31" cy="39.5" r="3.3" />
      <path d="M14 30 H32" opacity="0.5" />
    </>
  ),
  // Crescent cradle with a star
  aqiqah: (f) => (
    <>
      <path d="M8 22 A16 16 0 0 0 40 22 A13 11 0 0 1 8 22 Z" fill={f} />
      <path d="M12 37 C16 41 32 41 36 37" />
      <path d="M17 33 L14 38 M31 33 L34 38" opacity="0.7" />
      <path d="M24 6 L25.6 9.8 L29.6 10.1 L26.5 12.7 L27.5 16.6 L24 14.5 L20.5 16.6 L21.5 12.7 L18.4 10.1 L22.4 9.8 Z" />
    </>
  ),
  // Clinking glasses
  anniversary: (f) => (
    <>
      <path d="M9 12 L19 9.5 L21 19 C21.6 23 19 26 15.5 26.6 C12 27.2 9.4 25 8.5 21.5 Z" fill={f} />
      <path d="M39 12 L29 9.5 L27 19 C26.4 23 29 26 32.5 26.6 C36 27.2 38.6 25 39.5 21.5 Z" fill={f} />
      <path d="M15.5 26.6 L17.5 39 M32.5 26.6 L30.5 39 M13 40 L21.5 38.6 M26.5 38.6 L35 40" />
      <path d="M9.6 16.5 L20 14 M38.4 16.5 L28 14" opacity="0.6" />
      <path d="M24 3 v4 M19 5 l1.5 2.5 M29 5 l-1.5 2.5" opacity="0.85" />
    </>
  ),
  // Crescent with a hanging lantern
  "eid-party": (f) => (
    <>
      <path d="M17 6 A14 14 0 1 0 29 29 A11 11 0 1 1 17 6 Z" fill={f} />
      <path d="M34 6 V13" />
      <path d="M30.5 16 L34 13 L37.5 16 Z" />
      <path d="M30 16 H38 L39.5 27 C39.5 30 37 32 34 32 C31 32 28.5 30 28.5 27 Z" />
      <path d="M34 19 V28 M31 21.5 C32.5 23 35.5 23 37 21.5" opacity="0.7" />
      <path d="M34 32 V35" />
      <circle cx="10" cy="39" r="1.3" />
      <circle cx="22" cy="42" r="1" />
    </>
  ),
  // Briefcase
  corporate: (f) => (
    <>
      <rect x="7" y="15" width="34" height="24" rx="3" fill={f} />
      <path d="M18 15 V11.5 a2.5 2.5 0 0 1 2.5 -2.5 H27.5 a2.5 2.5 0 0 1 2.5 2.5 V15" />
      <path d="M7 25 C16 28.5 32 28.5 41 25" opacity="0.7" />
      <rect x="21.5" y="24.5" width="5" height="5" rx="1" />
    </>
  ),
  // Mortarboard with tassel
  graduation: (f) => (
    <>
      <path d="M4 19 L24 10 L44 19 L24 28 Z" fill={f} />
      <path d="M13 23.5 V32 C13 35 18 37.5 24 37.5 C30 37.5 35 35 35 32 V23.5" />
      <path d="M24 19 L38 21.5 V32" opacity="0.85" />
      <path d="M36 32 h4 l-1 7 h-2 Z" />
      <circle cx="24" cy="19" r="1.3" />
    </>
  ),
  // House with a heart
  housewarming: (f) => (
    <>
      <path d="M10 21 V40 H38 V21" fill={f} />
      <path d="M5 23.5 L24 8 L43 23.5" />
      <path d="M32 13 V8.5 H36 V16.5" />
      <path d="M24 36 C19 32 17.5 29.5 17.5 27.5 a3.3 3.3 0 0 1 6.5 -0.8 a3.3 3.3 0 0 1 6.5 0.8 C30.5 29.5 29 32 24 36 Z" />
      <path d="M6 40 H42" />
    </>
  ),
  // Open Quran on a rehal
  "bismillah-ameen": (f) => (
    <>
      <path d="M6 15 C12 12 19 12.5 24 16.5 C29 12.5 36 12 42 15 V31 C36 28 29 28.5 24 32.5 C19 28.5 12 28 6 31 Z" fill={f} />
      <path d="M24 16.5 V32.5" />
      <path d="M10 19 C13.5 18 17 18.3 20 19.8 M10 23 C13.5 22 17 22.3 20 23.8 M28 19.8 C31 18.3 34.5 18 38 19 M28 23.8 C31 22.3 34.5 22 38 23" opacity="0.65" />
      <path d="M13 35 L35 44 M35 35 L13 44" />
      <path d="M24 5 v4 M22 7 h4" opacity="0.85" />
    </>
  ),
  // Tasbeeh (prayer beads)
  "quran-khwani": (f) => (
    <>
      <circle cx="24" cy="20" r="12" fill={f} stroke="none" opacity="0.6" />
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (Math.PI * 2 * i) / 16 - Math.PI / 2;
        if (i === 8) return null;
        return <circle key={i} cx={Math.round((24 + Math.cos(a) * 12) * 100) / 100} cy={Math.round((20 + Math.sin(a) * 12) * 100) / 100} r="1.9" />;
      })}
      <path d="M24 32 V36" />
      <path d="M24 35 L24.01 35 M22 36 h4 l1.5 7 h-7 Z" />
      <path d="M22.5 38.5 V43 M25.5 38.5 V43" opacity="0.6" />
    </>
  ),
  // Bridal bouquet
  "bridal-shower": (f) => (
    <>
      <path d="M17 26 L24 44 L31 26" fill={f} />
      <path d="M19 33 H29" opacity="0.6" />
      <path d="M21 36 L18 42 M27 36 L30 42" />
      {[
        [18, 18],
        [30, 18],
        [24, 12],
        [24, 22],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="4.5" />
          <circle cx={x} cy={y} r="1.4" />
        </g>
      ))}
      <path d="M11 22 C9 18 10 14 13 13 M37 22 C39 18 38 14 35 13" opacity="0.75" />
    </>
  ),
  // Dome with minaret
  milad: (f) => (
    <>
      <path d="M11 38 V28 C11 20 17 16 24 12 C31 16 37 20 37 28 V38 Z" fill={f} />
      <path d="M24 12 V7" />
      <path d="M22.5 5.5 a2.2 2.2 0 1 0 3 0" />
      <path d="M21 38 V32 a3 3 0 0 1 6 0 V38" />
      <path d="M41 38 V18 M39 18 H43 L41 13 Z" />
      <path d="M4 38 H44" />
      <path d="M13 26 H35" opacity="0.6" />
    </>
  ),
  // Kaaba
  "hajj-umrah": (f) => (
    <>
      <path d="M8 16 L24 11 L40 16 V37 L24 42 L8 37 Z" fill={f} />
      <path d="M24 11 V42 M8 16 L24 21 L40 16" opacity="0.8" />
      <path d="M8 22 L24 27 L40 22" strokeWidth="3" />
      <path d="M27.5 41 V33 L32.5 31.5 V39.5" />
      <path d="M6 42 C14 45 34 45 42 42" opacity="0.6" />
    </>
  ),
  // Handi (cooking pot) with steam
  "dinner-dawat": (f) => (
    <>
      <path d="M10 24 H38 C38 34 32 41 24 41 C16 41 10 34 10 24 Z" fill={f} />
      <path d="M7 24 H41" />
      <path d="M13 24 C13 21 18 19 24 19 C30 19 35 21 35 24" />
      <path d="M10 28 H6.5 M38 28 H41.5" />
      <path d="M18 15 C16 12 20 10 18 6 M24 15 C22 12 26 10 24 6 M30 15 C28 12 32 10 30 6" opacity="0.75" />
    </>
  ),

  // ---------- events added in catalogue v5 ----------
  // Dhol drum with sticks
  dholki: (f) => (
    <>
      <ellipse cx="11" cy="27" rx="4" ry="10" fill={f} />
      <path d="M11 17 H37 M11 37 H37" />
      <ellipse cx="37" cy="27" rx="4" ry="10" />
      <path d="M14 17 L19 37 L24 17 L29 37 L34 17" opacity="0.7" />
      <path d="M19 12 L8 4 M29 12 L40 4" />
      <circle cx="7" cy="3.5" r="1.6" />
      <circle cx="41" cy="3.5" r="1.6" />
    </>
  ),
  // Doli (bridal palanquin)
  rukhsati: (f) => (
    <>
      <path d="M13 18 C13 12 18 9 24 7 C30 9 35 12 35 18 Z" fill={f} />
      <rect x="13" y="18" width="22" height="18" rx="1.5" />
      <path d="M18 36 V24 a6 6 0 0 1 12 0 V36" opacity="0.8" />
      <path d="M3 25 H45" />
      <path d="M24 7 V4" />
      <path d="M14 39 H34 M17 36 V39 M31 36 V39" />
      <path d="M15 21 V26 M33 21 V26" strokeDasharray="0.1 2.5" strokeWidth="2.2" />
    </>
  ),
  // Microphone with music notes
  "qawwali-night": (f) => (
    <>
      <rect x="9" y="8" width="11" height="18" rx="5.5" fill={f} />
      <path d="M9 14 H20 M9 19 H20" opacity="0.6" />
      <path d="M5.5 21 C5.5 28 9.5 31.5 14.5 31.5 C19.5 31.5 23.5 28 23.5 21" />
      <path d="M14.5 31.5 V40 M9 40 H20" />
      <path d="M31 31 V12 L43 9 V28" />
      <ellipse cx="28.5" cy="31.5" rx="3.3" ry="2.6" />
      <ellipse cx="40.5" cy="28.5" rx="3.3" ry="2.6" />
      <path d="M31 17 L43 14" opacity="0.7" />
    </>
  ),
  // Ribbon and scissors
  "grand-opening": (f) => (
    <>
      <path d="M4 20 H44 V26 H4 Z" fill={f} />
      <path d="M15 23 C10 15 4.5 16 5.5 20.5 C6.5 25 12 24.5 15 23 Z M15 23 C20 15 25.5 16 24.5 20.5 C23.5 25 18 24.5 15 23 Z" />
      <circle cx="15" cy="23" r="1.6" />
      <path d="M14 24.5 L11 33 M16 24.5 L19 33" />
      <path d="M35.5 36 L27.5 12 M38.6 33 L24.5 15.5" />
      <circle cx="34.5" cy="39.5" r="3.2" />
      <circle cx="41" cy="35" r="3.2" />
    </>
  ),
  // Paper plane with a trail
  farewell: (f) => (
    <>
      <path d="M43 7 L5 22 L19 27 Z" fill={f} />
      <path d="M43 7 L19 27 L22 40 L28 31" />
      <path d="M43 7 L33 37 L19 27" />
      <path d="M14 33 C9 36 7 40 9 43" strokeDasharray="2 3" opacity="0.75" />
    </>
  ),
  // Three friends
  reunion: (f) => (
    <>
      <circle cx="24" cy="15" r="5.5" fill={f} />
      <path d="M14 38 C14 29 18.5 25 24 25 C29.5 25 34 29 34 38" fill={f} />
      <circle cx="11" cy="19" r="4.2" />
      <circle cx="37" cy="19" r="4.2" />
      <path d="M3.5 36 C3.5 30 6.5 27 11 27 C12.5 27 13.8 27.3 15 28 M44.5 36 C44.5 30 41.5 27 37 27 C35.5 27 34.2 27.3 33 28" />
      <path d="M4 41 H44" opacity="0.6" />
    </>
  ),
  // Sun setting over the horizon
  retirement: (f) => (
    <>
      <path d="M12 32 A12 12 0 0 1 36 32 Z" fill={f} />
      <path d="M4 32 H44" />
      <path d="M9 37 H39 M15 42 H33" opacity="0.65" />
      <path d="M24 14 V9 M11.5 19.5 L8 16 M36.5 19.5 L40 16 M6 27 H3 M45 27 H42" />
      <path d="M33 10 C35 8 37 8 38 10 C39 8 41 8 42 10" opacity="0.8" />
    </>
  ),
  // Balloon with a question mark
  "gender-reveal": (f) => (
    <>
      <path d="M24 33 C14 30 10 22 10 17 C10 9.5 16.5 4 24 4 C31.5 4 38 9.5 38 17 C38 22 34 30 24 33 Z" fill={f} />
      <path d="M22 33 h4 l-2 3 Z" />
      <path d="M24 36 C21 39 27 41 24 45" />
      <path d="M20 14 C20 11 22 9.5 24.3 9.5 C26.8 9.5 28.5 11.2 28.5 13.4 C28.5 16.5 24.5 16.8 24.5 20.5" />
      <path d="M24.5 25 h0.01" strokeWidth="3" />
    </>
  ),
  // ---------- events added in catalogue v6 ----------
  // Christmas tree with a star
  christmas: (f) => (
    <>
      <path d="M24 9 L35 22 H29.5 L38 32 H31 L40 41 H8 L17 32 H10 L18.5 22 H13 Z" fill={f} />
      <path d="M21 41 V45 H27 V41" />
      <path d="M24 3 L25.3 6 L28.5 6.2 L26 8.2 L26.9 11.3 L24 9.6 L21.1 11.3 L22 8.2 L19.5 6.2 L22.7 6 Z" />
      <path d="M18 26 C22 28 26 28 30 25 M15 35 C21 38 28 38 33 34" opacity="0.6" />
      <path d="M20.5 30.5 h0.01 M28 29 h0.01 M24 36.5 h0.01 M17.5 38 h0.01 M31 38 h0.01" strokeWidth="3" />
    </>
  ),
  // Champagne bottle popping with confetti
  "new-year": (f) => (
    <>
      <path d="M21 44 H31 V27 C31 23 29 21.5 28 19 V12 H24 V19 C23 21.5 21 23 21 27 Z" fill={f} />
      <path d="M23.5 12 H28.5 M21 32 H31" />
      <path d="M26 9 C25 6 27 4 29 3" />
      <path d="M33 10 L36 7 M35 15 H39 M33 5 L34 2" opacity="0.85" />
      <path d="M12 12 l1.5 3 M9 20 h3 M14 6 l0.5 3" opacity="0.7" />
      <path d="M40 22 l2 2 l-2 2 l-2 -2 Z M8 30 l2 2 l-2 2 l-2 -2 Z" />
    </>
  ),
  // Diya oil lamp with flame
  diwali: (f) => (
    <>
      <path d="M6 28 C9 36 16 40 24 40 C32 40 39 36 42 28 C34 30 14 30 6 28 Z" fill={f} />
      <path d="M42 28 L45 25" />
      <path d="M17 40 C17 43 20 44 24 44 C28 44 31 43 31 40" opacity="0.8" />
      <path d="M24 26 C19 21 21 15 24 8 C27 15 29 21 24 26 Z" />
      <path d="M24 23 C22.5 21 23 18 24 15.5 C25 18 25.5 21 24 23 Z" opacity="0.7" />
      <path d="M12 14 l1 2 M36 14 l-1 2 M8 21 h2 M40 21 h-2" opacity="0.75" />
    </>
  ),
  // Colour powder bowl with a splash
  holi: (f) => (
    <>
      <path d="M7 30 H41 C41 38 34 43 24 43 C14 43 7 38 7 30 Z" fill={f} />
      <path d="M11 30 C11 25 16 22 21 24 C23 19 30 19 32 24 C36 23 39 26 37 30" />
      <circle cx="13" cy="12" r="3.5" fill={f} />
      <circle cx="24" cy="7" r="2.5" />
      <circle cx="35" cy="13" r="4" fill={f} />
      <path d="M18 17 h0.01 M29 16 h0.01 M41 20 h0.01 M7 20 h0.01" strokeWidth="3" />
    </>
  ),
  // Decorated egg
  easter: (f) => (
    <>
      <path d="M24 5 C33 5 39 19 39 29 C39 38 32 44 24 44 C16 44 9 38 9 29 C9 19 15 5 24 5 Z" fill={f} />
      <path d="M10 25 L15 21 L20 25 L24 21 L28 25 L33 21 L38 25" />
      <path d="M9.5 33 H38.5" opacity="0.75" />
      <path d="M16 38.5 h0.01 M24 38.5 h0.01 M32 38.5 h0.01 M19 14 h0.01 M29 14 h0.01" strokeWidth="2.8" />
    </>
  ),
  // Kite with a tail
  basant: (f) => (
    <>
      <path d="M26 4 L42 20 L26 36 L10 20 Z" fill={f} />
      <path d="M26 4 V36 M10 20 H42" opacity="0.8" />
      <path d="M26 36 C24 40 20 39 18 42 C16 45 12 44 10 46" />
      <path d="M21 39.5 l-2.5 -2 l0.5 3 Z M14 44 l-2.5 -2 l0.5 3 Z" />
    </>
  ),
  // Two hearts
  valentines: (f) => (
    <>
      <path d="M19 40 C9 32 5 26 5 20 a7 7 0 0 1 14 -2 a7 7 0 0 1 14 2 C33 26 29 32 19 40 Z" fill={f} />
      <path d="M33 31 C38 27 43 23 43 18 a5 5 0 0 0 -10 -1.5 a5 5 0 0 0 -4 -3" />
      <path d="M9.5 20 a4 4 0 0 1 4 -4" opacity="0.7" />
      <path d="M40 6 v4 M38 8 h4" opacity="0.8" />
    </>
  ),
  // Pakistan flag
  "independence-day": (f) => (
    <>
      <path d="M7 5 V45" />
      <rect x="7" y="7" width="35" height="24" rx="1.5" fill={f} />
      <path d="M16 7 V31" opacity="0.8" />
      <path d="M31 12 A7.5 7.5 0 1 0 34.5 24 A6 6 0 1 1 31 12 Z" />
      <path d="M33.5 14.5 L34.3 16.5 L36.4 16.6 L34.8 17.9 L35.3 20 L33.5 18.8 L31.7 20 L32.2 17.9 L30.6 16.6 L32.7 16.5 Z" />
    </>
  ),
  // Pumpkin
  halloween: (f) => (
    <>
      <path d="M24 14 C34 12 43 18 43 28 C43 37 36 42 24 42 C12 42 5 37 5 28 C5 18 14 12 24 14 Z" fill={f} />
      <path d="M24 14 C19 19 18 36 24 42 C30 36 29 19 24 14" opacity="0.75" />
      <path d="M24 14 C23 10 24 7 27 5" />
      <path d="M14 26 l3.5 -3 l3.5 3 Z M27 26 l3.5 -3 l3.5 3 Z" />
      <path d="M15 32 C18 36 30 36 33 32 L30 33.5 L27 32 L24 34 L21 32 L18 33.5 Z" />
    </>
  ),
  // Baby onesie
  "baby-welcome": (f) => (
    <>
      <path d="M17 6 C19 10 29 10 31 6 L42 12 L38 21 L34 19 V33 C34 37 30 40 28 41 V44 H20 V41 C18 40 14 37 14 33 V19 L10 21 L6 12 Z" fill={f} />
      <path d="M17 6 C19 13 29 13 31 6" opacity="0.8" />
      <path d="M24 30 C21.5 28 20.5 26.5 20.5 25.2 a1.8 1.8 0 0 1 3.5 -0.5 a1.8 1.8 0 0 1 3.5 0.5 C27.5 26.5 26.5 28 24 30 Z" />
      <path d="M21 44 h0.01 M27 44 h0.01" strokeWidth="2.6" />
    </>
  ),
  // Trophy
  sports: (f) => (
    <>
      <path d="M14 6 H34 V18 C34 25 29.5 29 24 29 C18.5 29 14 25 14 18 Z" fill={f} />
      <path d="M14 10 H7 C7 17 10 21 15 22 M34 10 H41 C41 17 38 21 33 22" />
      <path d="M24 29 V35 M17 41 H31 L29.5 35 H18.5 Z" />
      <path d="M14 44 H34" />
      <path d="M24 11 L25.3 14 L28.5 14.2 L26 16.2 L26.9 19.3 L24 17.6 L21.1 19.3 L22 16.2 L19.5 14.2 L22.7 14 Z" opacity="0.85" />
    </>
  ),
  // A single rose (remembrance)
  "memorial-dua": (f) => (
    <>
      <path d="M24 20 C17 20 14 15 15 9 C18 11 20 9 24 6 C28 9 30 11 33 9 C34 15 31 20 24 20 Z" fill={f} />
      <path d="M24 6 C21 9 21 13 24 15 C27 13 27 9 24 6" opacity="0.7" />
      <path d="M24 20 V44" />
      <path d="M24 30 C19 29 15 25 15 22 C19 22 23 25 24 30 Z M24 36 C29 35 33 31 33 28 C29 28 25 31 24 36 Z" />
    </>
  ),
};

export const hasCategoryArt = (id: string) => id in ICONS;

export function CategoryIcon({ id, emoji, color, className = "h-10 w-10" }: { id: string; emoji: string; color: string; className?: string }) {
  const draw = ICONS[id];
  if (!draw) return <span className="leading-none">{emoji}</span>;
  return <GoldIcon gradId={`cig-${id}`} draw={draw} fill={`${color}55`} className={className} />;
}

/** Icons for the home page feature grid, in the same gold line style. */
const FEATURE_ICONS = {
  // Calendar joined by a link
  functions: (f: string) => (
    <>
      <rect x="6" y="9" width="28" height="26" rx="3" fill={f} />
      <path d="M6 17 H34 M13 6 V12 M27 6 V12" />
      <path d="M12 23 h3 M19 23 h3 M26 23 h3 M12 29 h3 M19 29 h3" strokeWidth="2.4" />
      <path d="M33 30 l3 -3 a4.2 4.2 0 0 1 6 6 l-3 3 M37 40 l-3 3 a4.2 4.2 0 0 1 -6 -6 l3 -3 M33.5 38.5 l5 -5" />
    </>
  ),
  // Envelope with the guest's name card
  guests: (f: string) => (
    <>
      <path d="M6 20 L24 8 L42 20 V40 H6 Z" fill={f} />
      <path d="M11 16 V30 M37 16 V30 M11 13 H37" opacity="0.55" />
      <circle cx="24" cy="20" r="3.6" />
      <path d="M17.5 31 C17.5 26.5 20.5 25 24 25 C27.5 25 30.5 26.5 30.5 31" />
      <path d="M6 20 L24 33 L42 20 M6 40 L19 29.5 M42 40 L29 29.5" />
    </>
  ),
  // Bar chart with a rising trend
  headcount: (f: string) => (
    <>
      <rect x="9" y="27" width="7" height="13" rx="1.5" fill={f} />
      <rect x="20.5" y="19" width="7" height="21" rx="1.5" fill={f} />
      <rect x="32" y="12" width="7" height="28" rx="1.5" fill={f} />
      <path d="M5 42 H43" />
      <path d="M8 20 L20 12 L27 15 L39 6 M34 6 H39 V11" opacity="0.85" />
    </>
  ),
  // Bell with ringing waves
  reminders: (f: string) => (
    <>
      <path d="M13 33 V22 C13 15.5 17.5 11 24 11 C30.5 11 35 15.5 35 22 V33 L38 37 H10 Z" fill={f} />
      <path d="M24 11 V7.5" />
      <path d="M20 40.5 a4 4 0 0 0 8 0" />
      <path d="M7 15 C8 11 10 8.5 13 7 M41 15 C40 11 38 8.5 35 7" opacity="0.8" />
      <circle cx="36" cy="13" r="4" />
    </>
  ),
  // Photo with a music note
  media: (f: string) => (
    <>
      <rect x="5" y="12" width="26" height="22" rx="3" fill={f} />
      <path d="M5 29 L13 21 L19 27 L23 23 L31 31" />
      <circle cx="23.5" cy="18.5" r="2.4" />
      <path d="M36 35 V14 L44 12 V31" />
      <ellipse cx="33" cy="35.5" rx="3.3" ry="2.6" />
      <ellipse cx="41" cy="31.5" rx="3.3" ry="2.6" />
    </>
  ),
  // QR code
  qr: (f: string) => (
    <>
      {[
        [7, 7],
        [29, 7],
        [7, 29],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="12" height="12" rx="2" fill={f} />
          <rect x={x + 4} y={y + 4} width="4" height="4" rx="0.6" />
        </g>
      ))}
      <path d="M29 29 h4 v4 M37 29 h4 M41 33 v8 h-4 M29 37 v4 h4 M33 41 v-4 h4 v-4" />
      <path d="M24 7 v6 M24 17 v6 h-5 M7 24 h6 M17 24 h3" opacity="0.8" />
    </>
  ),
  // Padlock with keyhole and a shield glow
  privacy: (f: string) => (
    <>
      <path d="M16 21 V15 a8 8 0 0 1 16 0 V21" />
      <rect x="10" y="21" width="28" height="21" rx="4" fill={f} />
      <circle cx="24" cy="29.5" r="3" />
      <path d="M24 32.5 V36.5" />
      <path d="M6 10 L8 12 M42 10 L40 12 M24 2.5 V4.5" opacity="0.75" />
    </>
  ),
  // Two speech bubbles: Latin "A" and an Urdu letter stroke
  languages: (f: string) => (
    <>
      <path d="M5 9 H27 a3 3 0 0 1 3 3 V25 a3 3 0 0 1 -3 3 H14 L8 33 V28 H5 a3 3 0 0 1 -3 -3 V12 a3 3 0 0 1 3 -3 Z" fill={f} />
      <path d="M11 24 L16 13 L21 24 M12.8 20 H19.2" />
      <path d="M21 32 V30 a3 3 0 0 1 3 -3 H43 a3 3 0 0 1 3 3 V41 a3 3 0 0 1 -3 3 H40 V48 L35 44 H24 a3 3 0 0 1 -3 -3 Z" transform="translate(0 -4)" />
      <path d="M27 28.5 C26.5 32 28.5 33.5 33 33.5 C37.5 33.5 39.5 32 39 28.5" />
      <path d="M33 37 h0.01" strokeWidth="2.8" />
    </>
  ),
} satisfies Record<string, Draw>;

export type FeatureIconName = keyof typeof FEATURE_ICONS;

export function FeatureIcon({ name, className = "h-10 w-10" }: { name: FeatureIconName; className?: string }) {
  return <GoldIcon gradId={`fig-${name}`} draw={FEATURE_ICONS[name]} fill="#e7c36a2e" className={className} />;
}

function GoldIcon({ gradId, draw, fill, className }: { gradId: string; draw: Draw; fill: string; className: string }) {
  // Same id for every copy of an icon is fine: the gradient definitions are identical.
  const grad = gradId;
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={grad} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="48" y2="48">
          <stop offset="0%" stopColor="#fbe7a6" />
          <stop offset="45%" stopColor="#e7c36a" />
          <stop offset="100%" stopColor="#b8862b" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${grad})`} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        {draw(fill)}
      </g>
    </svg>
  );
}
