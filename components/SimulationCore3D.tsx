"use client";

import SimulationCoreCanvas from "@/components/SimulationCoreCanvas";
import WebGLViewport from "@/components/WebGLViewport";

const Fallback = () => (
  <div
    aria-hidden
    className="flex h-full items-center justify-center bg-white/50"
  >
    <div className="h-24 w-24 rotate-45 rounded-2xl border-4 border-red" />
  </div>
);

export default function SimulationCore3D({
  activeIndex,
  allocations,
}: {
  activeIndex: number;
  allocations: number[];
}) {
  return (
    <WebGLViewport className="h-56 w-full sm:h-64" fallback={<Fallback />}>
      {(active, containerRef) => (
        <SimulationCoreCanvas
          active={active}
          activeIndex={activeIndex}
          allocations={allocations}
          containerRef={containerRef}
        />
      )}
    </WebGLViewport>
  );
}
