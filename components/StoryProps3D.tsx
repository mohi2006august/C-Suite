"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Group, LatheGeometry, MathUtils, Vector2, type Mesh } from "three";
import {
  makeLaptopScreenTexture,
  makePlaqueTexture,
  makeSymbolDiscTexture,
} from "@/lib/story-textures";
import { sceneState } from "@/lib/scroll-driver";

/** Opening Executive Chair + Laptop Terminal with live UI screen */
export function ExecutiveStationUnit({
  index,
  pos,
  rotY,
  roleLabel,
  metric,
  isDark,
}: {
  index: number;
  pos: [number, number, number];
  rotY: number;
  roleLabel: string;
  metric: string;
  isDark: boolean;
}) {
  const chairRef = useRef<Group>(null);
  const lidRef = useRef<Group>(null);
  const plaqueTex = useMemo(
    () => makePlaqueTexture(roleLabel, "", "#11131a", "#ffffff"),
    [roleLabel],
  );
  const screenTex = useMemo(
    () => makeLaptopScreenTexture(roleLabel, metric, "#D71920"),
    [roleLabel, metric],
  );

  useEffect(() => {
    return () => {
      plaqueTex?.dispose();
      screenTex?.dispose();
    };
  }, [plaqueTex, screenTex]);

  useFrame((_, d) => {
    const s = sceneState.smoothScroll;
    const isTeams = s > 0.12 && s < 0.36;
    const focused = sceneState.activeChair === index && isTeams;

    // Act 1->2: Laptops hinge open smoothly as teams sit down!
    if (lidRef.current) {
      const openAngle = MathUtils.clamp(0.18 + s * 4.2, 0.25, 1.88);
      lidRef.current.rotation.x = MathUtils.damp(lidRef.current.rotation.x, -openAngle, 5, d);
    }

    // Chairs pull in smoothly during Teams act and highlight active chair
    if (chairRef.current) {
      const pullIn = isTeams ? (focused ? -0.22 : -0.1) : 0.08;
      chairRef.current.position.z = MathUtils.damp(chairRef.current.position.z, 0.92 + pullIn, 5, d);
    }
  });

  const isSelected = sceneState.activeChair === index;
  const chairCol = isSelected ? "#D71920" : isDark ? "#2c3244" : "#f8fafc";

  return (
    <group position={pos} rotation-y={rotY}>
      {/* Laptop on table edge */}
      <group position={[0, 0.02, 0.18]}>
        <RoundedBox args={[0.56, 0.025, 0.38]} radius={0.01} position={[0, 0.012, 0]}>
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.25} />
        </RoundedBox>
        <group ref={lidRef} position={[0, 0.024, -0.18]}>
          <RoundedBox args={[0.56, 0.36, 0.018]} radius={0.01} position={[0, 0.18, 0]}>
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
          </RoundedBox>
          <mesh position={[0, 0.18, 0.011]}>
            <planeGeometry args={[0.51, 0.31]} />
            <meshBasicMaterial map={screenTex ?? undefined} color="#ffffff" />
          </mesh>
        </group>
      </group>

      {/* Role Nameplate on desk */}
      <group position={[0, 0.07, -0.18]}>
        <RoundedBox args={[0.48, 0.13, 0.04]} radius={0.012}>
          <meshStandardMaterial color="#11131a" />
        </RoundedBox>
        <mesh position={[0, 0, -0.022]} rotation-y={Math.PI}>
          <planeGeometry args={[0.44, 0.11]} />
          <meshBasicMaterial map={plaqueTex ?? undefined} color="#ffffff" />
        </mesh>
      </group>

      {/* Executive Swivel Chair */}
      <group ref={chairRef} position={[0, -0.78, 0.92]} rotation-y={Math.PI}>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.24, 0.28, 0.04, 18]} />
          <meshStandardMaterial color="#334155" metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.04, 0.045, 0.36, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} />
        </mesh>
        <RoundedBox args={[0.56, 0.1, 0.52]} radius={0.03} position={[0, 0.44, 0]}>
          <meshStandardMaterial color={chairCol} roughness={0.45} />
        </RoundedBox>
        <RoundedBox args={[0.52, 0.68, 0.09]} radius={0.03} position={[0, 0.82, -0.22]}>
          <meshStandardMaterial color={chairCol} roughness={0.45} />
        </RoundedBox>
        {[-0.31, 0.31].map((ax) => (
          <RoundedBox key={ax} args={[0.07, 0.05, 0.38]} radius={0.015} position={[ax, 0.62, 0]}>
            <meshStandardMaterial color="#11131a" />
          </RoundedBox>
        ))}
      </group>
    </group>
  );
}

