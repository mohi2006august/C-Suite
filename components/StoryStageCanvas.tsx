"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerspectiveCamera } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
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

const CAMERA_KEYFRAMES: { pos: [number, number, number]; look: [number, number, number] }[] = [
  { pos: [4.05, 2.35, 5.2], look: [0, 0.1, 0] }, // 01: CAD EV Fastback
  { pos: [0.35, 1.55, 5.65], look: [0, 0.1, 0] }, // 02: Dual-Core Server Rack
  { pos: [3.15, 2.35, 4.95], look: [0, 0.25, 0] }, // 03: CEO/CFO/CTO/COO Cockpit
  { pos: [0.15, 2.1, 5.55], look: [0, 0.15, 0] }, // 04: Minimal CAD Conveyor + Gantries
  { pos: [0.1, 2.05, 5.65], look: [0, 0.18, 0] }, // 05: Stepped Financial Waterfall Grid
  { pos: [0.15, 2.15, 5.95], look: [0, 0.35, -0.05] }, // 06: Auction Rotunda & Projector Wall
  { pos: [0.1, 2.35, 5.75], look: [0, 0.3, 0] }, // 07: Clean Unobstructed Podium & 12-Step Ring
];

function MultiSlideCamera({ onSlideChange }: { onSlideChange?: (idx: number) => void }) {
  const camRef = useRef<ThreePerspectiveCamera>(null);
  const lookVec = useRef(new Vector3(0, 0.1, 0));
  const lookOffsetVec = useRef(new Vector3());
  const lastReportedSlide = useRef(0);

  useFrame(({ size, pointer }, d) => {
    const cam = camRef.current;
    if (!cam) return;

    const isMobileViewport = size.width < 1024;
    const dampSpeed = isMobileViewport ? 8.5 : 6.5;

    sceneState.smoothSlide = MathUtils.damp(
      sceneState.smoothSlide,
      sceneState.slideFloat,
      dampSpeed,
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

    // Right-of-center shift on desktop, centered framing on mobile
    const desktopRightShift =
      size.width >= 1280 ? -1.45 : size.width >= 1024 ? -1.55 : 0;

    const basePosX = MathUtils.lerp(kf0.pos[0], kf1.pos[0], easeK);
    const basePosY = MathUtils.lerp(kf0.pos[1], kf1.pos[1], easeK);
    const basePosZ = MathUtils.lerp(kf0.pos[2], kf1.pos[2], easeK);

    const lx = MathUtils.lerp(kf0.look[0], kf1.look[0], easeK) + desktopRightShift;
    const ly = MathUtils.lerp(kf0.look[1], kf1.look[1], easeK);
    const lz = MathUtils.lerp(kf0.look[2], kf1.look[2], easeK);

    // Pull back proportionally on compact mobile aspect ratios so wide CAD dioramas never clip
    const aspect = size.width / Math.max(1, size.height);
    const distScale = isMobileViewport
      ? MathUtils.clamp(1.75 / Math.max(0.85, aspect), 1.15, 1.52)
      : 1;

    lookOffsetVec.current
      .set(
        basePosX - MathUtils.lerp(kf0.look[0], kf1.look[0], easeK),
        basePosY - ly,
        basePosZ - lz,
      )
      .multiplyScalar(distScale);

    const tx = lx + lookOffsetVec.current.x;
    const ty = ly + lookOffsetVec.current.y + (isMobileViewport ? 0.14 : 0);
    const tz = lz + lookOffsetVec.current.z;

    // Disable pointer parallax jump on touch screens so taps don't snap camera
    const pointerX = isMobileViewport ? 0 : pointer.x * 0.24;
    const pointerY = isMobileViewport ? 0 : pointer.y * 0.14;

    cam.position.x = MathUtils.damp(cam.position.x, tx + pointerX, 5.5, d);
    cam.position.y = MathUtils.damp(cam.position.y, ty - pointerY, 5.5, d);
    cam.position.z = MathUtils.damp(cam.position.z, tz, 5.5, d);

    lookVec.current.x = MathUtils.damp(lookVec.current.x, lx, 6, d);
    lookVec.current.y = MathUtils.damp(lookVec.current.y, ly, 6, d);
    lookVec.current.z = MathUtils.damp(lookVec.current.z, lz, 6, d);

    cam.lookAt(lookVec.current);
  });

  return (
    <PerspectiveCamera ref={camRef} makeDefault position={[3.95, 2.35, 5.2]} fov={36} />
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
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const sync = () => setIsMobile(window.innerWidth < 768);
    sync();
    window.addEventListener("resize", sync, { passive: true });
    return () => window.removeEventListener("resize", sync);
  }, []);

  return (
    <Canvas
      dpr={isMobile ? [1, 1.25] : [1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={active ? "always" : "never"}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", touchAction: "pan-y" }}
      aria-hidden
    >
      <MultiSlideCamera onSlideChange={onSlideChange} />

      <Environment resolution={isMobile ? 128 : 256} frames={1}>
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
