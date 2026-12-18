"use client";

import FinaleTrophyCanvas from "@/components/FinaleTrophyCanvas";
import WebGLViewport from "@/components/WebGLViewport";

const Fallback = () => (
  <div
    aria-hidden
    className="flex h-full items-center justify-center bg-paper/60"
  >
    <div className="h-20 w-20 rotate-45 rounded-2xl border-4 border-red" />
  </div>
);

export default function FinaleTrophy3D() {
  return (
    <WebGLViewport className="h-60 w-full sm:h-64" fallback={<Fallback />}>
      {(active, containerRef) => (
        <FinaleTrophyCanvas active={active} containerRef={containerRef} />
      )}
    </WebGLViewport>
  );
}
