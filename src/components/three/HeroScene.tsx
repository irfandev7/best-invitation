"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer, RoundedBox, Sparkles, Stars } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type CardSpec = { bg: [string, string]; gold: string; title: string; sub: string; script: string };

const CARDS: CardSpec[] = [
  { bg: ["#3b2314", "#1a0f0a"], gold: "#e7c36a", title: "Wedding", sub: "Ceremony", script: "Ayesha & Ahmed" },
  { bg: ["#0d4a3a", "#062a22"], gold: "#e7c36a", title: "Nikah", sub: "Ceremony", script: "Sana & Ali" },
  { bg: ["#fde2e4", "#fff5f5"], gold: "#b56576", title: "Engagement", sub: "Save the date", script: "Hira & Bilal" },
  { bg: ["#ffe680", "#fff8dc"], gold: "#2e7d32", title: "Mehndi", sub: "Night", script: "Rang & Roshni" },
  { bg: ["#1c2452", "#0b1026"], gold: "#ffd56b", title: "Eid Milan", sub: "Party", script: "Eid Mubarak" },
];

function cssVar(name: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.body).getPropertyValue(name).trim();
  return v || fallback;
}

function makeTexture(spec: CardSpec) {
  const w = 512;
  const h = 716;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(w / 2, 0, 50, w / 2, h / 2, h);
  g.addColorStop(0, spec.bg[0]);
  g.addColorStop(1, spec.bg[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = spec.gold;
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, w - 44, h - 44);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(34, 34, w - 68, h - 68);
  // corner dots
  ctx.fillStyle = spec.gold;
  for (const [x, y] of [[50, 50], [w - 50, 50], [50, h - 50], [w - 50, h - 50]]) {
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  const script = cssVar("--font-script", "cursive");
  const serif = cssVar("--font-classic", "serif");
  ctx.textAlign = "center";
  ctx.fillStyle = spec.gold;
  ctx.font = `30px ${serif}`;
  ctx.fillText("YOU'RE INVITED", w / 2, 170);
  ctx.font = `78px ${script}`;
  ctx.fillText(spec.script, w / 2, 330, w - 90);
  ctx.font = `44px ${serif}`;
  ctx.fillText(spec.title.toUpperCase(), w / 2, 450);
  ctx.font = `24px ${serif}`;
  ctx.fillText(spec.sub.toUpperCase(), w / 2, 495);
  ctx.beginPath();
  ctx.moveTo(150, 550);
  ctx.lineTo(w - 150, 550);
  ctx.stroke();
  ctx.font = `26px ${serif}`;
  ctx.fillText("21 • DECEMBER • 2026", w / 2, 600);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function InviteCard({ spec, position, rotation, scale = 1 }: { spec: CardSpec; position: [number, number, number]; rotation: [number, number, number]; scale?: number }) {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => {
      if (alive) setTex(makeTexture(spec));
    });
    return () => {
      alive = false;
    };
  }, [spec]);

  return (
    <Float speed={1.4} rotationIntensity={0.5} floatIntensity={1.2}>
      <group position={position} rotation={rotation} scale={scale}>
        <RoundedBox args={[1.6, 2.24, 0.04]} radius={0.03} smoothness={4}>
          <meshStandardMaterial color={spec.bg[1]} metalness={0.2} roughness={0.5} />
        </RoundedBox>
        {tex ? (
          <mesh position={[0, 0, 0.022]}>
            <planeGeometry args={[1.56, 2.2]} />
            <meshStandardMaterial map={tex} roughness={0.45} metalness={0.05} />
          </mesh>
        ) : null}
      </group>
    </Float>
  );
}

function Rings() {
  const g = useRef<THREE.Group>(null);
  useFrame((_, d) => {
    if (g.current) g.current.rotation.y += d * 0.5;
  });
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f0c96a", metalness: 1, roughness: 0.15 }), []);
  return (
    <Float speed={2} rotationIntensity={0.8} floatIntensity={1.5}>
      <group ref={g} position={[0, -0.15, 1.2]} scale={0.55}>
        <mesh material={gold} rotation={[0.2, 0, 0.4]} position={[-0.32, 0, 0]}>
          <torusGeometry args={[0.6, 0.09, 48, 128]} />
        </mesh>
        <mesh material={gold} rotation={[-0.2, 0.9, -0.3]} position={[0.32, 0, 0]}>
          <torusGeometry args={[0.6, 0.09, 48, 128]} />
        </mesh>
        <mesh position={[-0.32, 0.66, 0.08]} rotation={[0, 0, Math.PI / 4]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshPhysicalMaterial color="#ffffff" metalness={0} roughness={0} transmission={1} thickness={0.5} ior={2.4} />
        </mesh>
      </group>
    </Float>
  );
}

function Rig() {
  const { camera, pointer } = useThree();
  useFrame(() => {
    camera.position.x += (pointer.x * 0.8 - camera.position.x) * 0.04;
    camera.position.y += (pointer.y * 0.5 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene() {
  return (
    <Canvas dpr={[1, 1.8]} camera={{ position: [0, 0, 6], fov: 42 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <pointLight position={[-4, -2, 3]} intensity={30} color="#ff7aa8" />
      <pointLight position={[4, 2, 2]} intensity={30} color="#8b5cf6" />

      <InviteCard spec={CARDS[0]} position={[0, 0.1, 0]} rotation={[0, -0.15, 0.02]} scale={1.15} />
      <InviteCard spec={CARDS[1]} position={[-2.3, 0.5, -1]} rotation={[0, 0.45, -0.08]} scale={0.9} />
      <InviteCard spec={CARDS[2]} position={[2.3, 0.6, -1.2]} rotation={[0, -0.5, 0.08]} scale={0.9} />
      <InviteCard spec={CARDS[3]} position={[-3.8, -0.9, -2.6]} rotation={[0, 0.6, 0.1]} scale={0.8} />
      <InviteCard spec={CARDS[4]} position={[3.9, -0.8, -2.8]} rotation={[0, -0.6, -0.1]} scale={0.8} />
      <Rings />

      <Sparkles count={120} scale={[12, 7, 6]} size={3} speed={0.4} color="#f6dfa0" />
      <Stars radius={60} depth={40} count={1500} factor={3} fade speed={0.6} />

      <Environment resolution={256}>
        <Lightformer intensity={3} position={[0, 4, 4]} scale={[8, 2, 1]} color="#fff3d6" />
        <Lightformer intensity={2} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} color="#ffb3cf" />
        <Lightformer intensity={2} position={[5, 0, 2]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} color="#c4b5fd" />
      </Environment>
      <Rig />
    </Canvas>
  );
}
