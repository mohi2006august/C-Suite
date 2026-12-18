"use client";

import { LayoutGroup, motion } from "framer-motion";
import StoryStageCanvas, { type FinanceTelemetry } from "@/components/StoryStageCanvas";
import WebGLViewport from "@/components/WebGLViewport";
import { ARCHITECTURE_SLIDES } from "@/lib/simulation-data";

const LEDGER_LABELS: Record<string, string> = {
  hero: "EV",
  architecture: "ENGINE",
  teams: "ROLES",
  company: "FACTORY",
  decisions: "FINANCE",
  auction: "AUCTION",
  score: "CUP",
};

export default function StoryStage3D({
  activeSlide,
  onSlideChange,
  onJumpSlide,
  financeTelemetry,
}: {
  activeSlide: number;
  onSlideChange: (idx: number) => void;
  onJumpSlide: (id: string) => void;
  financeTelemetry: FinanceTelemetry;
}) {
  const meta = ARCHITECTURE_SLIDES[activeSlide] ?? ARCHITECTURE_SLIDES[0];

  return (
    <div className="relative flex h-[34vh] min-h-[220px] max-h-[300px] w-full flex-col overflow-hidden border-b border-[rgba(17,17,17,0.14)] bg-paper dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon sm:h-[36vh] sm:max-h-[330px] lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:max-h-none lg:border-b-0">
      {/* Top Technical Spec Bar — safe inset padding, compact on mobile */}
      <div className="relative z-20 flex h-8 shrink-0 items-center justify-between gap-3 border-b border-[rgba(17,17,17,0.14)] bg-paper/95 px-4 font-mono text-[9px] uppercase tracking-[0.12em] text-ink dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon/95 dark:text-bone sm:h-10 sm:px-8 sm:text-[10px] sm:tracking-[0.14em]">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 font-semibold text-red">{meta.code}</span>
          <span className="shrink-0 text-muted dark:text-[#9E9B93]">//</span>
          <span className="truncate font-medium">{meta.shortTitle}</span>
        </div>
        <span className="hidden max-w-[48%] shrink-0 truncate text-muted dark:text-[#9E9B93] sm:inline">
          {meta.telemetryTag}
        </span>
      </div>

      {/* Full-Bleed Center CAD 3D Canvas Viewport */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <span
          aria-hidden
          className="pointer-events-none absolute right-4 top-2.5 z-10 font-mono text-[10px] text-muted/55 dark:text-[#9E9B93]/45 sm:right-6 sm:top-4 sm:text-xs"
        >
          +
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-2.5 right-4 z-10 font-mono text-[10px] text-muted/55 dark:text-[#9E9B93]/45 sm:bottom-4 sm:right-6 sm:text-xs"
        >
          +
        </span>

        <WebGLViewport
          className="absolute inset-0 h-full w-full"
          fallback={<div aria-hidden className="h-full w-full" />}
        >
          {(active) => (
            <StoryStageCanvas
              active={active}
              activeSlide={activeSlide}
              onSlideChange={onSlideChange}
              financeTelemetry={financeTelemetry}
            />
          )}
        </WebGLViewport>
      </div>

      {/* Crisp Full-Width Bottom Ledger Strip */}
      <LayoutGroup id="stage-ledger">
        <div className="relative z-20 grid shrink-0 grid-cols-7 divide-x divide-[rgba(17,17,17,0.14)] border-t border-[rgba(17,17,17,0.14)] bg-paper dark:divide-[rgba(237,235,230,0.14)] dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon">
          {ARCHITECTURE_SLIDES.map((s) => {
            const current = s.index === activeSlide;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onJumpSlide(s.id)}
                className={`relative flex flex-col items-center justify-center py-2 font-mono text-[9px] uppercase tracking-wider transition-colors duration-150 sm:flex-row sm:gap-1.5 sm:py-2.5 sm:text-[11px] ${
                  current
                    ? "bg-mist font-semibold text-ink dark:bg-[#181816] dark:text-bone"
                    : "text-muted hover:bg-mist/60 hover:text-ink dark:text-[#9E9B93] dark:hover:bg-[#181816]/60 dark:hover:text-bone"
                }`}
              >
                {current && (
                  <motion.div
                    layoutId="ledger-active-rule"
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-0 top-0 h-[2px] bg-red"
                  />
                )}
                <span className={current ? "text-red" : ""}>0{s.index + 1}</span>
                <span className="hidden md:inline">{LEDGER_LABELS[s.id]}</span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
  );
}
