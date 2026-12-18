import constants from "next/constants.js";

const { PHASE_DEVELOPMENT_SERVER } = constants;

/** @type {(phase: string) => import('next').NextConfig} */
export default function nextConfig(phase) {
  return {
    // Isolate dev bundler artifacts from production builds to prevent mixed-chunk errors.
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    transpilePackages: ["three", "@react-three/fiber", "@react-three/drei"],
  };
}
