"use client";

import { Billboard, Edges, Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  Color,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  MathUtils,
  Object3D,
  Shape,
  type Mesh,
} from "three";
import { useDioramaTransition } from "@/components/dioramas/useDioramaTransition";
import { sceneState } from "@/lib/scroll-driver";
import {
  makeCadCalloutTexture,
  makeLaptopScreenTexture,
  makeMinimalTagTexture,
  makeStudioShadowTexture,
} from "@/lib/story-textures";
import { useIsDark } from "@/components/ThemeToggle";

const TEMP_OBJ = new Object3D();
const TEMP_COL = new Color();

/**
 * SLIDE 01 (#hero):
 * Flush-mounted Industrial CAD Fastback EV with wheel arch cavities,
 * 14 segmented prismatic battery cells, subtle ground shadow, and safely clamped leader lines.
 */
export function SlideHeroEVAssembly() {
  const isDark = useIsDark();
  const rootRef = useRef<Group>(null);
  const turntableRef = useRef<Group>(null);
  const bodyShellRef = useRef<Group>(null);
  const chassisRef = useRef<Group>(null);
  const batteryRef = useRef<Group>(null);
  const computeRef = useRef<Group>(null);
  const wheelRefs = useRef<(Group | null)[]>([]);
  const rotorRefs = useRef<(Mesh | null)[]>([]);
  const shadowRef = useRef<Mesh>(null);
  const swarmRef = useRef<InstancedMesh>(null);

  const wireColor = isDark ? "#EDEBE6" : "#111111";
  const bodyColor = isDark ? "#2A2A27" : "#DCD9D0";
  const chassisColor = isDark ? "#383834" : "#B8B5AC";
  const cellColor = isDark ? "#1E1E1C" : "#2D2D2A";

  const carBodyGeo = useMemo(() => {
    const s = new Shape();
    s.moveTo(-1.42, 0.0);
    s.lineTo(-1.44, 0.14);
    s.lineTo(-1.28, 0.24);
    s.lineTo(-0.72, 0.34);
    s.lineTo(-0.22, 0.65);
    s.lineTo(0.46, 0.65);
    s.lineTo(1.22, 0.38);
    s.lineTo(1.38, 0.32);
    s.lineTo(1.36, 0.12);
    s.lineTo(1.18, 0.0);
    s.lineTo(-1.42, 0.0);

    const geo = new ExtrudeGeometry(s, {
      depth: 1.2,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 1,
      steps: 1,
    });
    geo.translate(0, 0, -0.6);
    return geo;
  }, []);

  const cabinRecessGeo = useMemo(() => {
    const s = new Shape();
    s.moveTo(-0.66, 0.34);
    s.lineTo(-0.2, 0.62);
    s.lineTo(0.44, 0.62);
    s.lineTo(1.08, 0.38);
    s.lineTo(-0.66, 0.34);

    const geo = new ExtrudeGeometry(s, {
      depth: 1.02,
      bevelEnabled: false,
    });
    geo.translate(0, 0, -0.51);
    return geo;
  }, []);

  const shadowTex = useMemo(() => makeStudioShadowTexture(), []);
  const calloutBattery = useMemo(
    () => makeCadCalloutTexture("BATT-PACK · 14×", "PRISMATIC ARRAY", isDark, false),
    [isDark],
  );
  const calloutChassis = useMemo(
    () => makeCadCalloutTexture("CHASSIS · MID", "DUAL MOTOR DECK", isDark, false),
    [isDark],
  );
  const calloutBody = useMemo(
    () => makeCadCalloutTexture("UNIT COST · ₹2.85L", "EV-02 BODY SHELL", isDark, true),
    [isDark],
  );

  useEffect(() => {
    return () => {
      carBodyGeo.dispose();
      cabinRecessGeo.dispose();
      shadowTex?.dispose();
      calloutBattery?.dispose();
      calloutChassis?.dispose();
      calloutBody?.dispose();
    };
  }, [carBodyGeo, cabinRecessGeo, shadowTex, calloutBattery, calloutChassis, calloutBody]);

  useDioramaTransition(rootRef, 0);

  const wheelCoords: [number, number, number][] = [
    [-0.94, 0.23, 0.64],
    [0.94, 0.23, 0.64],
    [-0.94, 0.23, -0.64],
    [0.94, 0.23, -0.64],
  ];

  const cellIndices = useMemo(() => Array.from({ length: 14 }, (_, i) => i), []);

  useFrame(({ clock }, d) => {
    if (!rootRef.current?.visible) return;
    const t = clock.elapsedTime;

    // Only explode when user toggles button or actively scrolls past hero center
    const scrollEx = MathUtils.clamp(sceneState.smoothSlide * 1.4, 0, 1);
    const explode = MathUtils.clamp(Math.max(sceneState.heroExplode, scrollEx), 0, 1);

    if (turntableRef.current) {
      turntableRef.current.rotation.y = Math.sin(t * 0.22) * 0.28 + 0.45;
    }

    // Flush resting height (0.21) tightly seated over chassis/wheels -> cleanly separates on explode
    if (bodyShellRef.current) {
      bodyShellRef.current.position.y = MathUtils.damp(
        bodyShellRef.current.position.y,
        0.21 + explode * 0.78,
        7,
        d,
      );
    }
    if (computeRef.current) {
      computeRef.current.position.y = MathUtils.damp(
        computeRef.current.position.y,
        0.22 + explode * 0.4,
        7,
        d,
      );
    }
    if (chassisRef.current) {
      chassisRef.current.position.y = MathUtils.damp(
        chassisRef.current.position.y,
        0.16 + explode * 0.12,
        7,
        d,
      );
    }
    if (batteryRef.current) {
      batteryRef.current.position.y = MathUtils.damp(
        batteryRef.current.position.y,
        0.08 - explode * 0.22,
        7,
        d,
      );
    }

    if (shadowRef.current) {
      const shScale = 1 - explode * 0.14;
      shadowRef.current.scale.set(shScale * 3.6, shScale * 2.1, 1);
    }

    rotorRefs.current.forEach((r) => {
      if (r) r.rotation.x += d * (2.4 + explode * 2.2);
    });

    wheelRefs.current.forEach((w, idx) => {
      if (!w) return;
      const base = wheelCoords[idx];
      const signZ = base[2] > 0 ? 1 : -1;
      w.position.z = MathUtils.damp(w.position.z, base[2] + signZ * explode * 0.24, 7, d);
      w.rotation.z += d * 1.25;
    });

    // Subtle calm perimeter markers (60 Companies)
    const swarm = swarmRef.current;
    if (swarm) {
      for (let i = 0; i < 60; i++) {
        const radius = i % 2 === 0 ? 2.45 : 2.68;
        const angle = (i / 60) * Math.PI * 2 + t * 0.05;
        TEMP_OBJ.position.set(Math.cos(angle) * radius, -0.37, Math.sin(angle) * radius);
        TEMP_OBJ.rotation.set(0, -angle, 0);
        TEMP_OBJ.scale.setScalar(i === 0 ? 1.35 : 0.8);
        TEMP_OBJ.updateMatrix();
        swarm.setMatrixAt(i, TEMP_OBJ.matrix);
        TEMP_COL.set(i === 0 ? "#C81E1E" : isDark ? "#52504A" : "#9E9B93");
        swarm.setColorAt(i, TEMP_COL);
      }
      swarm.instanceMatrix.needsUpdate = true;
      if (swarm.instanceColor) swarm.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.1, 0]}>
      {/* Architectural Calibration Perimeter Circles */}
      <mesh position-y={-0.38} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[2.05, 2.07, 72]} />
        <meshBasicMaterial color={wireColor} transparent opacity={0.25} />
      </mesh>
      <mesh position-y={-0.38} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[2.44, 2.455, 72]} />
        <meshBasicMaterial color={wireColor} transparent opacity={0.14} />
      </mesh>

      {/* Soft Ground Studio Shadow */}
      <mesh ref={shadowRef} position={[0, -0.375, 0]} rotation-x={-Math.PI / 2} scale={[3.6, 2.1, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex ?? undefined} transparent opacity={0.85} depthWrite={false} />
      </mesh>

      <group ref={turntableRef} position={[0, -0.18, 0]}>
        {/* LAYER 1: 14 Segmented Prismatic Battery Cells */}
        <group ref={batteryRef} position={[0, 0.08, 0]}>
          <mesh>
            <boxGeometry args={[1.76, 0.045, 0.88]} />
            <meshStandardMaterial color={chassisColor} flatShading roughness={0.65} metalness={0.35} />
            <Edges threshold={12} color={wireColor} />
          </mesh>
          {cellIndices.map((idx) => {
            const col = idx % 7;
            const row = Math.floor(idx / 7);
            const cx = -0.63 + col * 0.21;
            const cz = row === 0 ? -0.21 : 0.21;
            return (
              <mesh key={idx} position={[cx, 0.05, cz]}>
                <boxGeometry args={[0.16, 0.055, 0.34]} />
                <meshStandardMaterial color={cellColor} flatShading roughness={0.5} metalness={0.3} />
                <Edges threshold={15} color={isDark ? "#9E9B93" : "#444440"} />
              </mesh>
            );
          })}
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[1.45, 0.014, 0.035]} />
            <meshStandardMaterial color="#C81E1E" roughness={0.4} metalness={0.2} />
          </mesh>

          {/* Clamped BATT-PACK · 14× Leader Line */}
          <group>
            <mesh position={[0.62, 0.05, 0.42]}>
              <boxGeometry args={[0.04, 0.04, 0.04]} />
              <meshBasicMaterial color="#C81E1E" />
            </mesh>
            <Line
              points={[
                [0.62, 0.05, 0.42],
                [0.92, -0.02, 0.65],
                [1.14, -0.02, 0.65],
              ]}
              color={wireColor}
              lineWidth={1.1}
            />
            <Billboard position={[1.56, -0.02, 0.65]}>
              <mesh>
                <planeGeometry args={[0.88, 0.19]} />
                <meshBasicMaterial map={calloutBattery ?? undefined} />
              </mesh>
            </Billboard>
          </group>
        </group>

        {/* LAYER 2: Skateboard Chassis + Dual Drive Motors */}
        <group ref={chassisRef} position={[0, 0.16, 0]}>
          <mesh>
            <boxGeometry args={[2.28, 0.05, 0.98]} />
            <meshStandardMaterial color={chassisColor} flatShading roughness={0.6} metalness={0.45} />
            <Edges threshold={12} color={wireColor} />
          </mesh>
          {[-0.94, 0.94].map((ax, i) => (
            <group key={ax} position={[ax, 0.03, 0]}>
              <mesh rotation-x={Math.PI / 2}>
                <cylinderGeometry args={[0.04, 0.04, 1.24, 10]} />
                <meshStandardMaterial color="#706E67" flatShading metalness={0.6} roughness={0.4} />
                <Edges threshold={15} color={wireColor} />
              </mesh>
              <mesh
                ref={(el) => {
                  rotorRefs.current[i] = el;
                }}
                rotation-x={Math.PI / 2}
              >
                <cylinderGeometry args={[0.12, 0.12, 0.32, 8]} />
                <meshStandardMaterial color="#9A6B38" flatShading metalness={0.65} roughness={0.3} />
                <Edges threshold={12} color={wireColor} />
              </mesh>
            </group>
          ))}

          {/* Clamped CHASSIS · MID Leader Line */}
          <group>
            <mesh position={[-0.88, 0.04, 0.45]}>
              <boxGeometry args={[0.04, 0.04, 0.04]} />
              <meshBasicMaterial color={wireColor} />
            </mesh>
            <Line
              points={[
                [-0.88, 0.04, 0.45],
                [-1.12, 0.24, 0.65],
                [-1.28, 0.24, 0.65],
              ]}
              color={wireColor}
              lineWidth={1.1}
            />
            <Billboard position={[-1.68, 0.24, 0.65]}>
              <mesh>
                <planeGeometry args={[0.88, 0.19]} />
                <meshBasicMaterial map={calloutChassis ?? undefined} />
              </mesh>
            </Billboard>
          </group>
        </group>

        {/* LAYER 3: Power Electronics Module */}
        <group ref={computeRef} position={[0.32, 0.22, 0]}>
          <mesh>
            <boxGeometry args={[0.32, 0.045, 0.34]} />
            <meshStandardMaterial color="#181816" flatShading metalness={0.5} roughness={0.4} />
            <Edges threshold={12} color="#C81E1E" />
          </mesh>
        </group>

        {/* LAYER 4: Recessed Wheel Arch Wells & Wheel Assemblies */}
        {wheelCoords.map((wc, i) => (
          <group
            key={i}
            ref={(el) => {
              wheelRefs.current[i] = el;
            }}
            position={wc}
          >
            {/* Dark Fender Arch Liner backing inside wheel bay */}
            <mesh position={[0, 0.03, wc[2] > 0 ? -0.11 : 0.11]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.33, 0.33, 0.04, 16, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color="#181816" flatShading roughness={0.9} />
            </mesh>
            <mesh rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.28, 0.28, 0.18, 28]} />
              <meshStandardMaterial color="#181816" flatShading roughness={0.85} metalness={0.1} />
              <Edges threshold={18} color="#4A4943" />
            </mesh>
            <mesh rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.175, 0.175, 0.195, 10]} />
              <meshStandardMaterial color="#A8A69E" flatShading metalness={0.55} roughness={0.35} />
              <Edges threshold={15} color={wireColor} />
            </mesh>
            <mesh position={[-0.07, 0.05, wc[2] > 0 ? -0.01 : 0.01]}>
              <boxGeometry args={[0.08, 0.11, 0.1]} />
              <meshStandardMaterial color="#C81E1E" flatShading roughness={0.4} />
            </mesh>
          </group>
        ))}

        {/* LAYER 5: Sculpted Fastback CAD Shell + Wheel Arch Flares + Clamped Callout */}
        <group ref={bodyShellRef} position={[0, 0.21, 0]}>
          <mesh geometry={carBodyGeo}>
            <meshStandardMaterial color={bodyColor} flatShading roughness={0.72} metalness={0.24} />
            <Edges threshold={12} color={wireColor} lineWidth={1.15} />
          </mesh>

          <mesh geometry={cabinRecessGeo}>
            <meshStandardMaterial color="#1E1E1C" flatShading roughness={0.55} metalness={0.3} />
            <Edges threshold={14} color={isDark ? "#9E9B93" : "#222220"} />
          </mesh>

          {/* Subtle Recessed Side Fender Trim Cavities */}
          {[
            [-0.94, 0.09, 0.61],
            [0.94, 0.09, 0.61],
            [-0.94, 0.09, -0.61],
            [0.94, 0.09, -0.61],
          ].map((fp, fi) => (
            <mesh key={fi} position={fp as [number, number, number]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.31, 0.31, 0.04, 16, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color="#181816" flatShading roughness={0.8} />
            </mesh>
          ))}

          {/* Restrained Signal-Red Rear Brake Slit */}
          <mesh position={[1.375, 0.24, 0]}>
            <boxGeometry args={[0.02, 0.032, 1.02]} />
            <meshStandardMaterial color="#C81E1E" emissive="#C81E1E" emissiveIntensity={0.35} />
          </mesh>

          {/* Clamped UNIT COST · ₹2.85L Callout */}
          <group>
            <mesh position={[0.16, 0.66, 0]}>
              <boxGeometry args={[0.042, 0.042, 0.042]} />
              <meshBasicMaterial color="#C81E1E" />
            </mesh>
            <Line
              points={[
                [0.16, 0.66, 0],
                [0.36, 0.94, 0.16],
                [0.64, 0.94, 0.16],
              ]}
              color="#C81E1E"
              lineWidth={1.2}
            />
            <Billboard position={[1.08, 0.94, 0.16]}>
              <mesh>
                <planeGeometry args={[0.92, 0.19]} />
                <meshBasicMaterial map={calloutBody ?? undefined} />
              </mesh>
            </Billboard>
          </group>
        </group>
      </group>

      {/* 60 Subtle Architectural Company Perimeter Markers */}
      <instancedMesh ref={swarmRef} args={[undefined, undefined, 60]}>
        <boxGeometry args={[0.11, 0.03, 0.055]} />
        <meshStandardMaterial flatShading metalness={0.3} roughness={0.6} />
      </instancedMesh>
    </group>
  );
}

