"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrthographicCamera, RoundedBox } from "@react-three/drei";
import { useMemo, useRef } from "react";
import { Group, Shape, MathUtils, type Mesh } from "three";
import { useIsDark } from "@/components/ThemeToggle";

const cShape = new Shape();
cShape.absarc(0, 0, 1.5, Math.PI * 0.25, Math.PI * 1.75, false);
cShape.absarc(0, 0, 0.85, Math.PI * 1.75, Math.PI * 0.25, true);

const towers: [number, number, number, number][] = [
  [-2.6, -1.6, 1.8, 0.0],
  [-1.3, -2.2, 3.0, 0.14],
  [0.3, -2.4, 2.2, 0.28],
  [1.7, -2.0, 3.6, 0.42],
  [2.7, -0.6, 2.0, 0.56],
  [-2.8, 0.2, 1.1, 0.7],
  [2.6, 1.4, 0.9, 0.84],
];

function Tower({
  x,
  z,
  h,
  phase,
}: {
  x: number;
  z: number;
  h: number;
  phase: number;
}) {
  const towerRef = useRef<Group>(null);
  const beaconRef = useRef<Mesh>(null);

  useFrame(({ clock }, d) => {
    const t = clock.elapsedTime;
    const scrollProgress = Math.min(window.scrollY / Math.max(1, window.innerHeight * 0.95), 1.3);

    if (towerRef.current) {
      const breathe = Math.sin(t * 1.4 + phase * 6) * 0.045;
      const scrollWave = Math.sin(scrollProgress * Math.PI + phase * 3.5) * 0.18;
      const targetScale = 1 + breathe + scrollWave;
      const targetLift = scrollProgress * (0.18 + phase * 0.42);
      towerRef.current.scale.y = MathUtils.damp(towerRef.current.scale.y, targetScale, 5, d);
      towerRef.current.position.y = MathUtils.damp(towerRef.current.position.y, targetLift, 5, d);
    }

    if (beaconRef.current) {
      const pulse = 1 + Math.sin(t * 3.2 + phase * 8) * 0.24;
      beaconRef.current.scale.set(pulse, 1, pulse);
    }
  });

  return (
    <group ref={towerRef} position={[x, 0, z]}>
      <RoundedBox args={[0.75, h, 0.75]} radius={0.03} position-y={h / 2}>
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </RoundedBox>
      {Array.from({ length: Math.floor(h / 0.28) - 1 }, (_, f) => (
        <mesh key={f} position-y={0.3 + f * 0.28}>
          <boxGeometry args={[0.765, 0.13, 0.765]} />
          <meshPhysicalMaterial color="#b4bec7" metalness={0.65} roughness={0.14} clearcoat={0.5} />
        </mesh>
      ))}
      {[-0.38, -0.13, 0.13, 0.38].map((o) => (
        <group key={o}>
          <mesh position={[o, h / 2, 0.388]}>
            <boxGeometry args={[0.035, h, 0.025]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.388, h / 2, o]}>
            <boxGeometry args={[0.025, h, 0.035]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}
      <mesh position-y={h + 0.08}>
        <boxGeometry args={[0.55, 0.16, 0.55]} />
        <meshStandardMaterial color="#f7f6f4" />
      </mesh>
      <mesh ref={beaconRef} position-y={h + 0.21}>
        <boxGeometry args={[0.3, 0.09, 0.3]} />
        <meshStandardMaterial color="#D71920" emissive="#D71920" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

function DataOrbitals({ isDark }: { isDark: boolean }) {
  const ring1 = useRef<Group>(null);
  const ring2 = useRef<Group>(null);
  const glassRing = useRef<Mesh>(null);

  const particles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2;
        const radius = 2.4 + (i % 3) * 0.45;
        return {
          x: Math.cos(angle) * radius,
          z: Math.sin(angle) * radius,
          y: 0.7 + (i % 4) * 0.45,
          size: i % 2 === 0 ? 0.08 : 0.055,
        };
      }),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const scrollRatio = Math.min(window.scrollY / Math.max(1, window.innerHeight), 1.4);

    if (ring1.current) {
      ring1.current.rotation.y = t * 0.42 + scrollRatio * 1.6;
      ring1.current.rotation.x = Math.sin(t * 0.5) * 0.14 + 0.26;
    }
    if (ring2.current) {
      ring2.current.rotation.y = -t * 0.3 - scrollRatio * 1.2;
      ring2.current.rotation.z = Math.cos(t * 0.4) * 0.15 - 0.18;
    }
    if (glassRing.current) {
      glassRing.current.rotation.z = t * 0.25;
      glassRing.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.6) * 0.12;
    }
  });

  return (
    <group position={[0, 1.5, -0.15]}>
      {/* Frosted liquid glass orbital band */}
      <mesh ref={glassRing}>
        <torusGeometry args={[2.02, 0.06, 16, 64]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.42}
          roughness={0.08}
          metalness={0.1}
          clearcoat={1}
        />
      </mesh>

      <group ref={ring1}>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[2.42, 0.018, 12, 72]} />
          <meshStandardMaterial color="#D71920" emissive="#D71920" emissiveIntensity={0.4} />
        </mesh>
        {[0, 1, 2, 3].map((idx) => {
          const a = (idx / 4) * Math.PI * 2;
          return (
            <mesh key={idx} position={[Math.cos(a) * 2.42, 0, Math.sin(a) * 2.42]}>
              <octahedronGeometry args={[0.11, 0]} />
              <meshStandardMaterial
                color={isDark ? "#e4e4e7" : "#171717"}
                metalness={0.75}
                roughness={0.2}
              />
            </mesh>
          );
        })}
      </group>

      <group ref={ring2}>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[2.92, 0.012, 10, 72]} />
          <meshStandardMaterial color="#8F1018" opacity={0.7} transparent />
        </mesh>
        {particles.map((p, i) => (
          <mesh key={i} position={[p.x, (p.y - 1.3) * 0.5, p.z]}>
            <boxGeometry args={[p.size, p.size * 2.2, p.size]} />
            <meshStandardMaterial
              color={i % 3 === 0 ? "#D71920" : isDark ? "#d4d4d8" : "#171717"}
              emissive={i % 3 === 0 ? "#D71920" : "#000000"}
              emissiveIntensity={0.3}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function District({ isDark }: { isDark: boolean }) {
  const g = useRef<Group>(null);
  const emblem = useRef<Mesh>(null);

  useFrame(({ pointer, clock }, d) => {
    if (!g.current) return;
    const scrollRatio = Math.min(window.scrollY / Math.max(1, window.innerHeight), 1.3);
    const turn = scrollRatio * 1.2 + Math.sin(clock.elapsedTime * 0.3) * 0.06;
    const tilt = scrollRatio * 0.18;

    g.current.rotation.y = MathUtils.damp(g.current.rotation.y, pointer.x * 0.25 + turn, 4.5, d);
    g.current.rotation.x = MathUtils.damp(g.current.rotation.x, -pointer.y * 0.09 + tilt, 4.5, d);
    g.current.scale.y = MathUtils.damp(g.current.scale.y, 1, 3.5, d);

    if (emblem.current) {
      const floatY = 1.68 + Math.sin(clock.elapsedTime * 1.6) * 0.09 + scrollRatio * 0.4;
      emblem.current.position.y = MathUtils.damp(emblem.current.position.y, floatY, 4.5, d);
      emblem.current.rotation.y = MathUtils.damp(
        emblem.current.rotation.y,
        0.55 + clock.elapsedTime * 0.38 + scrollRatio * 1.1 + pointer.x * 0.22,
        4.5,
        d,
      );
    }
  });

  return (
    <group ref={g} scale-y={0.2}>
      <RoundedBox args={[7.4, 0.4, 6.4]} radius={0.14} position-y={-0.22}>
        <meshStandardMaterial color={isDark ? "#18181f" : "#f7f6f4"} />
      </RoundedBox>
      <gridHelper
        args={[6, 12, isDark ? "#32323d" : "#d5d2cd", isDark ? "#23232b" : "#e2dfda"]}
        position-y={-0.01}
      />
      <mesh position={[0, 0.03, 1.8]}>
        <boxGeometry args={[0.7, 0.06, 2.6]} />
        <meshStandardMaterial color="#8F1018" />
      </mesh>
      <mesh position-y={0.08}>
        <cylinderGeometry args={[1.8, 1.9, 0.16, 48]} />
        <meshStandardMaterial color={isDark ? "#272730" : "#ffffff"} />
      </mesh>
      <Float speed={1.9} rotationIntensity={0.08} floatIntensity={0.2}>
        <mesh ref={emblem} position={[0, 1.68, -0.25]} rotation-y={0.55}>
          <extrudeGeometry
            args={[
              cShape,
              {
                depth: 0.55,
                bevelEnabled: true,
                bevelSize: 0.08,
                bevelThickness: 0.08,
                bevelSegments: 3,
                curveSegments: 32,
              },
            ]}
          />
          <meshPhysicalMaterial
            color="#D71920"
            roughness={0.2}
            clearcoat={1}
            emissive="#8F1018"
            emissiveIntensity={0.2}
          />
        </mesh>
      </Float>
      <DataOrbitals isDark={isDark} />
      {towers.map(([x, z, h, phase]) => (
        <Tower key={`${x}${z}`} x={x} z={z} h={h} phase={phase} />
      ))}
      {/* Lightweight static shadow disc instead of expensive multi-pass ContactShadows */}
      <mesh position-y={-0.43} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[5.4, 48]} />
        <meshBasicMaterial color="#171717" transparent opacity={isDark ? 0.25 : 0.07} />
      </mesh>
    </group>
  );
}

export default function Skyline({ active }: { active: boolean }) {
  const isDark = useIsDark();
  return (
    <Canvas
      dpr={[1, 1.35]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      frameloop={active ? "always" : "never"}
      style={{ touchAction: "pan-y" }}
      aria-hidden
    >
      <OrthographicCameraFit />
      <ambientLight intensity={1.35} />
      <directionalLight position={[4, 9, 5]} intensity={1.9} />
      <pointLight position={[-3, 4, 3]} intensity={0.75} color="#D71920" />
      <group position-y={-1.2}>
        <District isDark={isDark} />
      </group>
    </Canvas>
  );
}

function OrthographicCameraFit() {
  return (
    <OrthographicCamera
      makeDefault
      position={[7, 6, 9]}
      zoom={typeof window !== "undefined" && window.innerWidth < 768 ? 40 : 66}
      onUpdate={(c) => c.lookAt(0, 0, 0)}
    />
  );
}
