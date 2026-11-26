/**
 * Sample "photos" for the home page demo invitation, drawn as SVG so no stock images are needed.
 * Each returns a data URL (400 x 500).
 */

const url = (body, defs = "") =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${body}</svg>`)}`;

const range = (n) => Array.from({ length: n }, (_, i) => i);
const rnd = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;

/** The couple under a Mughal arch at dusk. */
const couple = () =>
  url(
    `<rect width="400" height="500" fill="url(#sky)"/>
     ${range(40).map((i) => `<circle cx="${rnd(i + 3, 400)}" cy="${rnd(i + 11, 260)}" r="${0.6 + rnd(i, 1.4)}" fill="#fff" opacity="${0.3 + rnd(i + 5, 0.6)}"/>`).join("")}
     <circle cx="300" cy="95" r="34" fill="#fff4d6"/><circle cx="315" cy="86" r="30" fill="url(#sky2)"/>
     <ellipse cx="200" cy="470" rx="260" ry="60" fill="#2a0a14"/>
     <path d="M40 500 V250 C40 160 130 130 170 100 C190 85 196 70 200 50 C204 70 210 85 230 100 C270 130 360 160 360 250 V500 Z" fill="none" stroke="#e6c068" stroke-width="5"/>
     <path d="M58 500 V255 C58 175 140 145 178 118 C192 108 197 96 200 84 C203 96 208 108 222 118 C260 145 342 175 342 255 V500 Z" fill="none" stroke="#e6c068" stroke-opacity=".45" stroke-width="2"/>
     <g fill="#1a0610">
       <circle cx="168" cy="268" r="20"/>
       <path d="M168 246 C140 250 132 300 128 360 L118 470 L222 470 L206 330 C200 300 196 262 168 246 Z"/>
       <path d="M150 262 C120 300 104 380 96 470 L130 470 C136 400 146 330 160 290 Z" opacity=".75"/>
       <circle cx="238" cy="262" r="19"/>
       <path d="M216 252 C222 228 256 228 262 252 C258 244 220 244 216 252 Z"/>
       <path d="M214 290 C214 280 262 280 262 290 L268 470 L208 470 Z"/>
     </g>
     <path d="M206 330 C214 318 222 318 230 326" stroke="#e6c068" stroke-width="3" fill="none"/>
     ${range(18).map((i) => `<circle cx="${60 + i * 16.5}" cy="${480 - Math.abs(Math.sin(i)) * 8}" r="3" fill="#ffcf6b" opacity=".85"/>`).join("")}`,
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b0a24"/><stop offset=".55" stop-color="#8c2a4b"/><stop offset="1" stop-color="#f2a65a"/></linearGradient>
     <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d0f2c"/><stop offset="1" stop-color="#5a1838"/></linearGradient>`,
  );

/** A hand with fresh mehndi. */
const mehndi = () =>
  url(
    `<rect width="400" height="500" fill="url(#bg)"/>
     ${range(10).map((i) => `<circle cx="${rnd(i + 2, 400)}" cy="${rnd(i + 7, 500)}" r="${18 + rnd(i, 30)}" fill="#ffffff" opacity=".18"/>`).join("")}
     <path d="M150 500 C150 430 130 400 120 340 C112 300 96 250 104 236 C114 222 132 240 140 270 L150 300 L146 170 C146 150 172 150 172 170 L176 260 L178 140 C178 118 206 118 206 140 L206 258 L214 150 C216 130 242 132 240 154 L234 266 L250 190 C254 172 278 178 274 198 L256 320 C250 360 252 420 256 500 Z" fill="#e9b98f"/>
     <g fill="none" stroke="#7a2e0e" stroke-width="2.4" stroke-linecap="round">
       <circle cx="196" cy="370" r="34"/><circle cx="196" cy="370" r="22"/><circle cx="196" cy="370" r="8" fill="#7a2e0e"/>
       ${range(12).map((i) => { const a = (i / 12) * Math.PI * 2; return `<path d="M${196 + Math.cos(a) * 34} ${370 + Math.sin(a) * 34} q ${Math.cos(a) * 10} ${Math.sin(a) * 10} ${Math.cos(a + 0.4) * 16} ${Math.sin(a + 0.4) * 16}"/>`; }).join("")}
       <path d="M150 440 C170 425 222 425 244 440"/><path d="M152 456 C172 442 222 442 246 456"/>
       ${range(9).map((i) => `<circle cx="${156 + i * 11}" cy="${470}" r="2.5" fill="#7a2e0e"/>`).join("")}
       <path d="M160 180 v60 M190 160 v80 M220 168 v70 M262 205 l-8 50"/>
       ${[160, 190, 220].map((x) => range(4).map((j) => `<circle cx="${x}" cy="${190 + j * 16}" r="3" fill="#7a2e0e"/>`).join("")).join("")}
       <path d="M118 262 c10 6 16 20 18 32"/>
     </g>`,
    `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9d976"/><stop offset="1" stop-color="#f39f86"/></linearGradient>`,
  );

/** Two rings on a velvet box. */
const rings = () =>
  url(
    `<rect width="400" height="500" fill="url(#bg)"/>
     <ellipse cx="200" cy="360" rx="150" ry="40" fill="#000" opacity=".3"/>
     <path d="M60 330 Q200 290 340 330 L340 380 Q200 420 60 380 Z" fill="#5c0a1a"/>
     <path d="M60 330 Q200 290 340 330 Q200 360 60 330 Z" fill="#7d1428"/>
     <g fill="none" stroke-width="11"><ellipse cx="168" cy="262" rx="52" ry="58" stroke="url(#gold)"/><ellipse cx="238" cy="270" rx="48" ry="54" stroke="url(#gold)"/></g>
     <path d="M156 196 l12 -18 l12 18 l-12 14 z" fill="#e8f6ff" stroke="#bcdcf0" stroke-width="2"/>
     ${[[110, 150, 10], [300, 180, 14], [270, 120, 8], [130, 420, 7], [320, 410, 9]].map(([x, y, r]) => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="#ffe9a8"/>`).join("")}`,
    `<radialGradient id="bg" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#4a1028"/><stop offset="1" stop-color="#14030a"/></radialGradient>
     <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6d1f"/><stop offset=".45" stop-color="#fff1b8"/><stop offset=".6" stop-color="#d4af37"/><stop offset="1" stop-color="#8a6d1f"/></linearGradient>`,
  );

