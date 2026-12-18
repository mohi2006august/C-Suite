"use client";

import { Billboard, Edges, Html, Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { ExtrudeGeometry, Group, MathUtils, Shape, type Mesh } from "three";
import { useDioramaTransition } from "@/components/dioramas/useDioramaTransition";
import type { FinanceTelemetry } from "@/components/StoryStageCanvas";
import { sceneState } from "@/lib/scroll-driver";
import { makeMinimalTagTexture } from "@/lib/story-textures";
import { useIsDark } from "@/components/ThemeToggle";

/**
 * SLIDE 04 (#company):
 * Sleek Minimal CAD Conveyor Track + Cantilevered Robotic Gantry Stations + Dispenser Chute
 * (Removed heavy black floorplate banner and chunky primitive block stacks)
 */
export function SlideFactoryAndShelf() {
  const isDark = useIsDark();
  const rootRef = useRef<Group>(null);
  const batteryStackRef = useRef<Group>(null);
  const dropWaferRef = useRef<Mesh>(null);
  const gantryArmARef = useRef<Group>(null);
  const gantryArmBRef = useRef<Group>(null);
  const evAdvancingRef = useRef<Group>(null);
  const laserRef = useRef<Mesh>(null);

  const wire = isDark ? "#EDEBE6" : "#111111";
  const plateCol = isDark ? "#222220" : "#DCD9D0";

  const miniEvGeo = useMemo(() => {
    const s = new Shape();
    s.moveTo(-0.34, 0);
    s.lineTo(-0.34, 0.05);
    s.lineTo(-0.2, 0.1);
    s.lineTo(-0.06, 0.19);
    s.lineTo(0.14, 0.19);
    s.lineTo(0.34, 0.1);
    s.lineTo(0.34, 0);
    s.lineTo(-0.34, 0);
    const g = new ExtrudeGeometry(s, { depth: 0.32, bevelEnabled: false });
    g.translate(0, 0, -0.16);
    return g;
  }, []);

  const tagShelf = useMemo(() => makeMinimalTagTexture("SHARED SHELF", isDark, false), [isDark]);
  const tagGantry = useMemo(() => makeMinimalTagTexture("ROBOTIC GANTRY", isDark, false), [isDark]);
  const tagQa = useMemo(() => makeMinimalTagTexture("QA LASER // STORE", isDark, true), [isDark]);

  useEffect(() => {
    return () => {
      miniEvGeo.dispose();
      tagShelf?.dispose();
      tagGantry?.dispose();
      tagQa?.dispose();
    };
  }, [miniEvGeo, tagShelf, tagGantry, tagQa]);

  useDioramaTransition(rootRef, 3);

  useFrame(({ clock }, d) => {
    if (!rootRef.current?.visible) return;
    const t = clock.elapsedTime;
    const speed = 0.65 + (sceneState.factoryOutput / 140) * 1.45;

    if (batteryStackRef.current) {
      const shelfScale = 0.22 + (sceneState.shelfSupply / 100) * 0.78;
      batteryStackRef.current.scale.y = MathUtils.damp(batteryStackRef.current.scale.y, shelfScale, 6, d);
    }

    if (sceneState.batteryBuyPulse > 0) {
      sceneState.batteryBuyPulse = Math.max(0, sceneState.batteryBuyPulse - d * 0.9);
    }
    if (dropWaferRef.current) {
      const p = 1 - sceneState.batteryBuyPulse;
      if (sceneState.batteryBuyPulse > 0.02) {
        dropWaferRef.current.visible = true;
        dropWaferRef.current.position.set(
          MathUtils.lerp(-1.42, -0.65, p),
          MathUtils.lerp(0.85, 0.14, p * p),
          0,
        );
      } else {
        dropWaferRef.current.visible = false;
      }
    }

    // Precision synchronized robotic gantry sweep
    if (gantryArmARef.current) {
      gantryArmARef.current.rotation.z = Math.sin(t * speed * 1.8) * 0.24 - 0.12;
    }
    if (gantryArmBRef.current) {
      gantryArmBRef.current.rotation.z = -Math.sin(t * speed * 1.8) * 0.22 + 0.12;
    }

    if (evAdvancingRef.current) {
      const cycle = (t * 0.36 * speed) % 1;
      evAdvancingRef.current.position.x = MathUtils.lerp(-1.25, 1.45, cycle);
      const scaleTier = sceneState.evTier === 0 ? 0.85 : sceneState.evTier === 1 ? 1.0 : 1.15;
      evAdvancingRef.current.scale.setScalar(
        MathUtils.damp(evAdvancingRef.current.scale.x, scaleTier, 7, d),
      );
    }

    if (laserRef.current) {
      const qa = sceneState.qualityCheck;
      laserRef.current.position.y = 0.28 + Math.sin(t * (2.5 + qa)) * 0.12;
      const mat = laserRef.current.material as { opacity: number };
      mat.opacity = 0.2 + (qa / 5) * 0.65;
    }
  });

  const tierColor =
    sceneState.evTier === 0 ? "#DCD9D0" : sceneState.evTier === 1 ? "#8B8980" : "#C81E1E";
  const isLowShelf = sceneState.shelfSupply < 35;

  return (
    <group ref={rootRef} position={[0, -0.22, 0]}>
      {/* Sleek Flush Conveyor Base Track */}
      <mesh position={[0, -0.04, 0]}>
        <boxGeometry args={[3.95, 0.06, 0.92]} />
        <meshStandardMaterial color={plateCol} flatShading roughness={0.75} />
        <Edges threshold={12} color={wire} />
      </mesh>
      <Line
        points={[
          [-1.85, 0.005, 0.34],
          [1.85, 0.005, 0.34],
        ]}
        color={wire}
        lineWidth={1}
      />
      <Line
        points={[
          [-1.85, 0.005, -0.34],
          [1.85, 0.005, -0.34],
        ]}
        color={wire}
        lineWidth={1}
      />

      {/* Left: Streamlined Shared Shelf Battery Dispenser */}
      <group position={[-1.52, 0, -0.26]}>
        <mesh position-y={0.44}>
          <boxGeometry args={[0.46, 0.88, 0.4]} />
          <meshStandardMaterial color="#181816" flatShading roughness={0.6} />
          <Edges threshold={12} color={wire} />
        </mesh>
        <group ref={batteryStackRef} position={[0, 0.04, 0]}>
          {[0, 1, 2, 3, 4, 5].map((b) => (
            <mesh key={b} position={[0, 0.06 + b * 0.125, 0.03]}>
              <boxGeometry args={[0.36, 0.065, 0.3]} />
              <meshStandardMaterial
                color={isLowShelf ? "#C81E1E" : "#8B8980"}
                flatShading
                roughness={0.5}
              />
              <Edges threshold={15} color={wire} />
            </mesh>
          ))}
        </group>
        <Billboard position={[0, 1.08, 0]}>
          <mesh>
            <planeGeometry args={[0.74, 0.15]} />
            <meshBasicMaterial map={tagShelf ?? undefined} />
          </mesh>
        </Billboard>
      </group>

      {/* Kinetic Falling Battery Wafer */}
      <mesh ref={dropWaferRef} visible={false}>
        <boxGeometry args={[0.24, 0.08, 0.24]} />
        <meshStandardMaterial color="#C81E1E" flatShading />
        <Edges threshold={12} color={wire} />
      </mesh>

      {/* Center: Twin Minimal Cantilevered Robotic Gantries */}
      <group position={[-0.22, 0, -0.45]}>
        <mesh position-y={0.48}>
          <boxGeometry args={[0.1, 0.96, 0.1]} />
          <meshStandardMaterial color="#2D2D2A" flatShading />
          <Edges threshold={12} color={wire} />
        </mesh>
        <group ref={gantryArmARef} position={[0, 0.92, 0.12]}>
          <mesh position={[0, -0.18, 0.22]} rotation-x={0.45}>
            <boxGeometry args={[0.07, 0.56, 0.07]} />
            <meshStandardMaterial color="#8B8980" flatShading />
            <Edges threshold={12} color={wire} />
          </mesh>
          <mesh position={[0, -0.4, 0.36]}>
            <boxGeometry args={[0.12, 0.12, 0.12]} />
            <meshStandardMaterial color="#C81E1E" flatShading />
          </mesh>
        </group>
        <Billboard position={[0.2, 1.18, 0.2]}>
          <mesh>
            <planeGeometry args={[0.84, 0.15]} />
            <meshBasicMaterial map={tagGantry ?? undefined} />
          </mesh>
        </Billboard>
      </group>

      <group position={[0.45, 0, -0.45]}>
        <mesh position-y={0.48}>
          <boxGeometry args={[0.1, 0.96, 0.1]} />
          <meshStandardMaterial color="#2D2D2A" flatShading />
          <Edges threshold={12} color={wire} />
        </mesh>
        <group ref={gantryArmBRef} position={[0, 0.92, 0.12]}>
          <mesh position={[0, -0.18, 0.22]} rotation-x={0.45}>
            <boxGeometry args={[0.07, 0.56, 0.07]} />
            <meshStandardMaterial color="#8B8980" flatShading />
            <Edges threshold={12} color={wire} />
          </mesh>
        </group>
      </group>

      {/* Advancing Segmented Mini CAD EV on Track */}
      <group ref={evAdvancingRef} position={[0, 0.02, 0]}>
        <mesh geometry={miniEvGeo}>
          <meshStandardMaterial color={tierColor} flatShading roughness={0.6} />
          <Edges threshold={12} color={wire} />
        </mesh>
        {[
          [-0.2, 0, 0.16],
          [0.2, 0, 0.16],
          [-0.2, 0, -0.16],
          [0.2, 0, -0.16],
        ].map((wp, wi) => (
          <mesh key={wi} position={wp as [number, number, number]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.055, 0.055, 0.04, 14]} />
            <meshStandardMaterial color="#181816" flatShading />
          </mesh>
        ))}
      </group>

      {/* Right: Slim Quality Inspection Arch & Car Store Marker */}
      <group position={[1.18, 0, 0]}>
        <Line
          points={[
            [0, 0, -0.38],
            [0, 0.65, -0.38],
            [0, 0.65, 0.38],
            [0, 0, 0.38],
          ]}
          color={wire}
          lineWidth={1.25}
        />
        <mesh ref={laserRef} position={[0, 0.3, 0]}>
          <boxGeometry args={[0.015, 0.015, 0.72]} />
          <meshBasicMaterial color="#C81E1E" transparent opacity={0.6} />
        </mesh>
        <Billboard position={[0.15, 0.9, 0]}>
          <mesh>
            <planeGeometry args={[0.92, 0.15]} />
            <meshBasicMaterial map={tagQa ?? undefined} />
          </mesh>
        </Billboard>
      </group>
    </group>
  );
}

