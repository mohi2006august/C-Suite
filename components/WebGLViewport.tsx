"use client";

import { Component, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

class CanvasErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function WebGLViewport({
  className = "",
  fallback,
  children,
}: {
  className?: string;
  fallback: ReactNode;
  children: (active: boolean, containerRef: RefObject<HTMLDivElement | null>) => ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [supported, setSupported] = useState(false);
  const [active, setActive] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const canvas = document.createElement("canvas");
    const hasWebGL = Boolean(
      canvas.getContext("webgl2") || canvas.getContext("webgl"),
    );
    if (!hasWebGL) return;

    setSupported(true);

    const el = containerRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setActive(entry.isIntersecting);
        if (entry.isIntersecting) {
          setMounted(true);
        }
      },
      { rootMargin: "40px 0px", threshold: 0.01 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={className}>
      {supported && mounted ? (
        <CanvasErrorBoundary fallback={fallback}>
          {children(active, containerRef)}
        </CanvasErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}
