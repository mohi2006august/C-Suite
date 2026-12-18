"use client";

import { useState } from "react";
import { MARKET_SHOCKS } from "@/lib/simulation-data";
import MarketArena3D from "@/components/MarketArena3D";

const LEADERSHIP_PILLARS = [
  ["Think Like Entrepreneurs", "Spot shifting market openings before competitors react."],
  ["Analyse Situations", "Read market signals, competitor pricing, and demand shifts."],
  ["Manage Resources", "Direct limited capital, capacity, and team bandwidth wisely."],
  ["Lead Under Pressure", "Lock decisive company moves when every round counts."],
];

const RIVAL_A = [24, 41, 51, 61, 74];
const RIVAL_B = [24, 33, 47, 54, 62];

export default function MarketRaceSection() {
  const [activeShock, setActiveShock] = useState(0);
  const [chosenResponses, setChosenResponses] = useState<number[]>([0, 0, 0]);
  const [shockKey, setShockKey] = useState(0);

  const shock = MARKET_SHOCKS[activeShock];
  const chosenIdx = chosenResponses[activeShock];
  const chosenOutcome = shock.responses[chosenIdx];

  return (
    <section
      id="market"
      className="relative overflow-hidden bg-gradient-to-b from-ink via-[#1b1617] to-ink py-24 text-white"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-16 h-96 w-96 rounded-full bg-red/20 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-6">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_1.15fr] lg:items-center">
          <div className="reveal-left">
            <p className="text-sm font-semibold uppercase tracking-widest text-red">
              04 / Market Dynamics &amp; Competition
            </p>
            <h2 className="mt-2 text-4xl font-bold tracking-tight text-white md:text-5xl">
              Every decision shifts your market position
            </h2>
            <p className="mt-5 text-base leading-relaxed text-white/75">
              As the simulation progresses, teams face changing market conditions, business
              challenges, and direct competition from other companies. Every decision influences
              your company&apos;s performance and overall standing.
            </p>

            <div className="mt-8 space-y-3">
              {MARKET_SHOCKS.map((item, i) => {
                const isActive = i === activeShock;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveShock(i);
                      setShockKey((k) => k + 1);
                    }}
                    className={`w-full rounded-2xl border p-4 text-left transition-all duration-300 ${
                      isActive
                        ? "liquid-glass-dark border-red/80"
                        : "border-white/15 bg-white/[0.03] hover:border-white/35 hover:bg-white/[0.06]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs uppercase tracking-widest text-red">
                        {item.round}
                      </span>
                      <span className="text-xs font-semibold text-white/70">
                        {isActive ? "Active Scenario" : "Inspect →"}
                      </span>
                    </div>
                    <p className="mt-1 text-lg font-bold text-white">{item.title}</p>
                    <p className="mt-1 text-sm text-white/70">{item.condition}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="reveal-right liquid-glass-dark rounded-3xl p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-red">
                  3D Market Arena · {shock.title}
                </p>
                <p className="mt-1 text-sm text-white/75">{shock.pressure}</p>
              </div>
              <span className="rounded-full bg-red px-3.5 py-1 font-mono text-xs font-bold text-white">
                +{chosenOutcome.deltaScore} Index Pts
              </span>
            </div>

            <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-black/35">
              <MarketArena3D
                yourCurve={chosenOutcome.curvePoints}
                rivalACurve={RIVAL_A}
                rivalBCurve={RIVAL_B}
                shockKey={shockKey}
              />
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-2.5 text-xs text-white/75">
                <div className="flex flex-wrap gap-4">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red" /> Your Team
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#e5e5e5]" /> Rival A
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#525252]" /> Rival B
                  </span>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-white/50">
                  Q1 → Final
                </span>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/70">
                Choose Your Company&apos;s Strategic Response:
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {shock.responses.map((resp, idx) => {
                  const selected = idx === chosenIdx;
                  return (
                    <button
                      key={resp.label}
                      type="button"
                      onClick={() => {
                        setChosenResponses((prev) =>
                          prev.map((val, sIdx) => (sIdx === activeShock ? idx : val)),
                        );
                        setShockKey((k) => k + 1);
                      }}
                      className={`rounded-2xl border p-4 text-left transition-all ${
                        selected
                          ? "border-red bg-red text-white shadow-md"
                          : "border-white/20 bg-white/[0.04] text-white/85 hover:border-white/45"
                      }`}
                    >
                      <p className="text-sm font-bold">{resp.label}</p>
                      <p
                        className={`mt-1.5 text-xs ${
                          selected ? "text-white/90" : "text-white/60"
                        }`}
                      >
                        {resp.outcome}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-5 border-t border-white/15 pt-12 sm:grid-cols-2 lg:grid-cols-4">
          {LEADERSHIP_PILLARS.map(([title, desc], i) => (
            <div
              key={title}
              className="reveal liquid-glass-dark rounded-2xl p-5"
              style={{ transitionDelay: `${i * 65}ms` }}
            >
              <div className="mb-3 h-0.5 w-10 rounded-full bg-red" />
              <h3 className="text-lg font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/70">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
