"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, PerspectiveCamera } from "@react-three/drei";
import { useMemo, useRef, type RefObject } from "react";
import { Group, MathUtils, type Mesh } from "three";
import { readViewportProgress } from "@/components/ScrollPrimitives";
import { useIsDark } from "@/components/ThemeToggle";

function TrophyRig({
  containerRef,
  isDark,
}: {
  containerRef: RefObject<HTMLDivElement | null>;
  isDark: boolean;
}) {
  const rootRef = useRef<Group>(null);
  const tier1Ref = useRef<Mesh>(null);
  const tier2Ref = useRef<Mesh>(null);
  const tier3Ref = useRef<Mesh>(null);
  const prismRef = useRef<Mesh>(null);
  const ringARef = useRef<Mesh>(null);
  const ringBRef = useRef<Mesh>(null);
  const glassRingRef = useRef<Mesh>(null);

  const shards = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        const r = 1.38 + (i % 3) * 0.24;
        return {
          x: Math.cos(angle) * r,
          z: Math.sin(angle) * r,
          yOffset: (i % 4) * 0.35,
        };
      }),
    [],
  );

  useFrame(({ clock, pointer }, d) => {
    const t = clock.elapsedTime;
    const scrollProgress = readViewportProgress(containerRef.current);
    const p = MathUtils.clamp(scrollProgress * 1.45, 0.25, 1);

    if (rootRef.current) {
      rootRef.current.rotation.y = MathUtils.damp(
        rootRef.current.rotation.y,
        t * 0.32 + pointer.x * 0.3 + p * 0.9,
        4.5,
        d,
      );
      rootRef.current.rotation.x = MathUtils.damp(
        rootRef.current.rotation.x,
        -pointer.y * 0.12 + 0.08,
        4.5,
        d,
      );
    }

    if (tier1Ref.current) {
      tier1Ref.current.scale.y = MathUtils.damp(tier1Ref.current.scale.y, 0.65 + p * 0.6, 5.5, d);
    }
    if (tier2Ref.current) {
      tier2Ref.current.scale.y = MathUtils.damp(tier2Ref.current.scale.y, 0.45 + p * 1.1, 5.5, d);
    }
    if (tier3Ref.current) {
      tier3Ref.current.scale.y = MathUtils.damp(tier3Ref.current.scale.y, 0.35 + p * 1.5, 5.5, d);
    }

    if (prismRef.current) {
      prismRef.current.rotation.y = t * (0.9 + p * 0.7);
      prismRef.current.rotation.z = Math.sin(t * 0.95) * 0.18;
      prismRef.current.position.y = 0.85 + p * 0.35;
    }

    if (ringARef.current) {
      ringARef.current.rotation.x = t * 0.8 + p * 1.1;
      ringARef.current.rotation.y = t * 0.45;
      ringARef.current.scale.setScalar(0.82 + p * 0.24);
    }

    if (ringBRef.current) {
      ringBRef.current.rotation.y = -t * 0.7 - p * 0.9;
      ringBRef.current.rotation.z = t * 0.55;
      ringBRef.current.scale.setScalar(0.76 + p * 0.28);
    }

    if (glassRingRef.current) {
      glassRingRef.current.rotation.x = Math.PI / 2 + Math.cos(t * 0.7) * 0.18;
      glassRingRef.current.rotation.z = t * 0.4;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.55, 0]}>
      <mesh position-y={-0.12}>
        <cylinderGeometry args={[1.9, 2.05, 0.12, 48]} />
        <meshPhysicalMaterial
          color={isDark ? "#1e1e26" : "#ffffff"}
          roughness={0.25}
          clearcoat={0.8}
        />
      </mesh>
      <mesh position-y={-0.2} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[2.5, 48]} />
        <meshBasicMaterial color="#171717" transparent opacity={isDark ? 0.28 : 0.07} />
      </mesh>

      <mesh ref={tier1Ref} position={[-0.78, 0.18, 0]}>
        <boxGeometry args={[0.56, 0.5, 0.56]} />
        <meshStandardMaterial
          color={isDark ? "#d4d4d8" : "#262626"}
          roughness={0.35}
          metalness={0.4}
        />
      </mesh>
      <mesh ref={tier2Ref} position={[0, 0.26, 0]}>
        <boxGeometry args={[0.64, 0.65, 0.64]} />
        <meshPhysicalMaterial
          color="#D71920"
          emissive="#8F1018"
          emissiveIntensity={0.3}
          roughness={0.2}
          clearcoat={1}
        />
      </mesh>
      <mesh ref={tier3Ref} position={[0.78, 0.14, 0]}>
        <boxGeometry args={[0.56, 0.4, 0.56]} />
        <meshStandardMaterial
          color={isDark ? "#71717a" : "#525252"}
          roughness={0.4}
          metalness={0.3}
        />
      </mesh>

      <Float speed={2.2} rotationIntensity={0.18} floatIntensity={0.28}>
        <mesh ref={prismRef} position={[0, 1.05, 0]}>
          <icosahedronGeometry args={[0.48, 0]} />
          <meshPhysicalMaterial
            color="#D71920"
            emissive="#8F1018"
            emissiveIntensity={0.42}
            roughness={0.16}
            metalness={0.35}
            clearcoat={1}
          />
        </mesh>
        <mesh ref={ringARef} position={[0, 1.05, 0]}>
          <torusGeometry args={[0.82, 0.02, 12, 64]} />
          <meshStandardMaterial
            color={isDark ? "#e4e4e7" : "#171717"}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
        <mesh ref={ringBRef} position={[0, 1.05, 0]}>
          <torusGeometry args={[1.04, 0.015, 12, 64]} />
          <meshStandardMaterial color="#D71920" emissive="#D71920" emissiveIntensity={0.38} />
        </mesh>
        <mesh ref={glassRingRef} position={[0, 1.05, 0]}>
          <torusGeometry args={[1.22, 0.04, 14, 64]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transparent
            opacity={0.45}
            roughness={0.08}
            clearcoat={1}
          />
        </mesh>
      </Float>

      {shards.map((s, i) => (
        <Float key={i} speed={1.9 + (i % 3) * 0.5} floatIntensity={0.35}>
          <mesh position={[s.x, 0.65 + s.yOffset, s.z]}>
            <octahedronGeometry args={[0.065, 0]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#D71920" : isDark ? "#e4e4e7" : "#171717"}
              emissive={i % 2 === 0 ? "#D71920" : "#000000"}
              emissiveIntensity={0.35}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export default function FinaleTrophyCanvas({
  active,
  containerRef,
}: {
  active: boolean;
  containerRef: RefObject<HTMLDivElement | null>;
}) {
  const isDark = useIsDark();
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
        position={[0, 1.9, 4.4]}
        fov={38}
        onUpdate={(c) => c.lookAt(0, 0.35, 0)}
      />
      <ambientLight intensity={1.3} />
      <directionalLight position={[4, 7, 5]} intensity={1.8} />
      <pointLight position={[0, 2.5, 2]} intensity={1.1} color="#D71920" />
      <TrophyRig containerRef={containerRef} isDark={isDark} />
    </Canvas>
  );
}
