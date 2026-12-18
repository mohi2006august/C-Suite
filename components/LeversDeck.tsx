"use client";

import { useMemo, useState } from "react";
import { STRATEGIC_LEVERS } from "@/lib/simulation-data";
import SimulationCore3D from "@/components/SimulationCore3D";

export default function LeversDeck() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [allocations, setAllocations] = useState<number[]>(() =>
    STRATEGIC_LEVERS.map((l) => l.baseValue),
  );

  const activeLever = STRATEGIC_LEVERS[activeIndex];
  const activeValue = allocations[activeIndex];

  const telemetry = useMemo(() => {
    let cashFlow = 62;
    let marketShare = 48;
    let margin = 52;
    let efficiency = 60;

    STRATEGIC_LEVERS.forEach((lever, i) => {
      const delta = (allocations[i] - lever.baseValue) / 25;
      cashFlow += delta * lever.impacts.cashFlow;
      marketShare += delta * lever.impacts.marketShare;
      margin += delta * lever.impacts.margin;
      efficiency += delta * lever.impacts.efficiency;
    });

    const clampMetric = (n: number) => Math.max(18, Math.min(98, Math.round(n)));
    return [
      { label: "Cash Flow Health", value: clampMetric(cashFlow) },
      { label: "Market Share Pull", value: clampMetric(marketShare) },
      { label: "Operating Margin", value: clampMetric(margin) },
      { label: "Resource Efficiency", value: clampMetric(efficiency) },
    ];
  }, [allocations]);

  const updateAllocation = (value: number) => {
    setAllocations((prev) => prev.map((v, i) => (i === activeIndex ? value : v)));
  };

  return (
    <section
      id="levers"
      className="relative overflow-hidden border-y border-line/70 bg-gradient-to-br from-white via-[#faf7f5] to-[#f4ecea] py-20 dark:border-white/10 dark:from-[#09090b] dark:via-[#111115] dark:to-[#1a0d10] md:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 bottom-10 h-80 w-80 rounded-full bg-red/10 blur-3xl dark:bg-red/20"
      />

      <div className="relative mx-auto max-w-6xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="reveal">
            <p className="text-sm font-semibold uppercase tracking-widest text-red">
              03 / Strategic Decision Console
            </p>
            <h2 className="mt-2 text-4xl font-bold tracking-tight dark:text-white md:text-5xl">
              Six levers that run the company
            </h2>
          </div>
          <p className="max-w-md text-sm text-muted dark:text-zinc-400">
            Select any executive function and drag its slider to watch the 3D gyroscope core and
            live company telemetry react smoothly in real time.
          </p>
        </div>

        <div className="mt-8 grid gap-7 lg:grid-cols-[1fr_1.15fr]">
          <div className="reveal-left flex flex-col gap-4">
            <div className="liquid-glass overflow-hidden rounded-3xl">
              <div className="flex items-center justify-between border-b border-line/60 px-5 py-3 text-[11px] font-mono uppercase tracking-widest text-muted dark:border-white/10 dark:text-zinc-400">
                <span>3D Executive Core · Three.js</span>
                <span className="rounded-full bg-red/10 px-2.5 py-0.5 font-semibold text-red">
                  {activeLever.name}
                </span>
              </div>
              <SimulationCore3D activeIndex={activeIndex} allocations={allocations} />
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {STRATEGIC_LEVERS.map((lever, i) => {
                const active = i === activeIndex;
                return (
                  <button
                    key={lever.id}
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all duration-300 ${
                      active
                        ? "border-red bg-red text-white shadow-md"
                        : "liquid-glass-subtle text-ink hover:-translate-y-0.5 hover:border-red dark:text-zinc-100"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono text-xs font-bold ${
                          active ? "text-white/80" : "text-red"
                        }`}
                      >
                        {lever.code}
                      </span>
                      <div>
                        <p className="text-sm font-bold">{lever.name}</p>
                        <p
                          className={`text-[11px] ${
                            active ? "text-white/85" : "text-muted dark:text-zinc-400"
                          }`}
                        >
                          {lever.roleTitle}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-mono text-xs font-bold ${
                        active ? "text-white" : "text-ink dark:text-zinc-200"
                      }`}
                    >
                      {allocations[i]}
                      {lever.unit}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="reveal-right liquid-glass flex flex-col justify-between rounded-3xl p-6 md:p-8">
            <div>
              <div className="flex items-center justify-between border-b border-line/70 pb-4 dark:border-white/10">
                <span className="text-xs font-semibold uppercase tracking-widest text-red">
                  Active Function · {activeLever.code} / 06
                </span>
                <span className="rounded-full bg-ink px-3 py-1 font-mono text-xs font-semibold text-white dark:bg-white dark:text-ink">
                  {activeLever.kpiLabel}: {activeValue}
                  {activeLever.unit}
                </span>
              </div>

              <h3 className="mt-5 text-3xl font-bold tracking-tight dark:text-white">
                {activeLever.name}
              </h3>
              <p className="mt-2 text-base leading-relaxed text-ink dark:text-zinc-300">
                {activeLever.summary}
              </p>

              <div className="mt-5 rounded-2xl border-l-4 border-red bg-white/75 p-4 shadow-sm dark:bg-white/5">
                <p className="text-xs font-semibold uppercase tracking-widest text-red">
                  Executive Decision
                </p>
                <p className="mt-1 text-sm font-semibold text-ink dark:text-white">
                  {activeLever.decisionPrompt}
                </p>
                <p className="mt-1.5 text-xs text-muted dark:text-zinc-400">
                  {activeLever.tradeoff}
                </p>
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
                  <label htmlFor="lever-slider" className="text-ink dark:text-zinc-200">
                    Test {activeLever.name} Intensity
                  </label>
                  <span className="font-mono text-red">
                    {activeValue}
                    {activeLever.unit}
                  </span>
                </div>
                <input
                  id="lever-slider"
                  type="range"
                  min={20}
                  max={100}
                  value={activeValue}
                  onChange={(e) => updateAllocation(Number(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer accent-[#D71920]"
                />
                <div className="mt-1 flex justify-between text-[11px] text-muted dark:text-zinc-400">
                  <span>Conservative</span>
                  <span>Balanced</span>
                  <span>Aggressive</span>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-line/70 pt-5 dark:border-white/10">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-widest text-ink dark:text-zinc-200">
                  Live Simulated Company Telemetry
                </p>
                <button
                  type="button"
                  onClick={() => setAllocations(STRATEGIC_LEVERS.map((l) => l.baseValue))}
                  className="rounded-full px-2.5 py-1 text-xs font-semibold text-red hover:bg-red/10"
                >
                  Reset Baseline
                </button>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {telemetry.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl bg-white/75 p-3.5 shadow-sm dark:bg-white/5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-ink dark:text-zinc-200">
                        {metric.label}
                      </span>
                      <span className="font-mono font-bold text-red">{metric.value}%</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-paper dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-red transition-all duration-300"
                        style={{ width: `${metric.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
