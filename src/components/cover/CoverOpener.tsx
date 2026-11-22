"use client";

import { motion, type Transition } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";
import type { Cover } from "@/lib/covers";
import type { Palette } from "@/lib/types";
import { CoverFace } from "./CoverFace";
import { CoverFx } from "./CoverFx";

/*
 * A cover over the invitation card, with 17 different ways of opening.
 * stage "closed" shows the cover (gently floating, with a shimmer);
 * "opening" plays the animation and reveals the card underneath.
 */

const EASE = [0.65, 0.05, 0.25, 1] as const;
const t = (delay: number, duration: number, ease: Transition["ease"] = EASE as unknown as Transition["ease"]): Transition => ({ delay, duration, ease });

type Props = {
  cover: Cover;
  p: Palette;
  initials: string;
  names: string;
  opening: boolean;
  /** The invitation card to reveal (an <InvitationCard/>). */
  card: ReactNode;
  /** Small, static rendering for picker thumbnails (no float/shimmer). */
  thumb?: boolean;
};

export function CoverOpener(props: Props) {
  const { cover, opening, thumb } = props;
  if (cover.kind === "envelope") return <Envelope {...props} />;
  return (
    <div className="relative w-full" style={{ aspectRatio: "5 / 7", perspective: 1400, containerType: "inline-size" }}>
      <div className="absolute inset-0" style={{ animation: !thumb && !opening ? "cvfloat 4.5s ease-in-out infinite" : undefined, transformStyle: "preserve-3d" }}>
        <Card {...props} />
        <Kind {...props} />
        <Live {...props} />
        {!thumb && !opening ? <Shimmer /> : null}
      </div>
      <style>{`@keyframes cvfloat{0%,100%{transform:translateY(0) rotateX(3deg) rotateY(-4deg)}50%{transform:translateY(-8px) rotateX(-2deg) rotateY(4deg)}}@keyframes cvshine{0%{background-position:160% 0}100%{background-position:-60% 0}}`}</style>
    </div>
  );
}

/** The real card sits underneath and settles into place as the cover opens. */
function Card({ card, opening, cover }: Props) {
  const zoom = cover.kind === "portal";
  return (
    <motion.div
      className="absolute inset-0 overflow-hidden rounded-xl"
      initial={false}
      animate={
        cover.kind === "scroll"
          ? opening
            ? { clipPath: "inset(0% 0% 0% 0%)" }
            : { clipPath: "inset(47% 0% 47% 0%)" }
          : opening
            ? { scale: 1, opacity: 1 }
            : { scale: zoom ? 0.9 : 0.97, opacity: cover.kind === "veil" ? 0.9 : 1 }
      }
      transition={cover.kind === "scroll" ? t(0.55, 1.4) : t(0.3, 1.2)}
      style={{ boxShadow: "0 30px 60px -20px #000a" }}
    >
      {card}
    </motion.div>
  );
}

function Shimmer() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-[40] rounded-xl"
      style={{ background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.22) 50%, transparent 60%)", backgroundSize: "250% 100%", animation: "cvshine 3.6s ease-in-out infinite" }}
    />
  );
}

/** The cover's looping effect (sparkles, petals, rays...); fades away as the cover opens. */
function Live({ cover, p, opening, thumb }: Props) {
  if (cover.fx === "none") return null;
  return (
    <motion.div className="pointer-events-none absolute inset-0 z-[35]" initial={false} animate={{ opacity: opening ? 0 : 1 }} transition={{ duration: 0.4 }}>
      <CoverFx fx={cover.fx} p={p} lite={thumb} />
    </motion.div>
  );
}

/** Shows only the left or right half of a full cover face, so the art continues across the seam. */
function HalfFace({ side, children }: { side: "left" | "right"; children: ReactNode }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-y-0 w-[200%]" style={{ left: side === "left" ? 0 : "-100%" }}>
        {children}
      </div>
    </div>
  );
}