/** Marigold garlands and diyas. */
const marigold = () =>
  url(
    `<rect width="400" height="500" fill="url(#bg)"/>
     ${range(7).map((s) => {
       const x = 30 + s * 57;
       const len = 6 + (s % 3) * 2;
       return `<line x1="${x}" y1="0" x2="${x}" y2="${len * 26}" stroke="#7a4a00" stroke-width="1.5"/>` + range(len).map((j) => `<circle cx="${x}" cy="${14 + j * 26}" r="12" fill="${j % 2 ? "#ff8c00" : "#ffc300"}"/><circle cx="${x}" cy="${14 + j * 26}" r="5" fill="${j % 2 ? "#e05d00" : "#f08c00"}"/>`).join("");
     }).join("")}
     ${[90, 200, 310].map((x) => `<ellipse cx="${x}" cy="455" rx="38" ry="14" fill="#8b3a0e"/><path d="M${x - 38} 455 Q${x} 490 ${x + 38} 455 Z" fill="#b5541c"/><ellipse cx="${x}" cy="425" rx="22" ry="34" fill="url(#glow)"/><path d="M${x} 400 C${x + 10} 420 ${x + 8} 440 ${x} 448 C${x - 8} 440 ${x - 10} 420 ${x} 400 Z" fill="#ffd166"/><path d="M${x} 416 C${x + 5} 428 ${x + 4} 440 ${x} 446 C${x - 4} 440 ${x - 5} 428 ${x} 416 Z" fill="#fff3c4"/>`).join("")}`,
    `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c1a00"/><stop offset="1" stop-color="#2a0a00"/></linearGradient>
     <radialGradient id="glow"><stop offset="0" stop-color="#ffcf6b" stop-opacity=".8"/><stop offset="1" stop-color="#ffcf6b" stop-opacity="0"/></radialGradient>`,
  );

/** The marquee lit up at night. */
const lights = () =>
  url(
    `<rect width="400" height="500" fill="url(#bg)"/>
     ${range(5).map((r) => range(11).map((i) => {
       const x = i * 40;
       const y = 60 + r * 28 + Math.sin((i / 10) * Math.PI) * 30;
       return `<circle cx="${x}" cy="${y}" r="9" fill="url(#bulb)"/><circle cx="${x}" cy="${y}" r="2.6" fill="#fff6d0"/>`;
     }).join("")).join("")}
     <path d="M40 500 L40 300 L200 220 L360 300 L360 500 Z" fill="#fdf2e0"/>
     <path d="M40 300 L200 220 L360 300" fill="none" stroke="#e6c068" stroke-width="4"/>
     <path d="M160 500 V390 C160 360 240 360 240 390 V500 Z" fill="#ffcf6b" opacity=".85"/>
     ${range(6).map((i) => `<path d="M${60 + i * 52} 320 v150" stroke="#e6c068" stroke-width="2" opacity=".6"/>`).join("")}
     ${range(14).map((i) => `<circle cx="${50 + i * 23}" cy="${300 + (i < 7 ? -i * 11 : -(13 - i) * 11)}" r="3" fill="#ffcf6b"/>`).join("")}`,
    `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1026"/><stop offset="1" stop-color="#2a1640"/></linearGradient>
     <radialGradient id="bulb"><stop offset="0" stop-color="#ffd98a"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>`,
  );

/** A bouquet of roses. */
const roses = () =>
  url(
    `<rect width="400" height="500" fill="url(#bg)"/>
     ${range(9).map((i) => `<path d="M200 470 Q${120 + i * 20} 380 ${90 + i * 28} ${300 - (i % 3) * 30}" stroke="#4f7a3a" stroke-width="4" fill="none"/>`).join("")}
     ${range(9).map((i) => {
       const x = 90 + i * 28;
       const y = 290 - (i % 3) * 30 - (i % 2) * 40;
       const c = ["#c9184a", "#ff4d6d", "#ff8fa3", "#b5174a"][i % 4];
       return `<circle cx="${x}" cy="${y}" r="30" fill="${c}"/><path d="M${x - 14} ${y} a14 14 0 1 1 14 14 a9 9 0 1 1 -9 -9 a5 5 0 1 1 5 5" fill="none" stroke="#ffffff" stroke-opacity=".45" stroke-width="3"/>`;
     }).join("")}
     ${range(6).map((i) => `<ellipse cx="${100 + i * 40}" cy="${330 + (i % 2) * 20}" rx="16" ry="7" fill="#6a9a4a" transform="rotate(${i % 2 ? 30 : -30} ${100 + i * 40} ${330 + (i % 2) * 20})"/>`).join("")}
     <path d="M150 470 L200 380 L250 470 Z" fill="#f7e1d7"/><path d="M175 470 L200 420 L225 470 Z" fill="#e8b4a0"/>`,
    `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0f3"/><stop offset="1" stop-color="#ffd6e0"/></linearGradient>`,
  );

export function demoPhotos() {
  return [couple(), mehndi(), rings(), marigold(), lights(), roses()];
}
