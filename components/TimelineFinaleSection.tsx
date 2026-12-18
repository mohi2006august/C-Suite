"use client";

import { useRef } from "react";
import { COMPETITION_ARC } from "@/lib/simulation-data";
import { useSceneCssProgress } from "@/components/ScrollPrimitives";
import FinaleTrophy3D from "@/components/FinaleTrophy3D";

export default function TimelineFinaleSection() {
  const ref = useRef<HTMLElement>(null);
  useSceneCssProgress(ref);

  return (
    <section
      id="arc"
      ref={ref}
      style={{ ["--scene-p" as string]: 0.25 }}
      className="relative overflow-hidden bg-gradient-to-b from-white via-[#faf7f5] to-paper py-24 dark:from-[#09090b] dark:via-[#111115] dark:to-[#0d0d11]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 bottom-20 h-80 w-80 rounded-full bg-red/10 blur-3xl dark:bg-red/20"
      />

      <div className="relative mx-auto max-w-6xl px-6">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div className="reveal-left">
            <p className="text-sm font-semibold uppercase tracking-widest text-red">
              06 / Two-Day Arc &amp; Finale
            </p>
            <h2 className="mt-2 text-4xl font-bold tracking-tight dark:text-white md:text-5xl">
              From opening bell to prize distribution
            </h2>
            <p className="mt-4 max-w-xl text-muted dark:text-zinc-400">
              Follow the two-day simulation arc—culminating in rigorous company performance
              evaluation, winner announcements, and prize distribution.
            </p>
          </div>

          <div className="reveal-right liquid-glass overflow-hidden rounded-3xl">
            <div className="flex items-center justify-between border-b border-line/60 px-5 py-3 font-mono text-[11px] uppercase tracking-widest text-muted dark:border-white/10 dark:text-zinc-400">
              <span>3D Finale Monument · Three.js</span>
              <span className="rounded-full bg-red/10 px-2.5 py-0.5 font-semibold text-red">
                Winners &amp; Prizes
              </span>
            </div>
            <FinaleTrophy3D />
          </div>
        </div>

        <div className="relative mt-14 pl-8 md:pl-14">
          <div
            aria-hidden
            className="absolute bottom-0 left-3 top-0 w-0.5 rounded-full bg-line dark:bg-white/15 md:left-5"
          />
          <div
            aria-hidden
            className="absolute bottom-0 left-3 top-0 w-0.5 origin-top rounded-full bg-red md:left-5"
            style={{
              transform: "scaleY(clamp(0.12, calc(var(--scene-p, 0.25) * 1.45), 1))",
            }}
          />

          <div className="space-y-8">
            {COMPETITION_ARC.map((item, idx) => (
              <article
                key={item.day}
                className="reveal liquid-glass relative rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1 md:p-8"
                style={{ transitionDelay: `${idx * 80}ms` }}
              >
                <span
                  aria-hidden
                  className="absolute -left-[2.15rem] top-8 flex h-6 w-6 items-center justify-center rounded-full border-2 border-red bg-red text-[10px] font-bold text-white shadow-sm md:-left-[3.05rem]"
                >
                  {idx + 1}
                </span>

                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 pb-4 dark:border-white/10">
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-red px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-widest text-white">
                      {item.day}
                    </span>
                    <span className="font-mono text-xs font-semibold uppercase tracking-widest text-muted dark:text-zinc-400">
                      {item.phase}
                    </span>
                  </div>
                  {idx === 2 && (
                    <span className="rounded-full border border-red/40 bg-red/10 px-3 py-0.5 text-xs font-semibold text-red">
                      Evaluation · Winners · Prizes
                    </span>
                  )}
                </div>

                <div className="mt-5 grid gap-6 md:grid-cols-[1.2fr_1fr]">
                  <div>
                    <h3 className="text-2xl font-bold tracking-tight dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 leading-relaxed text-muted dark:text-zinc-300">
                      {item.summary}
                    </p>
                  </div>
                  <ul className="space-y-2.5 border-t border-line/70 pt-4 dark:border-white/10 md:border-l md:border-t-0 md:pl-6 md:pt-0">
                    {item.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-start gap-2.5 text-sm text-ink dark:text-zinc-200"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red"
                          aria-hidden
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