function Kind(props: Props) {
  const { cover, p, initials, names, opening } = props;
  const face = (opts: { text?: boolean; medallion?: boolean } = {}) => (
    <CoverFace p={p} motif={cover.motif} initials={initials} names={names} id={cover.id} showText={opts.text ?? true} medallion={opts.medallion ?? true} />
  );
  const shadow = "0 20px 50px -15px #000c";

  switch (cover.kind) {
    // ---- two doors swing inwards ----
    case "doors":
      return (
        <div className="absolute inset-0 z-10" style={{ perspective: 1200 }}>
          {(["left", "right"] as const).map((side) => (
            <motion.div
              key={side}
              className="absolute inset-y-0 w-1/2 overflow-hidden"
              style={{ [side]: 0, transformOrigin: side === "left" ? "left center" : "right center", boxShadow: shadow, borderRadius: side === "left" ? "12px 0 0 12px" : "0 12px 12px 0" }}
              initial={false}
              animate={opening ? { rotateY: side === "left" ? -112 : 112, opacity: [1, 1, 0] } : { rotateY: 0, opacity: 1 }}
              transition={t(0.25, 1.5)}
            >
              <HalfFace side={side}>{face()}</HalfFace>
              <div className="absolute top-1/2 h-[9%] w-[3%] -translate-y-1/2 rounded-full" style={{ [side === "left" ? "right" : "left"]: "6%", background: `linear-gradient(${p.accent}, ${p.primary})`, boxShadow: "0 2px 6px #0008" }} />
              <div className="absolute inset-y-0 w-px" style={{ [side === "left" ? "right" : "left"]: 0, background: `${p.primary}aa` }} />
            </motion.div>
          ))}
        </div>
      );

    // ---- curtains gather to the sides ----
    case "curtains":
      return (
        <div className="absolute inset-0 z-10 overflow-hidden rounded-xl">
          {(["left", "right"] as const).map((side) => (
            <motion.div
              key={side}
              className="absolute inset-y-0 w-[51%]"
              style={{ [side]: 0, transformOrigin: side === "left" ? "left top" : "right top" }}
              initial={false}
              animate={opening ? { scaleX: 0.12, skewY: side === "left" ? 3 : -3 } : { scaleX: 1, skewY: 0 }}
              transition={t(0.2, 1.6, [0.7, 0, 0.2, 1])}
            >
              <HalfFace side={side}>{face()}</HalfFace>
              <div className="absolute inset-0" style={{ background: `repeating-linear-gradient(90deg, #0000 0 6%, #00000030 9%, #0000 12%, #ffffff18 14%, #0000 16%)` }} />
            </motion.div>
          ))}
          <motion.div
            className="absolute inset-x-0 top-0 h-[7%]"
            style={{ background: `linear-gradient(${p.primary}, ${p.accent})`, boxShadow: "0 4px 10px #0007" }}
            initial={false}
            animate={opening ? { y: "-110%" } : { y: 0 }}
            transition={t(1.2, 0.6)}
          />
        </div>
      );

    // ---- gatefold card: both halves fold out flat ----
    case "gatefold":
      return (
        <div className="absolute inset-0 z-10" style={{ perspective: 1600 }}>
          {(["left", "right"] as const).map((side) => (
            <motion.div
              key={side}
              className="absolute inset-y-0 w-1/2"
              style={{ [side]: 0, transformOrigin: side === "left" ? "left center" : "right center", transformStyle: "preserve-3d" }}
              initial={false}
              animate={opening ? { rotateY: side === "left" ? -178 : 178, opacity: [1, 1, 1, 0] } : { rotateY: 0, opacity: 1 }}
              transition={t(0.2, 1.7)}
            >
              <div className="absolute inset-0 overflow-hidden" style={{ backfaceVisibility: "hidden", borderRadius: side === "left" ? "12px 0 0 12px" : "0 12px 12px 0", boxShadow: shadow }}>
                <HalfFace side={side}>{face()}</HalfFace>
              </div>
              <div className="absolute inset-0" style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden", background: `linear-gradient(${p.bg2}, ${p.bg})`, border: `1px solid ${p.primary}66`, borderRadius: 12 }} />
            </motion.div>
          ))}
        </div>
      );

    // ---- storybook cover flips open ----
    case "book":
      return (
        <div className="absolute inset-0 z-10" style={{ perspective: 1500 }}>
          <motion.div
            className="absolute inset-0"
            style={{ transformOrigin: "left center", transformStyle: "preserve-3d" }}
            initial={false}
            animate={opening ? { rotateY: -165, opacity: [1, 1, 1, 0] } : { rotateY: 0, opacity: 1 }}
            transition={t(0.25, 1.5)}
          >
            <div className="absolute inset-0 overflow-hidden rounded-r-xl rounded-l-sm" style={{ backfaceVisibility: "hidden", boxShadow: shadow }}>
              {face()}
              <div className="absolute inset-y-0 left-0 w-[7%]" style={{ background: `linear-gradient(90deg, #0008, ${p.primary}55, #0000)` }} />
            </div>
            <div className="absolute inset-0 rounded-xl" style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden", background: `linear-gradient(90deg, ${p.bg}, ${p.bg2})` }} />
          </motion.div>
        </div>
      );

    // ---- rolled scroll unrolls up and down ----
    case "scroll": {
      const rod = (pos: "top" | "bottom") => (
        <motion.div
          className="absolute left-[-4%] right-[-4%] h-[6%] rounded-full"
          style={{ background: `linear-gradient(180deg, ${p.bg}, ${p.primary} 35%, ${p.accent} 50%, ${p.primary} 65%, ${p.bg})`, boxShadow: "0 6px 14px #0009", top: pos === "top" ? "41%" : "53%" }}
          initial={false}
          animate={opening ? { top: pos === "top" ? "-3%" : "97%" } : { top: pos === "top" ? "41%" : "53%" }}
          transition={t(0.55, 1.4)}
        >
          {[0, 1].map((e) => <span key={e} className="absolute top-1/2 h-[160%] w-[3.5%] -translate-y-1/2 rounded-full" style={{ [e ? "right" : "left"]: "-2%", background: p.primary }} />)}
        </motion.div>
      );
      return (
        <div className="absolute inset-0 z-10">
          {/* the paper band with names while rolled */}
          <motion.div
            className="absolute inset-x-[2%] top-[44%] grid h-[12%] place-items-center overflow-hidden"
            style={{ background: `linear-gradient(180deg, ${p.bg2}, ${p.bg})`, borderTop: `1px solid ${p.primary}`, borderBottom: `1px solid ${p.primary}` }}
            initial={false}
            animate={opening ? { opacity: 0 } : { opacity: 1 }}
            transition={t(0.5, 0.3)}
          >
            <div dir="auto" style={{ color: p.primary, fontFamily: "var(--font-script)", fontSize: "6cqw" }} className="truncate px-[10%]">
              {names || initials}
            </div>
          </motion.div>
          {rod("top")}
          {rod("bottom")}
          {/* ribbon & tag */}
          <motion.div
            className="absolute left-1/2 top-[38%] h-[24%] w-[7%] -translate-x-1/2"
            style={{ background: p.accent, boxShadow: "0 2px 8px #0008" }}
            initial={false}
            animate={opening ? { y: "160%", opacity: 0, rotate: 18 } : { y: 0, opacity: 1, rotate: 0 }}
            transition={t(0, 0.6)}
          />
        </div>
      );
    }

    // ---- wax seal cracks, then the cover splits diagonally ----
    case "seal":
      return (
        <div className="absolute inset-0 z-10">
          {[
            { clip: "polygon(0 0, 100% 0, 0 100%)", to: { x: "-70%", y: "-55%", rotate: -8 } },
            { clip: "polygon(100% 0, 100% 100%, 0 100%)", to: { x: "70%", y: "55%", rotate: 8 } },
          ].map((h, i) => (
            <motion.div
              key={i}
              className="absolute inset-0 overflow-hidden rounded-xl"
              style={{ clipPath: h.clip, boxShadow: shadow }}
              initial={false}
              animate={opening ? { ...h.to, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
              transition={t(0.6, 1.3)}
            >
              {face({ text: false })}
              <div dir="auto" className="absolute inset-x-0 top-[62%] text-center" style={{ color: p.primary, fontFamily: "var(--font-script)", fontSize: "8cqw", textShadow: "0 1px 6px #0006" }}>
                {names}
              </div>
            </motion.div>
          ))}
          {(["left", "right"] as const).map((side) => (
            <motion.div
              key={side}
              className="absolute left-1/2 top-[40%] aspect-square w-[34%] -translate-x-1/2 -translate-y-1/2"
              style={{ clipPath: side === "left" ? "polygon(0 0, 52% 0, 44% 50%, 55% 100%, 0 100%)" : "polygon(52% 0, 100% 0, 100% 100%, 55% 100%, 44% 50%)" }}
              initial={false}
              animate={opening ? { x: side === "left" ? "-30%" : "30%", rotate: side === "left" ? -30 : 30, y: "40%", opacity: 0 } : { x: 0, rotate: 0, y: 0, opacity: 1 }}
              transition={t(0.15, 0.7)}
            >
              <WaxSeal p={p} initials={initials} />
            </motion.div>
          ))}
        </div>
      );

    // ---- jharokha shutters inside an arched window ----
    case "shutters":
      return (
        <div className="absolute inset-0 z-10" style={{ perspective: 1200 }}>
          {(["left", "right"] as const).map((side) => (
            <motion.div
              key={side}
              className="absolute top-[10%] bottom-[8%] w-[36%] overflow-hidden"
              style={{
                [side]: "14%",
                transformOrigin: side === "left" ? "left center" : "right center",
                borderTopLeftRadius: side === "left" ? "100% 28%" : 0,
                borderTopRightRadius: side === "right" ? "100% 28%" : 0,
                background: `linear-gradient(${p.bg2}, ${p.bg})`,
                boxShadow: shadow,
              }}
              initial={false}
              animate={opening ? { rotateY: side === "left" ? -115 : 115, opacity: [1, 1, 0] } : { rotateY: 0, opacity: 1 }}
              transition={t(0.45, 1.3)}
            >
              <div className="absolute inset-0" style={{ background: `repeating-linear-gradient(180deg, #0000 0 5%, ${p.primary}55 5.4%, #0000 6%)` }} />
              <div className="absolute inset-[6%] rounded-sm" style={{ border: `1px solid ${p.primary}88`, borderTopLeftRadius: side === "left" ? "100% 26%" : 2, borderTopRightRadius: side === "right" ? "100% 26%" : 2 }} />
            </motion.div>
          ))}
          <motion.svg
            viewBox="0 0 500 700"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            initial={false}
            animate={opening ? { opacity: 0 } : { opacity: 1 }}
            transition={t(1.4, 0.6)}
          >
            <defs>
              <linearGradient id={`jf-${cover.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={p.bg2} />
                <stop offset="1" stopColor={p.bg} />
              </linearGradient>
            </defs>
            <path fillRule="evenodd" d="M0 0 H500 V700 H0 Z M70 644 V230 A180 160 0 0 1 430 230 V644 Z" fill={`url(#jf-${cover.id})`} />
            <path d="M70 644 V230 A180 160 0 0 1 430 230 V644" fill="none" stroke={p.primary} strokeWidth="4" />
            <path d="M56 652 V230 A194 174 0 0 1 444 230 V652 Z" fill="none" stroke={p.primary} strokeWidth="1.2" />
            <rect x="14" y="14" width="472" height="672" fill="none" stroke={p.primary} strokeWidth="2" />
            {[30, 470].map((x) => <path key={x} d={`M${x} 120 V600`} stroke={p.primary} strokeOpacity="0.5" strokeDasharray="2 8" />)}
            <path d="M200 672 H300" stroke={p.primary} strokeWidth="3" />
          </motion.svg>
          <motion.div
            className="absolute left-1/2 top-[52%] grid aspect-square w-[22%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
            style={{ background: `radial-gradient(circle at 35% 30%, ${p.accent}, ${p.primary} 62%, #0000004d)`, color: p.bg, fontFamily: "var(--font-script)", fontSize: "8cqw", boxShadow: "0 6px 16px #0008" }}
            initial={false}
            animate={opening ? { scale: [1, 1.25, 0], opacity: [1, 1, 0] } : { scale: 1, opacity: 1 }}
            transition={t(0, 0.5)}
          >
            {initials || "♥"}
          </motion.div>
        </div>
      );

    // ---- gift box: a gentle wiggle, the bow unties, ribbons glide away, the lid floats up and off ----
    case "giftbox": {
      const SMOOTH = [0.33, 0, 0.15, 1] as const; // soft start, long glide out
      const ease = SMOOTH as unknown as Transition["ease"];
      const gpu: CSSProperties = { willChange: "transform, opacity", backfaceVisibility: "hidden" };
      const ribbon = (dir: "v" | "h") => `linear-gradient(${dir === "v" ? "90deg" : "180deg"}, ${p.primary}, ${p.accent} 50%, ${p.primary})`;
      return (
        <motion.div
          className="absolute inset-0 z-10"
          style={gpu}
          initial={false}
          animate={opening ? { rotate: [0, -1.6, 1.4, -0.8, 0], scale: [1, 1.015, 1.015, 1, 1] } : { rotate: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeInOut", times: [0, 0.25, 0.5, 0.75, 1] }}
        >
          {/* lid: lifts a little, tilts, then floats up and away */}
          <motion.div
            className="absolute inset-0 overflow-hidden rounded-xl"
            style={{ ...gpu, boxShadow: shadow, transformOrigin: "50% 100%" }}
            initial={false}
            animate={opening ? { y: ["0%", "-5%", "-135%"], rotate: [0, -1.5, -7], opacity: [1, 1, 1, 0] } : { y: "0%", rotate: 0, opacity: 1 }}
            transition={opening ? { delay: 0.85, duration: 1.25, ease, times: [0, 0.22, 1] } : { duration: 0.5, ease: "easeOut" }}
          >
            {face({ text: false })}
            <div dir="auto" className="absolute inset-x-0 bottom-[12%] text-center" style={{ color: p.primary, fontFamily: "var(--font-script)", fontSize: "7.5cqw", textShadow: "0 1px 6px #0006" }}>
              {names}
            </div>
            {/* vertical ribbon: splits and glides up/down */}
            {(["top", "bottom"] as const).map((half) => (
              <motion.div
                key={half}
                className="absolute left-[44.5%] w-[11%]"
                style={{ ...gpu, [half]: 0, height: "50%", background: ribbon("v"), boxShadow: "0 0 10px #0006" }}
                initial={false}
                animate={opening ? { y: half === "top" ? "-105%" : "105%", opacity: [1, 1, 0] } : { y: "0%", opacity: 1 }}
                transition={opening ? { delay: 0.38, duration: 0.65, ease } : { duration: 0.4 }}
              />
            ))}
            {/* horizontal ribbon: glides out to the sides */}
            {(["left", "right"] as const).map((side) => (
              <motion.div
                key={side}
                className="absolute top-[45%] h-[8%] w-1/2"
                style={{ ...gpu, [side]: 0, background: ribbon("h"), boxShadow: "0 0 10px #0006" }}
                initial={false}
                animate={opening ? { x: side === "left" ? "-105%" : "105%", opacity: [1, 1, 0] } : { x: "0%", opacity: 1 }}
                transition={opening ? { delay: 0.38, duration: 0.65, ease } : { duration: 0.4 }}
              />
            ))}
          </motion.div>

          {/* bow: each loop unties outwards, the knot shrinks away */}
          <div className="absolute left-[27%] top-[49%] w-[46%]" style={{ aspectRatio: "100 / 70", transform: "translateY(-50%)" }}>
            {(["l", "r"] as const).map((s) => (
              <motion.svg
                key={s}
                viewBox="0 0 100 70"
                className="absolute inset-0 h-full w-full"
                style={{ ...gpu, transformOrigin: "50% 50%", filter: "drop-shadow(0 4px 6px #0008)" }}
                initial={false}
                animate={opening ? { rotate: s === "l" ? [0, 8, -55] : [0, -8, 55], x: s === "l" ? ["0%", "2%", "-28%"] : ["0%", "-2%", "28%"], scale: [1, 1.06, 0.4], opacity: [1, 1, 0] } : { rotate: 0, x: "0%", scale: 1, opacity: 1 }}
                transition={opening ? { duration: 0.75, ease, times: [0, 0.3, 1] } : { duration: 0.4 }}
              >
                {s === "l" ? (
                  <>
                    <path d="M50 35 C 30 5 5 10 12 30 C 18 46 40 40 50 35 Z" fill={p.accent} stroke={p.primary} strokeWidth="1.5" />
                    <path d="M46 38 L 34 66 L 42 62 L 48 68 Z" fill={p.primary} />
                  </>
                ) : (
                  <>
                    <path d="M50 35 C 70 5 95 10 88 30 C 82 46 60 40 50 35 Z" fill={p.accent} stroke={p.primary} strokeWidth="1.5" />
                    <path d="M54 38 L 66 66 L 58 62 L 52 68 Z" fill={p.primary} />
                  </>
                )}
              </motion.svg>
            ))}
            <motion.svg
              viewBox="0 0 100 70"
              className="absolute inset-0 h-full w-full"
              style={{ ...gpu, transformOrigin: "50% 50%" }}
              initial={false}
              animate={opening ? { scale: [1, 1.25, 0], opacity: [1, 1, 0] } : { scale: 1, opacity: 1 }}
              transition={opening ? { duration: 0.6, ease, times: [0, 0.35, 1] } : { duration: 0.4 }}
            >
              <circle cx="50" cy="35" r="7" fill={p.primary} />
            </motion.svg>
          </div>

          {/* a soft sparkle burst as the lid comes off */}
          {opening
            ? Array.from({ length: 14 }).map((_, i) => {
                const a = (i / 14) * Math.PI * 2;
                const d = 22 + (i % 3) * 9;
                return (
                  <motion.span
                    key={i}
                    className="absolute left-1/2 top-[45%] block rounded-full"
                    style={{ ...gpu, width: "2cqw", height: "2cqw", marginLeft: "-1cqw", marginTop: "-1cqw", background: i % 2 ? p.accent : p.primary, boxShadow: `0 0 2cqw ${p.accent}` }}
                    initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                    animate={{ x: `${Math.cos(a) * d}cqw`, y: `${Math.sin(a) * d}cqw`, scale: [0, 1.2, 0.3], opacity: [0, 1, 0] }}
                    transition={{ delay: 0.75 + (i % 4) * 0.04, duration: 1.0, ease: [0.2, 0.7, 0.3, 1] }}
                  />
                );
              })
            : null}
        </motion.div>
      );
    }

    // ---- petals: the cover blooms outward in 8 slices ----
    case "petals": {
      const n = 8;
      return (
        <div className="absolute inset-0 z-10">
          {Array.from({ length: n }).map((_, i) => {
            const a0 = (i / n) * Math.PI * 2 - Math.PI / 2;
            const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
            const mid = (a0 + a1) / 2;
            const pt = (a: number) => `${50 + Math.cos(a) * 120}% ${50 + Math.sin(a) * 120}%`;
            return (
              <motion.div
                key={i}
                className="absolute inset-0 overflow-hidden rounded-xl"
                style={{ clipPath: `polygon(50% 50%, ${pt(a0)}, ${pt(mid)}, ${pt(a1)})` }}
                initial={false}
                animate={opening ? { x: `${Math.cos(mid) * 90}%`, y: `${Math.sin(mid) * 90}%`, rotate: i % 2 ? 50 : -50, scale: 0.6, opacity: 0 } : { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
                transition={t(0.3 + i * 0.05, 1.2)}
              >
                {face()}
              </motion.div>
            );
          })}
        </div>
      );
    }

    // ---- mandala portal: spin, zoom through, reveal ----
    case "portal":
      return (
        <div className="absolute inset-0 z-10 overflow-hidden rounded-xl">
          <motion.div className="absolute inset-0" initial={false} animate={opening ? { scale: 2.4, opacity: 0, filter: "blur(6px)" } : { scale: 1, opacity: 1, filter: "blur(0px)" }} transition={t(0.35, 1.3)}>
            {face()}
          </motion.div>
          <motion.svg viewBox="-100 -100 200 200" className="absolute left-1/2 top-[40%] w-[90%] -translate-x-1/2 -translate-y-1/2" initial={false}
            animate={opening ? { rotate: 240, scale: 3, opacity: 0 } : { rotate: 0, scale: 1, opacity: 0.9 }} transition={t(0.1, 1.5)}>
            {[30, 50, 70, 90].map((r, k) => (
              <g key={r}>
                <circle r={r} fill="none" stroke={p.primary} strokeWidth="0.6" />
                {Array.from({ length: 12 + k * 6 }).map((_, i) => (
                  <ellipse key={i} cy={-r + 4} rx="2" ry="5" fill="none" stroke={p.accent} strokeWidth="0.5" transform={`rotate(${(360 / (12 + k * 6)) * i})`} />
                ))}
              </g>
            ))}
          </motion.svg>
        </div>
      );

    // ---- silk veil lifts away ----
    case "veil":
      return (
        <div className="absolute inset-0 z-10 overflow-hidden rounded-xl">
          <motion.div
            className="absolute inset-x-[-6%] top-0 h-full"
            style={{ transformOrigin: "top center", clipPath: "polygon(0 0, 100% 0, 100% 94%, 92% 97%, 84% 94%, 76% 97%, 68% 94%, 60% 97%, 52% 94%, 44% 97%, 36% 94%, 28% 97%, 20% 94%, 12% 97%, 4% 94%, 0 96%)" }}
            initial={false}
            animate={opening ? { y: "-118%", skewX: -6, scaleY: 1.08 } : { y: 0, skewX: 0, scaleY: 1 }}
            transition={t(0.25, 1.6, [0.6, 0, 0.3, 1])}
          >
            <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${p.bg2}f2, ${p.bg}d9 70%, ${p.bg2}cc)`, backdropFilter: "blur(3px)" }} />
            <div className="absolute inset-0 opacity-70">{face({ text: true })}</div>
            <div className="absolute inset-x-0 bottom-[3%] h-[3%]" style={{ background: `repeating-linear-gradient(90deg, ${p.primary} 0 6px, transparent 6px 12px)`, opacity: 0.8 }} />
            <div className="absolute inset-0" style={{ background: "repeating-linear-gradient(100deg, #ffffff0d 0 2px, #0000 2px 9px)" }} />
          </motion.div>
        </div>
      );

    // ---- venetian blinds: horizontal slats tilt open, top to bottom ----
    case "blinds": {
      const n = 10;
      return (
        <div className="absolute inset-0 z-10" style={{ perspective: 1000 }}>
          {Array.from({ length: n }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(${(i * 100) / n}% 0 ${100 - ((i + 1) * 100) / n}% 0 round ${i === 0 ? "12px 12px 0 0" : i === n - 1 ? "0 0 12px 12px" : "0"})`, transformOrigin: `50% ${((i + 0.5) * 100) / n}%` }}
              initial={false}
              animate={opening ? { rotateX: 90, opacity: 0 } : { rotateX: 0, opacity: 1 }}
              transition={t(0.2 + i * 0.07, 0.9)}
            >
              {face()}
              <div className="absolute inset-x-0" style={{ top: `${((i + 1) * 100) / n - 0.6}%`, height: "0.6%", background: `${p.primary}88` }} />
            </motion.div>
          ))}
        </div>
      );
    }

    // ---- mosaic: tiles flip away in a ripple from the centre ----
    case "mosaic": {
      const cols = 5;
      const rows = 7;
      return (
        <div className="absolute inset-0 z-10 overflow-hidden rounded-xl" style={{ perspective: 900 }}>
          {Array.from({ length: cols * rows }).map((_, i) => {
            const cx = i % cols;
            const cy = Math.floor(i / cols);
            const d = Math.hypot(cx - (cols - 1) / 2, cy - (rows - 1) / 2);
            return (
              <motion.div
                key={i}
                className="absolute inset-0"
                style={{ clipPath: `inset(${(cy * 100) / rows}% ${100 - ((cx + 1) * 100) / cols}% ${100 - ((cy + 1) * 100) / rows}% ${(cx * 100) / cols}%)`, transformOrigin: `${((cx + 0.5) * 100) / cols}% ${((cy + 0.5) * 100) / rows}%` }}
                initial={false}
                animate={opening ? { rotateY: 180, rotateX: 40, scale: 0.4, opacity: 0 } : { rotateY: 0, rotateX: 0, scale: 1, opacity: 1 }}
                transition={t(0.2 + d * 0.13, 0.8)}
              >
                {face()}
              </motion.div>
            );
          })}
        </div>
      );
    }

    // ---- card flip: the cover lifts, spins round and fades into the card ----
    case "flip":
      return (
        <div className="absolute inset-0 z-10" style={{ perspective: 1400 }}>
          <motion.div
            className="absolute inset-0"
            style={{ transformStyle: "preserve-3d" }}
            initial={false}
            animate={opening ? { rotateY: [0, 0, 180], z: [0, 120, 0], scale: [1, 1.06, 1], opacity: [1, 1, 0] } : { rotateY: 0, z: 0, scale: 1, opacity: 1 }}
            transition={{ ...t(0.15, 1.5), times: [0, 0.25, 1] }}
          >
            <div className="absolute inset-0 overflow-hidden rounded-xl" style={{ backfaceVisibility: "hidden", boxShadow: shadow }}>
              {face()}
            </div>
            <div className="absolute inset-0 rounded-xl" style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden", background: `linear-gradient(135deg, ${p.bg2}, ${p.bg})`, border: `1px solid ${p.primary}88` }} />
          </motion.div>
          <motion.div
            className="pointer-events-none absolute inset-0 rounded-xl"
            style={{ background: `linear-gradient(115deg, transparent 30%, ${p.accent}aa 50%, transparent 70%)`, backgroundSize: "300% 100%" }}
            initial={false}
            animate={opening ? { backgroundPosition: ["150% 0%", "-50% 0%"], opacity: [0, 1, 0] } : { opacity: 0 }}
            transition={t(0.1, 0.7)}
          />
        </div>
      );

    // ---- golden iris: a ring of light opens a hole from the centre ----
    case "iris":
      return (
        <div className="absolute inset-0 z-10 overflow-hidden rounded-xl">
          <motion.div
            className="absolute inset-0"
            style={{ "--r": "0%", mask: "radial-gradient(circle at 50% 42%, transparent var(--r), #000 calc(var(--r) + 0.5%))", WebkitMask: "radial-gradient(circle at 50% 42%, transparent var(--r), #000 calc(var(--r) + 0.5%))" } as CSSProperties}
            initial={false}
            animate={(opening ? { "--r": "95%" } : { "--r": "0%" }) as never}
            transition={t(0.3, 1.1, [0.3, 0, 0.2, 1])}
          >
            {face()}
          </motion.div>
          <motion.div
            className="absolute left-1/2 top-[42%] aspect-square w-[8%] rounded-full"
            style={{ x: "-50%", y: "-50%", border: `0.5cqw solid ${p.primary}`, boxShadow: `0 0 3cqw ${p.accent}, inset 0 0 3cqw ${p.accent}` }}
            initial={false}
            animate={opening ? { scale: [0, 1, 26], opacity: [0, 1, 0] } : { scale: 0, opacity: 0 }}
            transition={{ ...t(0.1, 1.4, [0.3, 0, 0.2, 1]), times: [0, 0.18, 1] }}
          />
          <motion.svg
            viewBox="-100 -100 200 200"
            className="absolute left-1/2 top-[42%] w-[46%]"
            style={{ x: "-50%", y: "-50%" }}
            initial={false}
            animate={opening ? { rotate: 180, scale: 0, opacity: 0 } : { rotate: 0, scale: 1, opacity: 0.9 }}
            transition={t(0, 0.6)}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <path key={i} d="M0 0 L 30 -88 A 94 94 0 0 1 82 -46 Z" fill={i % 2 ? p.primary : p.accent} opacity="0.32" stroke={p.primary} strokeWidth="0.8" transform={`rotate(${i * 45})`} />
            ))}
            <circle r="94" fill="none" stroke={p.primary} strokeWidth="1.5" />
          </motion.svg>
        </div>
      );

    // ---- accordion: the cover folds up in zig-zag panels ----
    case "accordion": {
      const n = 4;
      return (
        <div className="absolute inset-0 z-10" style={{ perspective: 1100 }}>
          {Array.from({ length: n }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(${(i * 100) / n}% 0 ${100 - ((i + 1) * 100) / n}% 0 round ${i === 0 ? "12px 12px 0 0" : i === n - 1 ? "0 0 12px 12px" : "0"})`, transformOrigin: `50% ${(i * 100) / n}%` }}
              initial={false}
              animate={opening ? { rotateX: i % 2 ? -88 : 88, y: `${-(i * 100) / n}%`, opacity: [1, 1, 0] } : { rotateX: 0, y: "0%", opacity: 1 }}
              transition={t(0.1 + (n - 1 - i) * 0.12, 0.95, [0.4, 0, 0.2, 1])}
            >
              {face()}
              <div className="absolute inset-0" style={{ background: i % 2 ? "linear-gradient(#0000, #0003)" : "linear-gradient(#ffffff14, #0000)" }} />
            </motion.div>
          ))}
        </div>
      );
    }

    default:
      return null;
  }
}

function WaxSeal({ p, initials }: { p: Palette; initials: string }) {
  return (
    <div className="relative h-full w-full" style={{ containerType: "inline-size" }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" style={{ filter: "drop-shadow(0 4px 6px #0009)" }}>
        <path
          d="M50 4 C 62 2 66 10 76 12 C 88 16 86 26 92 34 C 98 44 92 52 96 62 C 98 74 88 78 82 86 C 74 96 64 92 54 96 C 42 99 36 92 26 90 C 14 86 14 76 8 68 C 2 58 8 50 4 40 C 2 28 12 24 18 16 C 26 6 38 8 50 4 Z"
          fill={p.primary}
        />
        <circle cx="50" cy="50" r="34" fill="none" stroke={p.accent} strokeWidth="2" opacity="0.7" />
        <circle cx="50" cy="50" r="28" fill="none" stroke={p.bg} strokeWidth="1" opacity="0.4" />
      </svg>
      <div className="absolute inset-0 grid place-items-center" style={{ color: p.bg, fontFamily: "var(--font-script)", fontSize: initials.length > 2 ? "26cqw" : "36cqw", lineHeight: 1 }}>
        {initials || "♥"}
      </div>
    </div>
  );
}

/** The classic envelope (4:3): flap opens, the card slides out. */
function Envelope({ cover, p, initials, opening, card, thumb }: Props) {
  return (
    <div className="relative w-full" style={{ aspectRatio: "4 / 3", perspective: 900, containerType: "inline-size" }}>
      <div className="absolute inset-0" style={{ animation: !thumb && !opening ? "envfloat 4s ease-in-out infinite" : undefined }}>
        <div className="absolute inset-0 overflow-hidden rounded-xl shadow-2xl" style={{ zIndex: 0, background: `linear-gradient(160deg, ${p.bg2}, ${p.bg})`, border: `1px solid ${p.primary}55` }} />
        <div className="absolute bottom-[2%] left-[7%] right-[7%] top-[5%]" style={{ zIndex: 1, isolation: "isolate", clipPath: "inset(-400% 0 0 0)" }}>
          <motion.div className="overflow-hidden rounded-md" style={{ isolation: "isolate" }} initial={false} animate={opening ? { y: "-58%", transition: { delay: 0.7, duration: 1, ease: "easeOut" } } : { y: "0%" }}>
            {card}
          </motion.div>
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-[62%] overflow-hidden rounded-b-xl"
          style={{ zIndex: 2, background: `linear-gradient(180deg, ${p.bg2}, ${p.bg})`, clipPath: "polygon(0 0, 50% 45%, 100% 0, 100% 100%, 0 100%)", borderBottom: `1px solid ${p.primary}55`, boxShadow: `inset 0 1px 0 ${p.primary}` }}
        >
          {cover.motif !== "plain" ? (
            <div className="absolute inset-0 opacity-80">
              <CoverFace p={p} motif={cover.motif} initials="" names="" id={cover.id} showText={false} frame={false} />
            </div>
          ) : null}
        </div>
        <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] w-full" style={{ zIndex: 3 }} viewBox="0 0 100 62" preserveAspectRatio="none">
          <path d="M0 0 L50 28 L100 0" stroke={p.primary} strokeWidth="0.4" fill="none" />
        </svg>
        <motion.div
          className="absolute inset-x-0 top-0 h-[58%]"
          style={{ transformOrigin: "top", transformPerspective: 900, zIndex: opening ? 0 : 5 }}
          initial={false}
          animate={opening ? { rotateX: 180, transition: { duration: 0.7, ease: "easeInOut" } } : { rotateX: 0 }}
        >
          <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${p.bg2}, ${p.bg})`, clipPath: "polygon(0 0, 100% 0, 50% 100%)", filter: "drop-shadow(0 4px 6px rgba(0,0,0,.4))" }} />
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 58" preserveAspectRatio="none">
            <path d="M0 0 L50 58 L100 0" stroke={p.primary} strokeWidth="0.5" fill="none" />
          </svg>
        </motion.div>
        <motion.div
          className="absolute left-1/2 top-[58%] z-[6] grid aspect-square w-[16%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full shadow-xl"
          style={{ background: `radial-gradient(circle at 35% 30%, ${p.accent}, ${p.primary} 60%, #00000055)`, color: p.bg, fontFamily: "var(--font-script)", fontSize: "6cqw" }}
          initial={false}
          animate={opening ? { scale: 0, opacity: 0, transition: { duration: 0.3 } } : thumb ? { scale: 1 } : { scale: [1, 1.08, 1], transition: { repeat: Infinity, duration: 2 } }}
        >
          {initials || "♥"}
        </motion.div>
        <div className="pointer-events-none absolute inset-0 z-[7]">
          <Live cover={cover} p={p} opening={opening} thumb={thumb} initials={initials} names="" card={null} />
        </div>
      </div>
      <style>{`@keyframes envfloat{0%,100%{transform:translateY(0) rotateX(6deg) rotateY(-6deg)}50%{transform:translateY(-10px) rotateX(-4deg) rotateY(6deg)}}`}</style>
    </div>
  );
}
