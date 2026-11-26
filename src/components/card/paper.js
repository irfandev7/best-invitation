import { alpha, mix } from "./tone";

/** An SVG noise texture as a CSS url(). `color` is the ink of the grain. */
const noise = (freq, octaves, opacity, color = "#000000", extra = "") => {
  const [r, g, b] = [1, 3, 5].map((i) => (parseInt(color.slice(i, i + 2), 16) / 255).toFixed(3));
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${octaves}' stitchTiles='stitch'${extra}/><feColorMatrix values='0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  0 0 0 ${opacity} 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`,
  )}")`;
};

/** Lit, crumpled-paper relief. */
const relief = (freq, color) =>
  `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='c'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' seed='7'/><feDiffuseLighting lighting-color='${color}' surfaceScale='2.2'><feDistantLight azimuth='45' elevation='55'/></feDiffuseLighting></filter><rect width='100%' height='100%' filter='url(#c)'/></svg>`,
  )}")`;

/**
 * The feel of the card background ("Choose the paper"): `id` is "family" or "family:variant"
 * (deep = stronger, gold = tinted with the card's gold). Returns a style for an absolutely
 * placed overlay drawn over the colours and under the artwork, or null for plain paper.
 */
export function paperStyle(id, p, dark) {
  const [family, variant = ""] = String(id || "smooth").split(":");
  const k = variant.includes("deep") ? 1.7 : 1;
  const ink = variant.includes("gold") ? p.primary : dark ? "#ffffff" : "#000000";
  const a = (v) => alpha(ink, Math.min(1, v * k));
  const blend = dark ? "screen" : "multiply";
  const o = (v) => Math.min(1, v * k);

  switch (family) {
    case "linen":
      return { backgroundImage: `repeating-linear-gradient(0deg, ${a(0.045)} 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, ${a(0.04)} 0 1px, transparent 1px 3px)` };
    case "canvas":
      return { backgroundImage: `repeating-linear-gradient(45deg, ${a(0.05)} 0 2px, transparent 2px 5px), repeating-linear-gradient(-45deg, ${a(0.05)} 0 2px, transparent 2px 5px)` };
    case "handmade":
      return {
        backgroundImage: `${noise(0.75, 3, o(0.3), ink)}, ${noise(0.04, 2, o(0.16), ink)}`,
        backgroundSize: "240px 240px, 480px 480px",
        mixBlendMode: blend,
        boxShadow: `inset 0 0 2.4cqw ${alpha(mix(p.bg, "#000000", 0.4), dark ? 0.6 : 0.22)}`,
      };
    case "cotton":
      return { backgroundImage: noise(1.2, 2, o(0.22), ink), backgroundSize: "200px 200px", mixBlendMode: blend };
    case "silk":
      return {
        backgroundImage: `linear-gradient(115deg, transparent 18%, ${alpha("#ffffff", (dark ? 0.1 : 0.32) * k)} 30%, transparent 42%, transparent 58%, ${alpha("#ffffff", (dark ? 0.08 : 0.26) * k)} 70%, transparent 82%), repeating-linear-gradient(115deg, ${a(0.035)} 0 2px, transparent 2px 5px)`,
      };
    case "satin":
      return { backgroundImage: `radial-gradient(80% 40% at 30% 20%, ${alpha("#ffffff", (dark ? 0.12 : 0.4) * k)}, transparent 70%), radial-gradient(70% 35% at 75% 75%, ${alpha(variant.includes("gold") ? p.primary : "#ffffff", (dark ? 0.1 : 0.3) * k)}, transparent 70%)` };
    case "shimmer":
      return {
        backgroundImage: `radial-gradient(${alpha(mix(p.primary, "#ffffff", 0.4), o(0.55))} 0.5px, transparent 0.9px), radial-gradient(${alpha(p.primary, o(0.4))} 0.6px, transparent 1px)`,
        backgroundSize: "9px 9px, 14px 14px",
        backgroundPosition: "0 0, 4px 7px",
      };
    case "glitter":
      return {
        backgroundImage: `radial-gradient(${alpha(mix(p.primary, "#ffffff", 0.5), o(0.8))} 1px, transparent 1.6px), radial-gradient(${alpha(p.accent, o(0.55))} 0.8px, transparent 1.4px), radial-gradient(${alpha("#ffffff", o(0.6))} 0.6px, transparent 1.2px)`,
        backgroundSize: "23px 19px, 31px 27px, 17px 13px",
        backgroundPosition: "0 0, 9px 11px, 5px 3px",
      };
    case "marble":
      return { backgroundImage: noise(0.012, 4, o(dark ? 0.22 : 0.2), ink, " seed='4'"), backgroundSize: "100% 100%", mixBlendMode: blend, opacity: 0.6 };
    case "parchment":
      return {
        backgroundImage: `${noise(0.02, 3, o(0.18), "#7a5a2a")}, radial-gradient(120% 90% at 50% 50%, transparent 55%, ${alpha("#6b4a1e", o(0.28))} 100%)`,
        backgroundSize: "100% 100%, 100% 100%",
        mixBlendMode: dark ? "overlay" : "multiply",
      };
    case "kraft":
      return { backgroundImage: `${noise(0.9, 2, o(0.25), "#4a3418")}, linear-gradient(${alpha("#a67c52", o(0.22))}, ${alpha("#a67c52", o(0.22))})`, backgroundSize: "200px 200px, 100% 100%", mixBlendMode: dark ? "overlay" : "multiply" };
    case "watercolor":
      return {
        backgroundImage: `radial-gradient(40% 30% at 20% 25%, ${alpha(p.accent, o(0.22))}, transparent 70%), radial-gradient(45% 30% at 80% 70%, ${alpha(p.primary, o(0.18))}, transparent 70%), radial-gradient(35% 25% at 60% 15%, ${alpha(p.bg2, o(0.4))}, transparent 70%), ${noise(0.03, 3, o(0.12), ink)}`,
        backgroundSize: "100% 100%, 100% 100%, 100% 100%, 100% 100%",
      };
    case "velvet":
      return { backgroundImage: `radial-gradient(120% 90% at 50% 40%, ${alpha("#ffffff", (dark ? 0.06 : 0.12) * k)}, transparent 60%), ${noise(1.6, 1, o(0.14), dark ? "#000000" : ink)}`, backgroundSize: "100% 100%, 160px 160px", boxShadow: `inset 0 0 6cqw ${alpha("#000000", dark ? 0.5 : 0.18)}` };
    case "dots":
      return { backgroundImage: `radial-gradient(${a(0.12)} 18%, transparent 20%)`, backgroundSize: "4.2cqw 4.2cqw" };
    case "pinstripe":
      return { backgroundImage: `repeating-linear-gradient(90deg, ${a(0.08)} 0 1px, transparent 1px 2.4cqw)` };
    case "stripes":
      return { backgroundImage: `repeating-linear-gradient(90deg, ${a(0.05)} 0 3cqw, transparent 3cqw 6cqw)` };
    case "chevron":
      return { backgroundImage: `linear-gradient(135deg, ${a(0.06)} 25%, transparent 25%), linear-gradient(225deg, ${a(0.06)} 25%, transparent 25%)`, backgroundSize: "6cqw 6cqw" };
    case "herringbone":
      return { backgroundImage: `repeating-linear-gradient(45deg, ${a(0.06)} 0 1px, transparent 1px 1.6cqw), repeating-linear-gradient(-45deg, ${a(0.04)} 0 1px, transparent 1px 1.6cqw)`, backgroundSize: "3.2cqw 3.2cqw, 3.2cqw 3.2cqw", backgroundPosition: "0 0, 1.6cqw 0" };
    case "grid":
      return { backgroundImage: `linear-gradient(${a(0.07)} 1px, transparent 1px), linear-gradient(90deg, ${a(0.07)} 1px, transparent 1px)`, backgroundSize: "4cqw 4cqw" };
    case "lattice":
      return { backgroundImage: `linear-gradient(45deg, transparent 47%, ${a(0.09)} 48% 52%, transparent 53%), linear-gradient(-45deg, transparent 47%, ${a(0.09)} 48% 52%, transparent 53%)`, backgroundSize: "7cqw 7cqw" };
    case "terrazzo":
      return {
        backgroundImage: `radial-gradient(${alpha(p.accent, o(0.35))} 22%, transparent 24%), radial-gradient(${alpha(p.primary, o(0.3))} 14%, transparent 16%), radial-gradient(${a(0.18)} 10%, transparent 12%)`,
        backgroundSize: "11cqw 9cqw, 7cqw 13cqw, 5cqw 6cqw",
        backgroundPosition: "0 0, 3cqw 5cqw, 1cqw 2cqw",
      };
    case "foil":
      return {
        backgroundImage: `linear-gradient(30deg, transparent 46%, ${alpha(p.primary, o(0.45))} 47% 53%, transparent 54%), linear-gradient(-60deg, transparent 46%, ${alpha(mix(p.primary, "#ffffff", 0.4), o(0.4))} 47% 52%, transparent 53%)`,
        backgroundSize: "13cqw 17cqw, 19cqw 11cqw",
        backgroundPosition: "0 0, 7cqw 5cqw",
      };
    case "crumpled":
      return { backgroundImage: relief(0.025, dark ? "#777777" : "#ffffff"), backgroundSize: "100% 100%", mixBlendMode: dark ? "overlay" : "multiply", opacity: o(0.45) };
    case "rays":
      return { backgroundImage: `repeating-conic-gradient(from 0deg at 50% 38%, ${a(0.05)} 0deg 4deg, transparent 4deg 10deg)` };
    case "washi":
      return { backgroundImage: `${noise("0.004 0.18", 2, o(0.2), ink)}, ${noise(0.6, 2, o(0.1), ink)}`, backgroundSize: "100% 100%, 200px 200px", mixBlendMode: blend };
    default:
      return null;
  }
}
