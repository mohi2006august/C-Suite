"use client";

import { Edges, Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Group, LatheGeometry, MathUtils, Vector2, type Mesh } from "three";
import { useDioramaTransition } from "@/components/dioramas/useDioramaTransition";
import { sceneState } from "@/lib/scroll-driver";
import { SIX_QUARTERS } from "@/lib/simulation-data";
import { makePlaqueTexture, makeStockWallTexture } from "@/lib/story-textures";
import { useIsDark } from "@/components/ThemeToggle";

/**
 * SLIDE 06 (#auction):
 * CRITICAL FIX: Exchange Bar Chart moved cleanly BELOW/RIGHT of Projector Wall
 * so `Q2 COMPETE — 2,000 Batteries` screen text is 100% unobstructed.
 * Auction rotunda simplified to a clean circular plinth, single lectern, and crisp gavel.
 */
export function SlideAuctionAndExchange() {
  const isDark = useIsDark();
  const rootRef = useRef<Group>(null);
  const gavelArmRef = useRef<Group>(null);
  const lastSlamRef = useRef(-10);
  const shockRingRef = useRef<Mesh>(null);
  const barRefs = useRef<(Mesh | null)[]>([]);

  const wire = isDark ? "#EDEBE6" : "#111111";

  const wallTextures = useMemo(
    () =>
      SIX_QUARTERS.map((item, idx) =>
        makeStockWallTexture(
          `${item.q}: ${item.title.toUpperCase()} — ${item.auction}`,
          `${item.day.toUpperCase()} · ${item.newsShock}`,
          idx >= 1,
        ),
      ),
    [],
  );

  useEffect(() => () => wallTextures.forEach((t) => t?.dispose()), [wallTextures]);

  useDioramaTransition(rootRef, 5);

  useFrame(({ clock }, d) => {
    if (!rootRef.current?.visible) return;
    const t = clock.elapsedTime;
    const q = sceneState.activeQuarter;
    if (sceneState.gavelPending) {
      sceneState.gavelPending = false;
      lastSlamRef.current = t;
    }
    const age = t - lastSlamRef.current;

    if (gavelArmRef.current) {
      let targetAngle = 0.45 + Math.sin(t * 1.8) * 0.04;
      if (age >= 0 && age < 0.72) {
        if (age < 0.14) {
          targetAngle = MathUtils.lerp(0.45, -0.32, age / 0.14);
        } else {
          targetAngle = MathUtils.lerp(-0.32, 0.45, (age - 0.14) / 0.58);
        }
      }
      gavelArmRef.current.rotation.z = MathUtils.damp(gavelArmRef.current.rotation.z, targetAngle, 20, d);
    }

    if (shockRingRef.current) {
      const waveAge = age - 0.12;
      if (waveAge > 0 && waveAge < 1.0) {
        shockRingRef.current.visible = true;
        const p = waveAge / 1.0;
        shockRingRef.current.scale.setScalar(0.5 + p * 3.4);
        (shockRingRef.current.material as { opacity: number }).opacity = (1 - p) * 0.75;
      } else {
        shockRingRef.current.visible = false;
      }
    }

    // Compact exchange bars kept strictly <= 0.85m high so they never approach projector bottom!
    barRefs.current.forEach((m, i) => {
      if (!m) return;
      const isYours = i === 2;
      const base = isYours
        ? 0.45 + (q / 5) * 0.3 + Math.min(0.22, (sceneState.highestBid - 40) * 0.015)
        : 0.25 + ((i * 5 + q * 3) % 5) * 0.1;
      m.scale.y = MathUtils.damp(m.scale.y, base, 6, d);
      m.position.y = m.scale.y * 0.5 - 0.42;
    });
  });

  const activeWallTex = wallTextures[sceneState.activeQuarter] ?? wallTextures[0];

  return (
    <group ref={rootRef} position={[0, -0.18, 0]}>
      {/* Rear-Upper Wide Exchange Projector Wall — Completely Unobstructed */}
      <group position={[0, 1.38, -0.95]}>
        <mesh>
          <boxGeometry args={[3.75, 1.06, 0.08]} />
          <meshStandardMaterial color="#181816" flatShading roughness={0.65} />
          <Edges threshold={12} color={wire} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[3.58, 0.94]} />
          <meshBasicMaterial map={activeWallTex ?? undefined} />
        </mesh>
      </group>

      {/* Front-Left Uncluttered Circular Auction Stage & Single Lectern + Gavel */}
      <group position={[-0.78, -0.42, 0.55]}>
        <mesh position-y={0.04}>
          <cylinderGeometry args={[0.92, 0.98, 0.08, 32]} />
          <meshStandardMaterial color={isDark ? "#242422" : "#DCD9D0"} flatShading roughness={0.75} />
          <Edges threshold={14} color={wire} />
        </mesh>

        {/* Single Sleek Architectural Lectern */}
        <mesh position={[-0.18, 0.32, -0.05]}>
          <boxGeometry args={[0.42, 0.48, 0.32]} />
          <meshStandardMaterial color="#181816" flatShading roughness={0.6} />
          <Edges threshold={12} color={wire} />
        </mesh>
        {/* Brass Strike Block */}
        <mesh position={[-0.18, 0.58, 0.04]}>
          <cylinderGeometry args={[0.14, 0.16, 0.05, 16]} />
          <meshStandardMaterial color="#B47B38" flatShading metalness={0.65} roughness={0.3} />
          <Edges threshold={15} color={wire} />
        </mesh>

        <mesh ref={shockRingRef} position={[-0.18, 0.61, 0.04]} rotation-x={-Math.PI / 2} visible={false}>
          <ringGeometry args={[0.18, 0.22, 36]} />
          <meshBasicMaterial color="#C81E1E" transparent opacity={0.75} />
        </mesh>

        {/* Minimalist Gavel Silhouette */}
        <group position={[0.26, 0.63, 0.04]} ref={gavelArmRef}>
          <mesh position={[-0.22, 0, 0]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.02, 0.024, 0.44, 10]} />
            <meshStandardMaterial color="#DCD9D0" flatShading />
            <Edges threshold={12} color={wire} />
          </mesh>
          <mesh position={[-0.44, 0, 0]}>
            <cylinderGeometry args={[0.095, 0.095, 0.26, 12]} />
            <meshStandardMaterial color="#C81E1E" flatShading />
            <Edges threshold={12} color={wire} />
          </mesh>
        </group>
      </group>

      {/* Far-Right Low Exchange Bar Deck — Safely Below the Projector Bottom Edge */}
      <group position={[1.05, 0, 0.2]}>
        <mesh position={[0, -0.45, 0]}>
          <boxGeometry args={[1.65, 0.05, 0.72]} />
          <meshStandardMaterial color={isDark ? "#20201E" : "#DCD9D0"} flatShading />
          <Edges threshold={12} color={wire} />
        </mesh>
        {[-0.56, -0.28, 0, 0.28, 0.56].map((bx, i) => (
          <mesh
            key={bx}
            ref={(el) => {
              barRefs.current[i] = el;
            }}
            position={[bx, -0.1, 0]}
          >
            <boxGeometry args={[0.18, 1, 0.18]} />
            <meshStandardMaterial
              color={i === 2 ? "#C81E1E" : "#8B8980"}
              flatShading
              roughness={0.55}
            />
            <Edges threshold={12} color={wire} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * SLIDE 07 (#score):
 * Minimal Unobstructed Championship Podium & Trophy Chalice + 12-Step Floor Chronometer
 * (Removed translucent red glass doors, floating particles, and noisy foreground cylinders)
 */
export function SlideEngineAndTrophy() {
  const isDark = useIsDark();
  const rootRef = useRef<Group>(null);
  const chronoRefs = useRef<(Mesh | null)[]>([]);
  const lastEngineRunRef = useRef(-10);
  const auditLineRef = useRef<Mesh>(null);
  const trophyRef = useRef<Group>(null);
  const gyroRef = useRef<Mesh>(null);

  const wire = isDark ? "#EDEBE6" : "#111111";

  const trophyPlaque = useMemo(
    () => makePlaqueTexture("94.8 / 100 PTS", "TOP 3 · AUDIT VERIFIED", "#F4F3EF", "#111111"),
    [],
  );

  const chaliceGeo = useMemo(() => {
    const pts = [
      new Vector2(0, 0),
      new Vector2(0.16, 0),
      new Vector2(0.12, 0.08),
      new Vector2(0.065, 0.2),
      new Vector2(0.065, 0.38),
      new Vector2(0.16, 0.48),
      new Vector2(0.3, 0.72),
      new Vector2(0.32, 0.94),
      new Vector2(0.28, 0.94),
      new Vector2(0.24, 0.72),
      new Vector2(0, 0.5),
    ];
    return new LatheGeometry(pts, 18);
  }, []);

  useEffect(() => {
    return () => {
      trophyPlaque?.dispose();
      chaliceGeo.dispose();
    };
  }, [trophyPlaque, chaliceGeo]);

  useDioramaTransition(rootRef, 6);

  useFrame(({ clock }, d) => {
    if (!rootRef.current?.visible) return;
    const t = clock.elapsedTime;
    const approved = sceneState.auditApproved;
    if (sceneState.engineRunPending) {
      sceneState.engineRunPending = false;
      lastEngineRunRef.current = t;
    }
    const runAge = t - lastEngineRunRef.current;

    chronoRefs.current.forEach((node, i) => {
      if (!node) return;
      const isActiveBurst = runAge >= 0 && runAge < 1.8 && Math.abs((runAge / 1.8) * 12 - i) < 1.4;
      const idleWave = Math.sin(t * 2 - i * 0.52) > 0.75;
      const boost = isActiveBurst ? 1.55 : idleWave ? 1.15 : 1;
      node.scale.setScalar(MathUtils.damp(node.scale.x, boost, 10, d));
    });

    // Clean flat floor threshold line lowers seamlessly when Audit Gate is Approved
    if (auditLineRef.current) {
      auditLineRef.current.position.y = MathUtils.damp(
        auditLineRef.current.position.y,
        approved ? -0.37 : -0.22,
        6,
        d,
      );
    }

    if (trophyRef.current) {
      trophyRef.current.position.y = MathUtils.damp(
        trophyRef.current.position.y,
        approved ? 0.34 : 0.24,
        5,
        d,
      );
      trophyRef.current.rotation.y += d * 0.38;
    }
    if (gyroRef.current) {
      gyroRef.current.rotation.x += d * 0.42;
      gyroRef.current.rotation.y += d * 0.3;
    }
  });

  const scoreBars = [
    { x: -1.12, h: 0.92, col: "#C81E1E" },
    { x: -0.56, h: 0.68, col: isDark ? "#DCD9D0" : "#2D2D2A" },
    { x: 0, h: 0.46, col: "#8B8980" },
    { x: 0.56, h: 0.46, col: "#5A5852" },
    { x: 1.12, h: 0.32, col: "#B47B38" },
  ];

  return (
    <group ref={rootRef} position={[0, -0.15, 0]}>
      {/* 12-Step Quarter Engine Flush Floor Chrono Ring */}
      <group position={[0, -0.36, 0]} rotation-x={Math.PI / 2}>
        <mesh>
          <ringGeometry args={[1.95, 1.97, 64]} />
          <meshBasicMaterial color={wire} transparent opacity={0.3} />
        </mesh>
      </group>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <mesh
            key={i}
            ref={(el) => {
              chronoRefs.current[i] = el;
            }}
            position={[Math.sin(a) * 1.95, -0.35, Math.cos(a) * 1.95]}
          >
            <boxGeometry args={[0.14, 0.05, 0.14]} />
            <meshStandardMaterial color="#C81E1E" flatShading />
            <Edges threshold={12} color={wire} />
          </mesh>
        );
      })}

      {/* Minimal Architectural 3-Tier Podium */}
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[0.98, 0.44, 0.82]} />
        <meshStandardMaterial color={isDark ? "#242422" : "#DCD9D0"} flatShading />
        <Edges threshold={12} color={wire} />
      </mesh>
      <mesh position={[-0.92, -0.02, 0]}>
        <boxGeometry args={[0.78, 0.28, 0.72]} />
        <meshStandardMaterial color={isDark ? "#1C1C1A" : "#CBC8BE"} flatShading />
        <Edges threshold={12} color={wire} />
      </mesh>
      <mesh position={[0.92, -0.06, 0]}>
        <boxGeometry args={[0.78, 0.2, 0.72]} />
        <meshStandardMaterial color={isDark ? "#181816" : "#B8B5AC"} flatShading />
        <Edges threshold={12} color={wire} />
      </mesh>

      {/* Unobstructed 94.8 / 100 PTS Plaque placed cleanly in Podium Foreground */}
      <mesh position={[0, -0.06, 0.44]} rotation-x={-0.14}>
        <planeGeometry args={[0.92, 0.26]} />
        <meshBasicMaterial map={trophyPlaque ?? undefined} />
      </mesh>

      {/* Slim Rear 5-Weight Score Columns (35 · 25 · 15 · 15 · 10) */}
      <group position={[0, -0.16, -0.92]}>
        {scoreBars.map((b) => (
          <mesh key={b.x} position={[b.x, b.h * 0.5, 0]}>
            <boxGeometry args={[0.24, b.h, 0.2]} />
            <meshStandardMaterial color={b.col} flatShading roughness={0.5} />
            <Edges threshold={12} color={wire} />
          </mesh>
        ))}
      </group>

      {/* Low Flush Audit Gate Threshold Rule (Never blocks podium) */}
      <mesh ref={auditLineRef} position={[0, -0.37, 0.75]}>
        <boxGeometry args={[2.1, 0.04, 0.04]} />
        <meshBasicMaterial color="#C81E1E" />
      </mesh>
      <Line
        points={[
          [-1.05, -0.35, 0.75],
          [1.05, -0.35, 0.75],
        ]}
        color={wire}
        lineWidth={1}
      />

      {/* Minimal Matte Brushed Trophy Chalice */}
      <group ref={trophyRef} position={[0, 0.34, 0]}>
        <mesh position-y={0.05}>
          <cylinderGeometry args={[0.24, 0.28, 0.1, 14]} />
          <meshStandardMaterial color="#C81E1E" flatShading />
          <Edges threshold={12} color={wire} />
        </mesh>
        <mesh geometry={chaliceGeo} position-y={0.1}>
          <meshStandardMaterial color="#DCD9D0" flatShading metalness={0.65} roughness={0.3} />
          <Edges threshold={12} color={wire} />
        </mesh>
        {[-0.29, 0.29].map((hx) => (
          <mesh key={hx} position={[hx, 0.78, 0]}>
            <torusGeometry args={[0.11, 0.018, 8, 16]} />
            <meshStandardMaterial color="#B47B38" flatShading metalness={0.7} />
          </mesh>
        ))}
        <mesh ref={gyroRef} position-y={0.7}>
          <torusGeometry args={[0.62, 0.01, 8, 48]} />
          <meshBasicMaterial color={wire} />
        </mesh>
      </group>
    </group>
  );
}
