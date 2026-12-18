"use client";

import Skyline from "@/components/Skyline";
import WebGLViewport from "@/components/WebGLViewport";

const Fallback = () => (
  <div aria-hidden className="flex h-full items-center justify-center">
    <div className="h-56 w-56 rotate-45 rounded-full border-[48px] border-red border-r-transparent" />
  </div>
);

export default function Hero3D() {
  return (
    <WebGLViewport className="h-full" fallback={<Fallback />}>
      {(active) => <Skyline active={active} />}
    </WebGLViewport>
  );
}
