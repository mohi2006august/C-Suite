"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Computes normalized progress [0..1] of an element passing through the viewport.
 * Safe to call inside Three.js useFrame without causing React re-renders.
 */
export function readViewportProgress(el: HTMLElement | null): number {
  if (!el || typeof window === "undefined") return 0.5;
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  const raw = (vh - rect.top) / (vh + rect.height);
  return Math.max(0, Math.min(1, raw));
}

/**
 * Lightweight CSS variable updater (--scene-p) with ZERO React re-renders.
 */
export function useSceneCssProgress(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      el.style.setProperty("--scene-p", "1");
      return;
    }

    let raf = 0;
    const measure = () => {
      raf = 0;
      const p = readViewportProgress(el);
      el.style.setProperty("--scene-p", p.toFixed(4));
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
  }, [containerRef]);
}

/**
 * Smoothly counts up to `value` once the element enters the viewport.
 */
export function ScrollNumber({
  value,
  pad = 2,
  suffix = "",
  className = "",
}: {
  value: number;
  pad?: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) {
      setDisplay(value);
      return;
    }

    let raf = 0;
    let started = false;

    const animate = () => {
      const start = performance.now();
      const duration = 750;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(Math.round(value * eased));
        if (t < 1) {
          raf = requestAnimationFrame(tick);
        }
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          animate();
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    io.observe(el);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [value]);

  const formatted = pad > 1 ? String(display).padStart(pad, "0") : String(display);
  return (
    <span ref={ref} className={className}>
      {formatted}
      {suffix}
    </span>
  );
}