/**
 * SLIDE 02 (#architecture):
 * Clean Grounded Dual-Core Server Rack Monolith + Orthogonal Signal-Red Fiber Traces
 * (Zero floating black plaques, zero oversized wireframe box, zero floating octahedron)
 */
export function SlideServerArchitecture() {
  const isDark = useIsDark();
  const rootRef = useRef<Group>(null);
  const pulseRef = useRef<InstancedMesh>(null);

  const wire = isDark ? "#EDEBE6" : "#111111";
  const chassisCol = isDark ? "#242422" : "#DCD9D0";
  const bladeCol = isDark ? "#181816" : "#2D2D2A";

  const tagLive = useMemo(
    () => makeMinimalTagTexture("LIVE ENGINE // 1s", isDark, false),
    [isDark],
  );
  const tagBrain = useMemo(
    () => makeMinimalTagTexture("QUARTER BRAIN // 0.01s", isDark, true),
    [isDark],
  );
  const tagStandby = useMemo(
    () => makeMinimalTagTexture("STANDBY // 60s", isDark, false),
    [isDark],
  );

  useEffect(() => {
    return () => {
      tagLive?.dispose();
      tagBrain?.dispose();
      tagStandby?.dispose();
    };
  }, [tagLive, tagBrain, tagStandby]);

  useDioramaTransition(rootRef, 1);

  useFrame(({ clock }) => {
    if (!rootRef.current?.visible) return;
    const t = clock.elapsedTime;
    const mode = sceneState.serverMode; // 0 Live Engine, 1 Quarter Brain, 2 Standby Mirror

    // Thin horizontal fiber-optic pulse segments along Manhattan traces
    const inst = pulseRef.current;
    if (inst) {
      for (let i = 0; i < 36; i++) {
        const phase = (t * (mode === 1 ? 1.15 : 0.78) + i / 36) % 1;
        let x = 0;
        let y = 0;
        let z = 0;

        if (mode === 0) {
          // Left Rack (-0.85) <-> Center Bus (0) across bridge y = 1.05
          if (phase < 0.35) {
            x = -0.85;
            y = MathUtils.lerp(-0.1, 1.08, phase / 0.35);
          } else if (phase < 0.7) {
            x = MathUtils.lerp(-0.85, 0.85, (phase - 0.35) / 0.35);
            y = 1.08;
          } else {
            x = 0.85;
            y = MathUtils.lerp(1.08, -0.1, (phase - 0.7) / 0.3);
          }
          z = (i % 2 === 0 ? 1 : -1) * 0.16;
          TEMP_COL.set("#C81E1E");
        } else if (mode === 1) {
          // Right Rack Core compute burst downwards through Audit Base
          x = 0.85 + ((i % 3) - 1) * 0.18;
          y = MathUtils.lerp(1.08, -0.25, phase);
          z = 0.25;
          TEMP_COL.set("#C81E1E");
        } else {
          // Failover trace straight from Vault Base to Standby Tower (+1.85)
          if (phase < 0.5) {
            x = MathUtils.lerp(-0.85, 1.75, phase * 2);
            y = -0.28;
          } else {
            x = 1.75;
            y = MathUtils.lerp(-0.28, 0.45, (phase - 0.5) * 2);
          }
          z = 0.28;
          TEMP_COL.set("#B47B38");
        }

        TEMP_OBJ.position.set(x, y, z);
        TEMP_OBJ.scale.setScalar(1);
        TEMP_OBJ.updateMatrix();
        inst.setMatrixAt(i, TEMP_OBJ.matrix);
        inst.setColorAt(i, TEMP_COL);
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    }
  });

  const mode = sceneState.serverMode;

  return (
    <group ref={rootRef} position={[0, -0.15, 0]}>
      {/* Stepped Grounded Structural Floor Base */}
      <mesh position={[0.15, -0.35, 0]}>
        <boxGeometry args={[4.1, 0.1, 1.55]} />
        <meshStandardMaterial color={chassisCol} flatShading roughness={0.75} />
        <Edges threshold={12} color={wire} />
      </mesh>

      {/* Orthogonal Floor Red Signal Trace Rail */}
      <Line
        points={[
          [-0.85, -0.29, 0.42],
          [0.85, -0.29, 0.42],
          [1.75, -0.29, 0.42],
        ]}
        color="#C81E1E"
        lineWidth={1.5}
      />

      {/* Overhead Interconnect Signal Bridge */}
      <Line
        points={[
          [-0.85, 1.08, 0],
          [0.85, 1.08, 0],
        ]}
        color="#C81E1E"
        lineWidth={1.5}
      />
      <mesh position={[0, 1.08, 0]}>
        <boxGeometry args={[1.76, 0.04, 0.14]} />
        <meshStandardMaterial color={bladeCol} flatShading />
        <Edges threshold={12} color={wire} />
      </mesh>

      {/* LEFT SERVER TOWER: LIVE ENGINE (6 Stepped Blades) */}
      <group position={[-0.85, 0.36, 0]}>
        <mesh>
          <boxGeometry args={[0.92, 1.32, 0.84]} />
          <meshStandardMaterial color={chassisCol} flatShading roughness={0.7} />
          <Edges threshold={12} color={mode === 0 ? "#C81E1E" : wire} />
        </mesh>
        {[-0.45, -0.25, -0.05, 0.15, 0.35, 0.52].map((by, idx) => (
          <mesh key={idx} position={[0, by, 0.02]}>
            <boxGeometry args={[0.8, 0.11, 0.84]} />
            <meshStandardMaterial color={bladeCol} flatShading roughness={0.5} />
            <Edges threshold={15} color={idx === 0 && mode === 0 ? "#C81E1E" : wire} />
          </mesh>
        ))}
        <Billboard position={[0, 0.92, 0]}>
          <mesh>
            <planeGeometry args={[1.05, 0.2]} />
            <meshBasicMaterial map={tagLive ?? undefined} />
          </mesh>
        </Billboard>
      </group>

      {/* RIGHT SERVER TOWER: QUARTER BRAIN (12-Step Compute Stack) */}
      <group position={[0.85, 0.36, 0]}>
        <mesh>
          <boxGeometry args={[0.98, 1.32, 0.84]} />
          <meshStandardMaterial color={chassisCol} flatShading roughness={0.7} />
          <Edges threshold={12} color={mode === 1 ? "#C81E1E" : wire} />
        </mesh>
        {/* Central vertical signal spine */}
        <mesh position={[0, 0, 0.43]}>
          <boxGeometry args={[0.04, 1.15, 0.02]} />
          <meshStandardMaterial color="#C81E1E" />
        </mesh>
        {[-0.45, -0.25, -0.05, 0.15, 0.35, 0.52].map((by, idx) => (
          <mesh key={idx} position={[0, by, 0.02]}>
            <boxGeometry args={[0.86, 0.11, 0.84]} />
            <meshStandardMaterial color={bladeCol} flatShading roughness={0.5} />
            <Edges threshold={15} color={mode === 1 ? "#C81E1E" : wire} />
          </mesh>
        ))}
        <Billboard position={[0, 0.92, 0]}>
          <mesh>
            <planeGeometry args={[1.15, 0.2]} />
            <meshBasicMaterial map={tagBrain ?? undefined} />
          </mesh>
        </Billboard>
      </group>

      {/* FAR RIGHT: STANDBY FAILOVER MIRROR BLADE */}
      <group position={[1.75, 0.05, 0.15]}>
        <mesh>
          <boxGeometry args={[0.48, 0.72, 0.58]} />
          <meshStandardMaterial
            color={mode === 2 ? "#B47B38" : bladeCol}
            flatShading
            roughness={0.55}
          />
          <Edges threshold={12} color={wire} />
        </mesh>
        <Billboard position={[0, 0.56, 0]}>
          <mesh>
            <planeGeometry args={[0.84, 0.18]} />
            <meshBasicMaterial map={tagStandby ?? undefined} />
          </mesh>
        </Billboard>
      </group>

      {/* Thin Architectural Fiber Data Traces */}
      <instancedMesh ref={pulseRef} args={[undefined, undefined, 36]}>
        <boxGeometry args={[0.09, 0.026, 0.026]} />
        <meshBasicMaterial />
      </instancedMesh>
    </group>
  );
}

/**
 * SLIDE 03 (#teams):
 * CEO · CFO · CTO · COO Executive Diamond Cockpit
 * (Mounted wall clock framed cleanly inside viewport, NO floating octas/cubes, camera-facing minimal tags)
 */
export function SlideExecutiveCockpit() {
  const isDark = useIsDark();
  const rootRef = useRef<Group>(null);
  const deckGroupRef = useRef<Group>(null);
  const clockHandRef = useRef<Group>(null);
  const tracePulseRef = useRef<InstancedMesh>(null);

  const wire = isDark ? "#EDEBE6" : "#111111";
  const deckCol = isDark ? "#20201E" : "#DCD9D0";

  const screens = useMemo(
    () => [
      makeLaptopScreenTexture("CEO · MARKET", "₹5.20L", "#C81E1E", "PRICE · ADS · LOCK"),
      makeLaptopScreenTexture("CFO · FINANCE", "₹8.46Cr", "#262624", "BUDGET · LOANS · CAP"),
      makeLaptopScreenTexture("CTO · R&D LAB", "LV 4/10", "#353532", "RANGE · SAFETY · SMART"),
      makeLaptopScreenTexture("COO · FACTORY", "110 EVs", "#4A4943", "PARTS · LINES · QA"),
    ],
    [],
  );

  const tags = useMemo(
    () =>
      ["CEO · MARKET", "CFO · FINANCE", "CTO · R&D LAB", "COO · FACTORY"].map((roleLabel, idx) =>
        makeMinimalTagTexture(roleLabel, isDark, idx === sceneState.activeRole),
      ),
    // Recreate when dark mode flips cleanly
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isDark],
  );

  useEffect(() => {
    return () => {
      screens.forEach((s) => s?.dispose());
      tags.forEach((t) => t?.dispose());
    };
  }, [screens, tags]);

  useDioramaTransition(rootRef, 2);

  const seatOffsets: [number, number, number][] = [
    [0, 0, 1.38],
    [1.38, 0, 0],
    [0, 0, -1.38],
    [-1.38, 0, 0],
  ];

  useFrame(({ clock }, d) => {
    if (!rootRef.current?.visible) return;
    const t = clock.elapsedTime;
    const active = sceneState.activeRole;

    if (deckGroupRef.current) {
      const targetYaw = -(active / 4) * Math.PI * 2;
      deckGroupRef.current.rotation.y = MathUtils.damp(
        deckGroupRef.current.rotation.y,
        targetYaw,
        5.5,
        d,
      );
    }

    if (clockHandRef.current) {
      clockHandRef.current.rotation.z = -t * 0.4;
    }

    // Subtle planar table surface signal pulse dashes along orthogonal desk channels
    const inst = tracePulseRef.current;
    if (inst) {
      const src = seatOffsets[active];
      for (let i = 0; i < 12; i++) {
        const dstIdx = (active + 1 + (i % 3)) % 4;
        const dst = seatOffsets[dstIdx];
        const phase = (t * 0.9 + i / 12) % 1;

        const px =
          phase < 0.5
            ? MathUtils.lerp(src[0] * 0.72, 0, phase * 2)
            : MathUtils.lerp(0, dst[0] * 0.72, (phase - 0.5) * 2);
        const pz =
          phase < 0.5
            ? MathUtils.lerp(src[2] * 0.72, 0, phase * 2)
            : MathUtils.lerp(0, dst[2] * 0.72, (phase - 0.5) * 2);

        TEMP_OBJ.position.set(px, 0.012, pz);
        TEMP_OBJ.scale.setScalar(1);
        TEMP_OBJ.updateMatrix();
        inst.setMatrixAt(i, TEMP_OBJ.matrix);
        TEMP_COL.set("#C81E1E");
        inst.setColorAt(i, TEMP_COL);
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.22, 0]}>
      {/* Framed 60-Min Quarter Dial mounted comfortably on sleek center mast */}
      <group position={[0, 1.16, 0]}>
        {/* Vertical Mast from Hub */}
        <mesh position={[0, -0.52, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.62, 8]} />
          <meshStandardMaterial color={wire} />
        </mesh>
        <Billboard>
          <mesh>
            <ringGeometry args={[0.31, 0.34, 48]} />
            <meshBasicMaterial color={wire} />
          </mesh>
          <mesh position={[0, 0, -0.01]}>
            <circleGeometry args={[0.31, 36]} />
            <meshBasicMaterial color={isDark ? "#181816" : "#F4F3EF"} />
          </mesh>
          <group ref={clockHandRef} position={[0, 0, 0.01]}>
            <mesh position={[0, 0.11, 0]}>
              <boxGeometry args={[0.02, 0.22, 0.01]} />
              <meshBasicMaterial color="#C81E1E" />
            </mesh>
          </group>
        </Billboard>
      </group>

      <group ref={deckGroupRef}>
        {/* Main Circular Boardroom Plinth */}
        <mesh position-y={-0.06}>
          <cylinderGeometry args={[2.02, 2.12, 0.1, 24]} />
          <meshStandardMaterial color={deckCol} flatShading roughness={0.75} metalness={0.2} />
          <Edges threshold={12} color={wire} />
        </mesh>

        {/* Central Company Capital Stanchion */}
        <mesh position-y={0.14}>
          <cylinderGeometry args={[0.34, 0.38, 0.32, 12]} />
          <meshStandardMaterial color="#181816" flatShading roughness={0.5} />
          <Edges threshold={12} color="#C81E1E" />
        </mesh>

        {/* Planar Table Surface Hairline Traces */}
        <Line
          points={[
            [0, 0.005, 1.05],
            [0, 0.005, -1.05],
          ]}
          color={wire}
          lineWidth={1}
        />
        <Line
          points={[
            [1.05, 0.005, 0],
            [-1.05, 0.005, 0],
          ]}
          color={wire}
          lineWidth={1}
        />

        {seatOffsets.map((pos, idx) => {
          const rotY = Math.atan2(pos[0], pos[2]);
          const active = sceneState.activeRole === idx;
          return (
            <group key={idx} position={pos} rotation-y={rotY}>
              {/* Executive Laptop */}
              <group position={[0, 0.02, -0.2]} rotation-y={Math.PI}>
                <mesh>
                  <boxGeometry args={[0.62, 0.024, 0.4]} />
                  <meshStandardMaterial color={deckCol} flatShading metalness={0.4} roughness={0.5} />
                  <Edges threshold={15} color={wire} />
                </mesh>
                <mesh position={[0, 0.2, -0.19]} rotation-x={-0.25}>
                  <boxGeometry args={[0.62, 0.4, 0.02]} />
                  <meshStandardMaterial color="#181816" flatShading />
                  <Edges threshold={15} color={active ? "#C81E1E" : wire} />
                </mesh>
                <mesh position={[0, 0.2, -0.175]} rotation-x={-0.25}>
                  <planeGeometry args={[0.56, 0.34]} />
                  <meshBasicMaterial map={screens[idx] ?? undefined} />
                </mesh>
              </group>

              {/* Crisp Flat Camera-Facing Role Tag beside Laptop */}
              <Billboard position={[0, 0.62, -0.34]}>
                <mesh>
                  <planeGeometry args={[0.78, 0.16]} />
                  <meshBasicMaterial map={tags[idx] ?? undefined} />
                </mesh>
              </Billboard>

              {/* Ergonomic Architectural Chair */}
              <group position={[0, -0.1, 0.54]} rotation-y={Math.PI}>
                <mesh position-y={0.22}>
                  <boxGeometry args={[0.5, 0.075, 0.44]} />
                  <meshStandardMaterial
                    color={active ? "#C81E1E" : "#383834"}
                    flatShading
                    roughness={0.6}
                  />
                  <Edges threshold={15} color={wire} />
                </mesh>
                <mesh position={[0, 0.52, -0.18]}>
                  <boxGeometry args={[0.48, 0.56, 0.065]} />
                  <meshStandardMaterial
                    color={active ? "#C81E1E" : "#262624"}
                    flatShading
                    roughness={0.6}
                  />
                  <Edges threshold={15} color={wire} />
                </mesh>
              </group>
            </group>
          );
        })}

        {/* Sleek Flat Planar Sync Trace Pulses on Desk Surface */}
        <instancedMesh ref={tracePulseRef} args={[undefined, undefined, 12]}>
          <boxGeometry args={[0.07, 0.015, 0.07]} />
          <meshBasicMaterial />
        </instancedMesh>
      </group>
    </group>
  );
}