/** 6 Distinct Sculpted Business Mechanisms for Act 3 (Six Strategic Decisions) */
export function SixDecisionModules({ isDark }: { isDark: boolean }) {
  const carouselRef = useRef<Group>(null);
  const scaleBeamRef = useRef<Group>(null);
  const gearARef = useRef<Group>(null);
  const gearBRef = useRef<Group>(null);
  const pressHeadRef = useRef<Mesh>(null);
  const coinStackRef = useRef<Group>(null);
  const salesBarsRef = useRef<Group>(null);
  const megaWaveRef = useRef<Mesh>(null);

  const coinTex = useMemo(() => makeSymbolDiscTexture("₹", "#f8fafc", "#11131a"), []);
  const tagTex = useMemo(() => makePlaqueTexture("PRICE ₹", "", "#D71920", "#ffffff"), []);
  const labels = useMemo(
    () =>
      ["01 FINANCE", "02 MARKETING", "03 PRODUCTION", "04 PRICING", "05 SALES", "06 RESOURCES"].map(
        (t) => makePlaqueTexture(t, "", "#0f172a", "#ffffff"),
      ),
    [],
  );

  const hornGeo = useMemo(() => {
    const pts = [
      new Vector2(0.08, 0),
      new Vector2(0.11, 0.14),
      new Vector2(0.24, 0.48),
      new Vector2(0.27, 0.54),
    ];
    return new LatheGeometry(pts, 28);
  }, []);

  useEffect(() => {
    return () => {
      coinTex?.dispose();
      tagTex?.dispose();
      labels.forEach((l) => l?.dispose());
      hornGeo.dispose();
    };
  }, [coinTex, tagTex, labels, hornGeo]);

  useFrame(({ clock }, d) => {
    const t = clock.elapsedTime;
    const s = sceneState.smoothScroll;
    const active = sceneState.activeLever;

    // Elevate the 6-module console out of the table center during Act 3 (0.28..0.58)
    const rise =
      s > 0.25 && s < 0.62
        ? MathUtils.clamp(Math.sin(((s - 0.25) / 0.37) * Math.PI) * 1.4, 0, 1)
        : 0;

    if (carouselRef.current) {
      carouselRef.current.position.y = MathUtils.damp(
        carouselRef.current.position.y,
        -0.95 + rise * 1.15,
        5,
        d,
      );
      // Rotate carousel to bring the currently selected lever facing front!
      const targetYaw = -(active / 6) * Math.PI * 2;
      carouselRef.current.rotation.y = MathUtils.damp(
        carouselRef.current.rotation.y,
        targetYaw,
        4.5,
        d,
      );
    }

    // Individual module animations driven live by slider values!
    const v = sceneState.leverValues;
    if (coinStackRef.current) {
      coinStackRef.current.scale.y = MathUtils.damp(
        coinStackRef.current.scale.y,
        0.5 + (v[0] / 100) * 1.1,
        5,
        d,
      );
    }
    if (megaWaveRef.current) {
      const p = (t * (0.7 + v[1] / 120)) % 1;
      megaWaveRef.current.scale.setScalar(0.75 + p * 0.85);
      megaWaveRef.current.position.x = 0.4 + p * 0.35;
      (megaWaveRef.current.material as { opacity: number }).opacity = (1 - p) * 0.6;
    }
    if (pressHeadRef.current) {
      const speed = 1.4 + (v[2] / 100) * 2.4;
      pressHeadRef.current.position.y = 0.35 + Math.abs(Math.sin(t * speed)) * 0.22;
    }
    if (scaleBeamRef.current) {
      const tilt = ((v[3] - 55) / 45) * 0.32;
      scaleBeamRef.current.rotation.z = MathUtils.damp(scaleBeamRef.current.rotation.z, tilt, 5, d);
    }
    if (salesBarsRef.current) {
      const boost = 0.5 + (v[4] / 100) * 0.9;
      salesBarsRef.current.scale.y = MathUtils.damp(salesBarsRef.current.scale.y, boost, 5, d);
    }
    if (gearARef.current && gearBRef.current) {
      const spd = 0.6 + (v[5] / 100) * 1.8;
      gearARef.current.rotation.z += d * spd;
      gearBRef.current.rotation.z -= d * spd * 1.3;
    }
  });

  const radius = 1.75;
  const angleFor = (i: number) => (i / 6) * Math.PI * 2;
  const pedColor = isDark ? "#1e2433" : "#ffffff";

  return (
    <group ref={carouselRef} position={[0, -0.95, 0]}>
      {/* Central rotary base */}
      <mesh position-y={0.04}>
        <cylinderGeometry args={[2.3, 2.4, 0.08, 48]} />
        <meshStandardMaterial color={isDark ? "#131722" : "#e5e7eb"} />
      </mesh>

      {/* 6 labelled plinth pads */}
      {Array.from({ length: 6 }, (_, i) => {
        const a = angleFor(i);
        const px = Math.sin(a) * radius;
        const pz = Math.cos(a) * radius;
        const active = i === sceneState.activeLever;
        return (
          <group key={i} position={[px, 0.08, pz]} rotation-y={a}>
            <RoundedBox args={[0.92, 0.1, 0.78]} radius={0.025} position-y={0.05}>
              <meshStandardMaterial color={active ? "#D71920" : pedColor} />
            </RoundedBox>
            <mesh position={[0, 0.05, 0.4]}>
              <planeGeometry args={[0.72, 0.16]} />
              <meshBasicMaterial map={labels[i] ?? undefined} color="#ffffff" />
            </mesh>
          </group>
        );
      })}

      {/* 0: FINANCE — Safe Vault & Rising ₹ Coin Stacks */}
      <group position={[Math.sin(angleFor(0)) * radius, 0.18, Math.cos(angleFor(0)) * radius]}>
        <RoundedBox args={[0.42, 0.46, 0.36]} radius={0.03} position={[-0.18, 0.23, 0]}>
          <meshStandardMaterial color="#11131a" roughness={0.35} />
        </RoundedBox>
        <mesh position={[-0.18, 0.24, 0.19]}>
          <torusGeometry args={[0.1, 0.02, 10, 24]} />
          <meshStandardMaterial color="#D71920" />
        </mesh>
        <group ref={coinStackRef} position={[0.2, 0, 0.05]}>
          {[0, 1, 2, 3, 4].map((c) => (
            <mesh key={c} position-y={0.04 + c * 0.075}>
              <cylinderGeometry args={[0.13, 0.13, 0.06, 20]} />
              <meshStandardMaterial color={c % 2 === 0 ? "#f8fafc" : "#cbd5e1"} />
            </mesh>
          ))}
          <mesh position-y={0.38} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.125, 20]} />
            <meshBasicMaterial map={coinTex ?? undefined} color="#ffffff" />
          </mesh>
        </group>
      </group>

      {/* 1: MARKETING — Broadcast Megaphone & Signal Wave */}
      <group
        position={[Math.sin(angleFor(1)) * radius, 0.18, Math.cos(angleFor(1)) * radius]}
        rotation-y={angleFor(1)}
      >
        <mesh position={[-0.08, 0.2, 0]}>
          <cylinderGeometry args={[0.04, 0.06, 0.36, 12]} />
          <meshStandardMaterial color="#11131a" />
        </mesh>
        <mesh geometry={hornGeo} position={[-0.15, 0.42, 0]} rotation-z={-Math.PI / 2}>
          <meshPhysicalMaterial color="#D71920" roughness={0.25} clearcoat={0.8} />
        </mesh>
        <mesh ref={megaWaveRef} position={[0.42, 0.42, 0]} rotation-y={Math.PI / 2}>
          <torusGeometry args={[0.24, 0.018, 10, 28]} />
          <meshBasicMaterial color="#D71920" transparent opacity={0.5} />
        </mesh>
      </group>

      {/* 2: PRODUCTION — Hydraulic Stamping Press */}
      <group
        position={[Math.sin(angleFor(2)) * radius, 0.18, Math.cos(angleFor(2)) * radius]}
        rotation-y={angleFor(2)}
      >
        {[-0.24, 0.24].map((px) => (
          <mesh key={px} position={[px, 0.34, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.66, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.7} />
          </mesh>
        ))}
        <RoundedBox args={[0.64, 0.1, 0.42]} radius={0.025} position={[0, 0.68, 0]}>
          <meshStandardMaterial color="#11131a" />
        </RoundedBox>
        <mesh ref={pressHeadRef} position={[0, 0.42, 0]}>
          <boxGeometry args={[0.36, 0.14, 0.28]} />
          <meshStandardMaterial color="#D71920" />
        </mesh>
        <RoundedBox args={[0.22, 0.16, 0.22]} radius={0.02} position={[0, 0.08, 0]}>
          <meshStandardMaterial color="#e2e8f0" />
        </RoundedBox>
      </group>

      {/* 3: PRICING — Tilting Balance Scale + ₹ Tag */}
      <group
        position={[Math.sin(angleFor(3)) * radius, 0.18, Math.cos(angleFor(3)) * radius]}
        rotation-y={angleFor(3)}
      >
        <mesh position={[0, 0.32, 0]}>
          <cylinderGeometry args={[0.035, 0.055, 0.62, 14]} />
          <meshStandardMaterial color="#11131a" />
        </mesh>
        <group ref={scaleBeamRef} position={[0, 0.6, 0]}>
          <mesh>
            <boxGeometry args={[0.64, 0.04, 0.04]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.7} />
          </mesh>
          <mesh position={[-0.28, -0.14, 0]}>
            <cylinderGeometry args={[0.13, 0.1, 0.04, 18]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0.28, -0.14, 0]}>
            <boxGeometry args={[0.2, 0.24, 0.03]} />
            <meshBasicMaterial map={tagTex ?? undefined} color="#ffffff" />
          </mesh>
        </group>
      </group>

      {/* 4: SALES — Ascending Growth Bar Chart */}
      <group
        position={[Math.sin(angleFor(4)) * radius, 0.18, Math.cos(angleFor(4)) * radius]}
        rotation-y={angleFor(4)}
      >
        <group ref={salesBarsRef}>
          {[0.2, 0.36, 0.52, 0.7].map((h, b) => (
            <RoundedBox
              key={b}
              args={[0.12, h, 0.18]}
              radius={0.015}
              position={[-0.24 + b * 0.16, h * 0.5, 0]}
            >
              <meshStandardMaterial color={b === 3 ? "#D71920" : "#334155"} />
            </RoundedBox>
          ))}
        </group>
      </group>

      {/* 5: RESOURCE MANAGEMENT — Synchronized Interlocking Gears */}
      <group
        position={[Math.sin(angleFor(5)) * radius, 0.18, Math.cos(angleFor(5)) * radius]}
        rotation-y={angleFor(5)}
      >
        <group ref={gearARef} position={[-0.14, 0.34, 0]}>
          <mesh rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.2, 0.2, 0.06, 20]} />
            <meshStandardMaterial color="#D71920" />
          </mesh>
          {Array.from({ length: 8 }, (_, t) => (
            <mesh
              key={t}
              position={[
                Math.cos((t / 8) * Math.PI * 2) * 0.22,
                Math.sin((t / 8) * Math.PI * 2) * 0.22,
                0,
              ]}
              rotation-z={(t / 8) * Math.PI * 2}
            >
              <boxGeometry args={[0.07, 0.05, 0.055]} />
              <meshStandardMaterial color="#D71920" />
            </mesh>
          ))}
        </group>
        <group ref={gearBRef} position={[0.19, 0.45, 0]}>
          <mesh rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.14, 0.14, 0.06, 16]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
          {Array.from({ length: 6 }, (_, t) => (
            <mesh
              key={t}
              position={[
                Math.cos((t / 6) * Math.PI * 2) * 0.16,
                Math.sin((t / 6) * Math.PI * 2) * 0.16,
                0,
              ]}
              rotation-z={(t / 6) * Math.PI * 2}
            >
              <boxGeometry args={[0.06, 0.045, 0.055]} />
              <meshStandardMaterial color="#64748b" />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
