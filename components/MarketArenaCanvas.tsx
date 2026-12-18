"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import { useRef, type RefObject } from "react";
import { Group, MathUtils, type Mesh } from "three";
import { readViewportProgress } from "@/components/ScrollPrimitives";

interface ArenaProps {
  yourCurve: number[];
  rivalACurve: number[];
  rivalBCurve: number[];
  shockKey: number;
  containerRef: RefObject<HTMLDivElement | null>;
}

function QuarterColumn({
  x,
  z,
  targetVal,
  revealOrder,
  containerRef,
  color,
  emissive,
}: {
  x: number;
  z: number;
  targetVal: number;
  revealOrder: number;
  containerRef: RefObject<HTMLDivElement | null>;
  color: string;
  emissive?: string;
}) {
  const meshRef = useRef<Mesh>(null);

  useFrame(({ clock }, d) => {
    if (!meshRef.current) return;
    const scrollProgress = readViewportProgress(containerRef.current);
    const gate = MathUtils.clamp(
      (scrollProgress * 2.2 - revealOrder * 0.12) / 0.35,
      0.22,
      1,
    );
    const wave = Math.sin(clock.elapsedTime * 2.5 + revealOrder * 0.9) * 0.05;
    const targetH = Math.max(0.22, (targetVal / 100) * 2.25 * gate + wave);
    meshRef.current.scale.y = MathUtils.damp(meshRef.current.scale.y, targetH, 6.5, d);
    meshRef.current.position.y = meshRef.current.scale.y * 0.5;
  });

  return (
    <mesh ref={meshRef} position={[x, 0.2, z]}>
      <boxGeometry args={[0.42, 1, 0.42]} />
      <meshPhysicalMaterial
        color={color}
        emissive={emissive ?? "#000000"}
        emissiveIntensity={emissive ? 0.38 : 0}
        roughness={0.25}
        metalness={0.45}
        clearcoat={0.7}
      />
    </mesh>
  );
}

function ShockRing({ shockKey }: { shockKey: number }) {
  const ringRef = useRef<Mesh>(null);
  const lastShock = useRef(shockKey);
  const pulse = useRef(0);

  useFrame((_, d) => {
    if (lastShock.current !== shockKey) {
      lastShock.current = shockKey;
      pulse.current = 0;
    }
    pulse.current = (pulse.current + d * 0.72) % 1.4;
    if (!ringRef.current) return;
    const s = 0.6 + pulse.current * 2.85;
    ringRef.current.scale.set(s, s, 1);
    const mat = ringRef.current.material as { opacity?: number };
    mat.opacity = Math.max(0, 0.58 - pulse.current * 0.42);
  });

  return (
    <mesh ref={ringRef} position={[0, 0.02, 0]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[0.85, 0.95, 64]} />
      <meshBasicMaterial color="#D71920" transparent opacity={0.45} />
    </mesh>
  );
}

function ArenaRig({
  yourCurve,
  rivalACurve,
  rivalBCurve,
  shockKey,
  containerRef,
}: ArenaProps) {
  const groupRef = useRef<Group>(null);

  useFrame(({ pointer, clock }, d) => {
    if (!groupRef.current) return;
    const scrollProgress = readViewportProgress(containerRef.current);
    const idle = Math.sin(clock.elapsedTime * 0.55) * 0.1;
    const targetY = -0.35 + scrollProgress * 0.65 + pointer.x * 0.3 + idle;
    const targetX = 0.14 - pointer.y * 0.1;
    groupRef.current.rotation.y = MathUtils.damp(groupRef.current.rotation.y, targetY, 4.5, d);
    groupRef.current.rotation.x = MathUtils.damp(groupRef.current.rotation.x, targetX, 4.5, d);
  });

  const xs = [-1.8, -0.9, 0, 0.9, 1.8];

  return (
    <group ref={groupRef} position={[0, -0.65, 0]}>
      <gridHelper args={[5.8, 12, "#D71920", "#333333"]} position-y={0} />
      <ShockRing shockKey={shockKey} />

      {yourCurve.map((val, i) => (
        <QuarterColumn
          key={`you-${i}`}
          x={xs[i]}
          z={0.95}
          targetVal={val}
          revealOrder={i}
          containerRef={containerRef}
          color="#D71920"
          emissive="#8F1018"
        />
      ))}

      {rivalACurve.map((val, i) => (
        <QuarterColumn
          key={`ra-${i}`}
          x={xs[i]}
          z={0}
          targetVal={val}
          revealOrder={i}
          containerRef={containerRef}
          color="#e5e5e5"
        />
      ))}

      {rivalBCurve.map((val, i) => (
        <QuarterColumn
          key={`rb-${i}`}
          x={xs[i]}
          z={-0.95}
          targetVal={val}
          revealOrder={i}
          containerRef={containerRef}
          color="#525252"
        />
      ))}
    </group>
  );
}

export default function MarketArenaCanvas({
  active,
  ...props
}: ArenaProps & { active: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.35]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      frameloop={active ? "always" : "never"}
      style={{ touchAction: "pan-y" }}
      aria-hidden
    >
      <PerspectiveCamera
        makeDefault
        position={[3.6, 2.7, 4.6]}
        fov={38}
        onUpdate={(c) => c.lookAt(0, 0.25, 0)}
      />
      <ambientLight intensity={0.95} />
      <directionalLight position={[4, 7, 5]} intensity={1.7} color="#ffffff" />
      <pointLight position={[0, 2.5, 2]} intensity={1.4} color="#D71920" />
      <ArenaRig {...props} />
    </Canvas>
  );
}
