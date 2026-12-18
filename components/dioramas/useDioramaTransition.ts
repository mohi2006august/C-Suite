"use client";

import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import { MathUtils, type Group } from "three";
import { sceneState } from "@/lib/scroll-driver";

/**
 * Computes normalized visibility weight [0..1] for a slide index against `sceneState.smoothSlide`
 * and smoothly animates scale, vertical elevator entrance/exit, and visibility culling.
 */
export function useDioramaTransition(
  groupRef: RefObject<Group | null>,
  slideIndex: number,
): () => number {
  useFrame((_, d) => {
    const g = groupRef.current;
    if (!g) return;

    const s = sceneState.smoothSlide;
    const dist = Math.abs(s - slideIndex);
    const rawW = MathUtils.clamp(1 - dist * 1.28, 0, 1);
    const weight = rawW * rawW * (3 - 2 * rawW); // smoothstep

    g.visible = weight > 0.008;
    if (!g.visible) return;

    const dir = s >= slideIndex ? 1 : -1;
    const targetScale = 0.28 + weight * 0.72;
    const targetY = (1 - weight) * dir * 1.35;
    const targetRotY = (s - slideIndex) * 0.35;

    g.scale.setScalar(MathUtils.damp(g.scale.x, targetScale, 8, d));
    g.position.y = MathUtils.damp(g.position.y, targetY, 7, d);
    g.rotation.y = MathUtils.damp(g.rotation.y, targetRotY, 7, d);
  });

  return () => {
    const dist = Math.abs(sceneState.smoothSlide - slideIndex);
    return MathUtils.clamp(1 - dist * 1.28, 0, 1);
  };
}
