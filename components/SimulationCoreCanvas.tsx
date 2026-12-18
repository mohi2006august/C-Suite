"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, PerspectiveCamera } from "@react-three/drei";
import { useRef, type RefObject } from "react";
import { Group, MathUtils, type Mesh } from "three";
import { readViewportProgress } from "@/components/ScrollPrimitives";
import { useIsDark } from "@/components/ThemeToggle";

interface CoreSceneProps {
  activeIndex: number;
  allocations: number[];
  containerRef: RefObject<HTMLDivElement | null>;
}

function LeverPillar({
  index,
  value,
  isActive,
  isDark,
}: {
  index: number;
  value: number;
  isActive: boolean;
  isDark: boolean;
}) {
  const angle = (index / 6) * Math.PI * 2;
  const radius = 1.9;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;

  const barRef = useRef<Mesh>(null);
  const capRef = useRef<Mesh>(null);

  useFrame(({ clock }, d) => {
    const targetH = 0.48 + (value / 100) * 1.48;
    const pulse = isActive ? Math.sin(clock.elapsedTime * 4) * 0.05 : 0;
    const h = targetH + pulse;

    if (barRef.current) {
      barRef.current.scale.y = MathUtils.damp(barRef.current.scale.y, h, 7, d);
      barRef.current.position.y = barRef.current.scale.y * 0.5;
    }
    if (capRef.current && barRef.current) {
      capRef.current.position.y = barRef.current.scale.y + 0.16;
      capRef.current.rotation.y += d * (isActive ? 2.6 : 0.7);
    }
  });

  return (
    <group position={[x, -0.55, z]}>
      <mesh position-y={0.03}>
        <cylinderGeometry args={[0.32, 0.36, 0.06, 24]} />
        <meshStandardMaterial color={isActive ? "#D71920" : isDark ? "#3f3f46" : "#e5e3de"} />
      </mesh>
      <mesh ref={barRef} position-y={0.5}>
        <boxGeometry args={[0.36, 1, 0.36]} />
        <meshPhysicalMaterial
          color={isActive ? "#D71920" : isDark ? "#a1a1aa" : "#262626"}
          emissive={isActive ? "#8F1018" : "#000000"}
          emissiveIntensity={isActive ? 0.5 : 0}
          roughness={0.22}
          metalness={0.35}
          clearcoat={0.9}
        />
      </mesh>
      <mesh ref={capRef} position-y={1.2}>
        <octahedronGeometry args={[isActive ? 0.16 : 0.1, 0]} />
        <meshStandardMaterial
          color={isActive ? "#D71920" : "#8F1018"}
          emissive={isActive ? "#D71920" : "#000000"}
          emissiveIntensity={isActive ? 0.65 : 0}
        />
      </mesh>
    </group>
  );
}

function CoreAssembly({
  activeIndex,
  allocations,
  containerRef,
  isDark,
}: CoreSceneProps & { isDark: boolean }) {
  const stageRef = useRef<Group>(null);
  const innerCoreRef = useRef<Mesh>(null);
  const gyroARef = useRef<Mesh>(null);
  const gyroBRef = useRef<Mesh>(null);
  const glassHaloRef = useRef<Mesh>(null);

  useFrame(({ clock, pointer }, d) => {
    const t = clock.elapsedTime;
    const scrollProgress = readViewportProgress(containerRef.current);
    const targetRot = -(activeIndex / 6) * Math.PI * 2 + Math.PI * 0.5;

    if (stageRef.current) {
      stageRef.current.rotation.y = MathUtils.damp(
        stageRef.current.rotation.y,
        targetRot + pointer.x * 0.28 + scrollProgress * 0.65,
        5,
        d,
      );
      stageRef.current.rotation.x = MathUtils.damp(
        stageRef.current.rotation.x,
        -pointer.y * 0.12 + 0.08,
        5,
        d,
      );
    }

    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y = t * 0.95;
      innerCoreRef.current.rotation.z = t * 0.55;
    }
    if (gyroARef.current) {
      gyroARef.current.rotation.x = t * 0.7;
      gyroARef.current.rotation.y = t * 0.5;
    }
    if (gyroBRef.current) {
      gyroBRef.current.rotation.y = -t * 0.75;
      gyroBRef.current.rotation.z = t * 0.6;
    }
    if (glassHaloRef.current) {
      glassHaloRef.current.rotation.z = -t * 0.35;
      glassHaloRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.8) * 0.12;
    }
  });

  return (
    <group ref={stageRef}>
      <mesh position-y={-0.62}>
        <cylinderGeometry args={[2.55, 2.65, 0.12, 48]} />
        <meshPhysicalMaterial
          color={isDark ? "#1e1e26" : "#ffffff"}
          roughness={0.25}
          clearcoat={0.8}
        />
      </mesh>
      <mesh position-y={-0.55} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[1.82, 1.98, 64]} />
        <meshBasicMaterial color="#D71920" opacity={0.35} transparent />
      </mesh>
      <mesh position-y={-0.69} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[3.1, 48]} />
        <meshBasicMaterial color="#171717" transparent opacity={0.07} />
      </mesh>

      <Float speed={2.2} rotationIntensity={0.2} floatIntensity={0.28}>
        <group position={[0, 0.58, 0]}>
          <mesh ref={innerCoreRef}>
            <octahedronGeometry args={[0.52, 0]} />
            <meshPhysicalMaterial
              color="#D71920"
              roughness={0.18}
              metalness={0.3}
              clearcoat={1}
              emissive="#8F1018"
              emissiveIntensity={0.38}
            />
          </mesh>
          <mesh ref={gyroARef}>
            <torusGeometry args={[0.82, 0.025, 14, 64]} />
            <meshStandardMaterial
              color={isDark ? "#e4e4e7" : "#171717"}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
          <mesh ref={gyroBRef}>
            <torusGeometry args={[1.05, 0.018, 12, 64]} />
            <meshStandardMaterial color="#D71920" emissive="#D71920" emissiveIntensity={0.4} />
          </mesh>
          <mesh ref={glassHaloRef}>
            <torusGeometry args={[1.32, 0.045, 14, 64]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transparent
              opacity={0.45}
              roughness={0.08}
              clearcoat={1}
            />
          </mesh>
        </group>
      </Float>

      {allocations.map((val, i) => (
        <LeverPillar key={i} index={i} value={val} isActive={i === activeIndex} isDark={isDark} />
      ))}
    </group>
  );
}

export default function SimulationCoreCanvas({
  active,
  activeIndex,
  allocations,
  containerRef,
}: CoreSceneProps & { active: boolean }) {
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
        position={[0, 2.35, 5.2]}
        fov={38}
        onUpdate={(c) => c.lookAt(0, 0.25, 0)}
      />
      <ambientLight intensity={1.25} />
      <directionalLight position={[4, 7, 5]} intensity={1.8} />
      <pointLight position={[0, 2, 0]} intensity={1.1} color="#D71920" />
      <CoreAssembly
        activeIndex={activeIndex}
        allocations={allocations}
        containerRef={containerRef}
        isDark={isDark}
      />
    </Canvas>
  );
}
