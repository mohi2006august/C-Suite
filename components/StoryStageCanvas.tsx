"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerspectiveCamera } from "@react-three/drei";
import { useRef } from "react";
import { MathUtils, Vector3, type PerspectiveCamera as ThreePerspectiveCamera } from "three";
import {
  SlideExecutiveCockpit,
  SlideHeroEVAssembly,
  SlideServerArchitecture,
} from "@/components/dioramas/DioramaIntroAndServer";
import {
  SlideDealersAndFinance,
  SlideFactoryAndShelf,
} from "@/components/dioramas/DioramaFactoryAndMarket";
import {
  SlideAuctionAndExchange,
  SlideEngineAndTrophy,
} from "@/components/dioramas/DioramaAuctionAndFinale";
import { sceneState } from "@/lib/scroll-driver";
import { useIsDark } from "@/components/ThemeToggle";

export interface FinanceTelemetry {
  priceDelta: number;
  expectedOrders: number;
  cfoCashEnd: number;
  isOverdraftRisk: boolean;
}

/**
 * Calibrated waypoints keeping every diorama bounded cleanly inside [42%..95%]
 * horizontally on desktop via dynamic negative-X lateral framing.
 */
const CAMERA_KEYFRAMES: { pos: [number, number, number]; look: [number, number, number] }[] = [
  { pos: [4.05, 2.35, 5.2], look: [0, 0.1, 0] }, // 01: CAD EV Fastback
  { pos: [0.35, 1.55, 5.65], look: [0, 0.1, 0] }, // 02: Dual-Core Architectural Server Rack
  { pos: [3.15, 2.35, 4.95], look: [0, 0.25, 0] }, // 03: CEO/CFO/CTO/COO Cockpit (full clock visible!)
  { pos: [0.15, 2.1, 5.55], look: [0, 0.15, 0] }, // 04: Minimal CAD Conveyor + Robotic Gantries
  { pos: [0.1, 2.05, 5.65], look: [0, 0.18, 0] }, // 05: Stepped Financial Waterfall Grid
  { pos: [0.15, 2.15, 5.95], look: [0, 0.35, -0.05] }, // 06: Auction Rotunda & Separated Projector Wall
  { pos: [0.1, 2.35, 5.75], look: [0, 0.3, 0] }, // 07: Clean Unobstructed Podium & 12-Step Ring
];

function MultiSlideCamera({ onSlideChange }: { onSlideChange?: (idx: number) => void }) {
  const camRef = useRef<ThreePerspectiveCamera>(null);
  const lookVec = useRef(new Vector3(-1.3, 0.1, 0));
  const lastReportedSlide = useRef(0);

  useFrame(({ size, pointer }, d) => {
    const cam = camRef.current;
    if (!cam) return;

    sceneState.smoothSlide = MathUtils.damp(
      sceneState.smoothSlide,
      sceneState.slideFloat,
      6.5,
      d,
    );

    const clamped = MathUtils.clamp(sceneState.smoothSlide, 0, CAMERA_KEYFRAMES.length - 1);
    const rounded = Math.round(clamped);
    if (rounded !== lastReportedSlide.current) {
      lastReportedSlide.current = rounded;
      onSlideChange?.(rounded);
    }

    const i0 = Math.floor(clamped);
    const i1 = Math.min(CAMERA_KEYFRAMES.length - 1, i0 + 1);
    const k = clamped - i0;
    const easeK = k * k * (3 - 2 * k);

    const kf0 = CAMERA_KEYFRAMES[i0];
    const kf1 = CAMERA_KEYFRAMES[i1];

    // Right-of-center framing on desktop (leaves quiet left space for overlay typography)
    const desktopRightShift =
      size.width >= 1280 ? -1.45 : size.width >= 1024 ? -1.55 : 0;

    const tx = MathUtils.lerp(kf0.pos[0], kf1.pos[0], easeK) + desktopRightShift;
    const ty = MathUtils.lerp(kf0.pos[1], kf1.pos[1], easeK);
    const tz = MathUtils.lerp(kf0.pos[2], kf1.pos[2], easeK);

    const lx = MathUtils.lerp(kf0.look[0], kf1.look[0], easeK) + desktopRightShift;
    const ly = MathUtils.lerp(kf0.look[1], kf1.look[1], easeK);
    const lz = MathUtils.lerp(kf0.look[2], kf1.look[2], easeK);

    cam.position.x = MathUtils.damp(cam.position.x, tx + pointer.x * 0.24, 5, d);
    cam.position.y = MathUtils.damp(cam.position.y, ty - pointer.y * 0.14, 5, d);
    cam.position.z = MathUtils.damp(cam.position.z, tz, 5, d);

    lookVec.current.x = MathUtils.damp(lookVec.current.x, lx, 5.5, d);
    lookVec.current.y = MathUtils.damp(lookVec.current.y, ly, 5.5, d);
    lookVec.current.z = MathUtils.damp(lookVec.current.z, lz, 5.5, d);

    cam.lookAt(lookVec.current);
  });

  return (
    <PerspectiveCamera ref={camRef} makeDefault position={[2.75, 2.35, 5.2]} fov={36} />
  );
}

export default function StoryStageCanvas({
  active,
  activeSlide,
  onSlideChange,
  financeTelemetry,
}: {
  active: boolean;
  activeSlide: number;
  onSlideChange?: (idx: number) => void;
  financeTelemetry: FinanceTelemetry;
}) {
  const isDark = useIsDark();

  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={active ? "always" : "never"}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", touchAction: "pan-y" }}
      aria-hidden
    >
      <MultiSlideCamera onSlideChange={onSlideChange} />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#F4F3EF"
          position={[0, 6, 3]}
          scale={[10, 5, 1]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#EAE8E2"
          position={[-6, 3, 2]}
          scale={[5, 4, 1]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#DCDAD2"
          position={[6, 3, -2]}
          scale={[5, 4, 1]}
          rotation={[0, -Math.PI / 2, 0]}
        />
      </Environment>

      <hemisphereLight
        args={[isDark ? "#EDEBE6" : "#F4F3EF", isDark ? "#181816" : "#C4C1B8", 0.78]}
      />
      <directionalLight position={[6, 10, 6]} intensity={1.35} color="#FAF8F4" />
      <directionalLight position={[-5, 6, -4]} intensity={0.45} color="#E6E3DB" />

      {/* Quiet Architectural Blueprint Grid centered cleanly with the right-shifted dioramas */}
      <gridHelper
        args={[
          8,
          16,
          isDark ? "#2D2D2A" : "#C4C1B8",
          isDark ? "#1D1D1B" : "#DDDAD2",
        ]}
        position={[0, -0.52, 0]}
      />

      <SlideHeroEVAssembly />
      <SlideServerArchitecture />
      <SlideExecutiveCockpit />
      <SlideFactoryAndShelf />
      <SlideDealersAndFinance
        showLabels={activeSlide === 4}
        telemetry={financeTelemetry}
      />
      <SlideAuctionAndExchange />
      <SlideEngineAndTrophy />
    </Canvas>
  );
}