/**
 * SLIDE 05 (#decisions):
 * Architectural Stepped Waterfall Bar Graph on a Flat Ruled Grid with Exact Live Caps
 * (Removed floating red dealer cubes, random grey pillars, clipped ring, and heavy black plaque)
 */
export function SlideDealersAndFinance({
  showLabels,
  telemetry,
}: {
  showLabels: boolean;
  telemetry: FinanceTelemetry;
}) {
  const isDark = useIsDark();
  const rootRef = useRef<Group>(null);
  const wfBarRefs = useRef<(Mesh | null)[]>([]);
  const wire = isDark ? "#EDEBE6" : "#111111";
  const deckCol = isDark ? "#1C1C1A" : "#E5E3DC";

  useDioramaTransition(rootRef, 4);

  const stepXs = [-1.45, -0.87, -0.29, 0.29, 0.87, 1.45];

  useFrame((_, d) => {
    if (!rootRef.current?.visible) return;
    const sold = sceneState.soldWhatIf;

    // Stepped cumulative financial waterfall: [Start 11.0, Parts -3.03, Factory/R&D -0.96, +Sales, Tax/Interest -0.55, End Cash]
    const scaleY = 0.145; // maps ₹ Cr cleanly into meters
    const startH = 11.0;
    const partsDrop = 3.03;
    const opsDrop = 0.96;
    const salesGain = (sold * 5.2) / 100;
    const taxDrop = 0.55;
    const endH = startH - partsDrop - opsDrop + salesGain - taxDrop;

    const intervals: [number, number][] = [
      [0, startH], // 0: Start Cash (0 -> 11.0)
      [startH - partsDrop, startH], // 1: Parts Outflow
      [startH - partsDrop - opsDrop, startH - partsDrop], // 2: Ops/R&D Outflow
      [
        startH - partsDrop - opsDrop,
        startH - partsDrop - opsDrop + salesGain,
      ], // 3: +Sales Inflow
      [
        endH,
        startH - partsDrop - opsDrop + salesGain,
      ], // 4: Tax & Debt Outflow
      [Math.min(0, endH), Math.max(0, endH)], // 5: Ending Cash Balance
    ];

    wfBarRefs.current.forEach((bar, i) => {
      if (!bar) return;
      const [y0, y1] = intervals[i];
      const h = Math.max(0.08, Math.abs(y1 - y0) * scaleY);
      const midY = ((y0 + y1) * 0.5) * scaleY - 0.55;
      bar.scale.y = MathUtils.damp(bar.scale.y, h, 7, d);
      bar.position.y = MathUtils.damp(bar.position.y, midY, 7, d);
    });
  });

  const barDefs = [
    { label: "START", col: isDark ? "#3A3A36" : "#8B8980" },
    { label: "PARTS", col: "#C81E1E" },
    { label: "OPS/R&D", col: "#C81E1E" },
    { label: "+SALES", col: "#B47B38" },
    { label: "TAX/INT", col: "#C81E1E" },
    { label: "END CASH", col: telemetry.isOverdraftRisk ? "#C81E1E" : isDark ? "#DCD9D0" : "#1D1D1A" },
  ];

  return (
    <group ref={rootRef} position={[0, -0.15, 0]}>
      {/* Flat Ruled Ledger Deck */}
      <mesh position={[0, -0.61, 0]}>
        <boxGeometry args={[3.9, 0.06, 1.35]} />
        <meshStandardMaterial color={deckCol} flatShading roughness={0.8} />
        <Edges threshold={12} color={wire} />
      </mesh>

      {/* Hairline ₹0 Cr Reference Floor Plane */}
      <mesh position={[0, -0.55, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[3.7, 1.1]} />
        <meshBasicMaterial
          color={telemetry.isOverdraftRisk ? "#C81E1E" : wire}
          transparent
          opacity={telemetry.isOverdraftRisk ? 0.24 : 0.06}
        />
      </mesh>

      {/* Clean Stepped Waterfall Columns */}
      {stepXs.map((wx, i) => (
        <mesh
          key={barDefs[i].label}
          ref={(el) => {
            wfBarRefs.current[i] = el;
          }}
          position={[wx, 0.1, 0]}
        >
          <boxGeometry args={[0.38, 1, 0.38]} />
          <meshStandardMaterial color={barDefs[i].col} flatShading roughness={0.55} />
          <Edges threshold={12} color={wire} />
        </mesh>
      ))}

      {/* Crisp Exact Numeric Caps (only mounted when Slide 05 is active -> zero stray labels!) */}
      {showLabels && (
        <>
          <Html
            position={[0.29, 1.48, 0]}
            center
            zIndexRange={[1, 4]}
            style={{ pointerEvents: "none" }}
          >
            <div className="whitespace-nowrap border border-[rgba(17,17,17,0.3)] bg-paper px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-ink dark:border-[rgba(237,235,230,0.3)] dark:bg-carbon dark:text-bone sm:px-2 sm:py-1 sm:text-[10px]">
              <span className="text-red">
                {telemetry.priceDelta >= 0 ? `+${telemetry.priceDelta}` : telemetry.priceDelta}%
              </span>{" "}
              // {telemetry.expectedOrders} ORDERS
            </div>
          </Html>

          <Html
            position={[1.45, Math.max(-0.2, (telemetry.cfoCashEnd * 0.145) - 0.32), 0]}
            center
            zIndexRange={[1, 4]}
            style={{ pointerEvents: "none" }}
          >
            <div
              className={`whitespace-nowrap border px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider sm:px-2 sm:py-1 sm:text-[10px] ${
                telemetry.isOverdraftRisk
                  ? "border-red bg-red text-bone"
                  : "border-ink bg-ink text-paper dark:border-bone dark:bg-bone dark:text-carbon"
              }`}
            >
              ₹{telemetry.cfoCashEnd.toFixed(2)} CR
            </div>
          </Html>
        </>
      )}
    </group>
  );
}
