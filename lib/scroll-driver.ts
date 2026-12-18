"use client";

import { useEffect, type RefObject } from "react";

export const sceneState = {
  /** Raw scroll progress [0..1] across entire document */
  targetScroll: 0,
  /** Smoothed scroll progress [0..1] interpolated in Three.js useFrame */
  smoothScroll: 0,
  /** Normalized progress [0..1] across the split 3D sticky stage */
  stageProgress: 0,
  /** Smoothed progress [0..1] for the split 3D stage */
  smoothStage: 0,
  /** Continuous active slide index [0..6] across the 7 interactive architecture slides */
  slideFloat: 0,
  /** Smoothed continuous slide index [0..6] inside Three.js useFrame */
  smoothSlide: 0,
  /** Scroll velocity impulse [-1..1] */
  velocity: 0,

  // Slide 01: Hero EV Assembly
  heroExplode: 0, // 0 assembled cleanly over chassis .. 1 exploded EV layers

  // Slide 02: One Server Architecture
  serverMode: 0 as 0 | 1 | 2, // 0 Live Engine, 1 Quarter Engine, 2 Standby Failover

  // Slide 03: CEO / CFO / CTO / COO Cockpit
  activeChair: 0,
  activeRole: 0,

  // Slide 04: Inside Factory & R&D
  evTier: 1 as 0 | 1 | 2, // 0 Budget, 1 Middle, 2 Premium
  factoryOutput: 110, // cars planned (40..140)
  qualityCheck: 2, // 0..5 %
  shelfSupply: 82, // remaining shelf batteries %
  batteryBuyPulse: 0, // triggers falling crate chute animation

  // Slide 05: 1,000 Dealers & CFO Waterfall
  priceDelta: 4, // -25% to +30% around usual price
  soldWhatIf: 104, // slider 40..130 cars sold for CFO waterfall
  activeLever: 0,
  leverValues: [74, 68, 82, 41, 63, 79],

  // Slide 06: Auction House & Q1-Q6 Shocks
  activeQuarter: 1, // Q1..Q6 index (0..5)
  gavelPending: false, // triggers physical gavel slam in useFrame
  highestBid: 42, // ₹ Lakh
  activeShock: 0,
  shockResponse: 0,

  // Slide 07: 12-Step Engine & Audit Gate
  engineRunPending: false, // triggers 12-step pulse wave in useFrame
  auditApproved: true,
};

export function triggerMarketShockWave(shockIdx?: number, responseIdx?: number) {
  if (typeof shockIdx === "number") sceneState.activeShock = shockIdx;
  if (typeof responseIdx === "number") sceneState.shockResponse = responseIdx;
}

export function triggerBatteryCrateDrop() {
  sceneState.batteryBuyPulse = 1;
  sceneState.shelfSupply = Math.max(12, sceneState.shelfSupply - 14);
}

/**
 * Attaches continuous scroll-progress variables (`--sp` 0..1, `--sc` -1..1)
 * to ONE section container element with ZERO React re-renders.
 */
export function useScrollScene(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--sp", "1");
      el.style.setProperty("--sc", "0");
      return;
    }

    let raf = 0;
    const measure = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const sp = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      const center = rect.top + rect.height * 0.5;
      const sc = Math.max(-1, Math.min(1, (center - vh * 0.5) / (vh * 0.85)));
      el.style.setProperty("--sp", sp.toFixed(4));
      el.style.setProperty("--sc", sc.toFixed(4));
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref]);
}
