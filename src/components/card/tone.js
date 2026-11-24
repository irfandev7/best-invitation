/*
 * Tiny colour helpers for the card renderer. Everything is computed in JS (not with CSS
 * color-mix) so the output is plain hex/rgba that html-to-image and every browser capture.
 */

function parse(hex) {
  if (typeof hex !== "string") return null;
  let s = hex.trim().replace(/^#/, "");
  if (s.length === 3) s = s.replace(/./g, (c) => c + c);
  if (!/^[0-9a-fA-F]{6}$/.test(s)) return null;
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
}

const toHex = (rgb) => "#" + rgb.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");

/** Blend colour a towards colour b by t (0..1). Unknown colours are returned unchanged. */
export function mix(a, b, t) {
  const x = parse(a);
  const y = parse(b);
  if (!x || !y) return a;
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
}

/** Same colour with an alpha channel, as rgba(). */
export function alpha(c, a) {
  const x = parse(c);
  if (!x) return c;
  return `rgba(${x[0]}, ${x[1]}, ${x[2]}, ${Math.round(a * 1000) / 1000})`;
}

/** Relative luminance (0 = black, 1 = white). */
export function luminance(c) {
  const x = parse(c);
  if (!x) return 0.5;
  const [r, g, b] = x.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const isDark = (c) => luminance(c) < 0.18;

/**
 * Stops for a metallic "foil" sheen built from one base colour:
 * shadow → highlight → base → soft highlight → shadow.
 */
export function foilStops(c) {
  return [
    [0, mix(c, "#000000", 0.28)],
    [0.28, mix(c, "#ffffff", 0.42)],
    [0.5, c],
    [0.72, mix(c, "#ffffff", 0.22)],
    [1, mix(c, "#000000", 0.22)],
  ];
}
