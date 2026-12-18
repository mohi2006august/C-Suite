"use client";

import MarketArenaCanvas from "@/components/MarketArenaCanvas";
import WebGLViewport from "@/components/WebGLViewport";

const Fallback = () => (
  <div
    aria-hidden
    className="flex h-full items-center justify-center bg-black/40 text-xs uppercase tracking-widest text-white/50"
  >
    3D Market Trajectory
  </div>
);

export default function MarketArena3D({
  yourCurve,
  rivalACurve,
  rivalBCurve,
  shockKey,
}: {
  yourCurve: number[];
  rivalACurve: number[];
  rivalBCurve: number[];
  shockKey: number;
}) {
  return (
    <WebGLViewport className="h-56 w-full sm:h-64" fallback={<Fallback />}>
      {(active, containerRef) => (
        <MarketArenaCanvas
          active={active}
          yourCurve={yourCurve}
          rivalACurve={rivalACurve}
          rivalBCurve={rivalBCurve}
          shockKey={shockKey}
          containerRef={containerRef}
        />
      )}
    </WebGLViewport>
  );
}
