"use client";

import { useState } from "react";
import { INDUSTRY_SESSIONS } from "@/lib/simulation-data";

export default function IndustrySection() {
  const [selected, setSelected] = useState(0);

  return (
    <section
      id="dialogue"
      className="relative overflow-hidden border-b border-line/70 bg-gradient-to-b from-paper via-[#f8f3f2] to-white py-24 dark:border-white/10 dark:from-[#0d0d11] dark:via-[#120e10] dark:to-[#09090b]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/3 top-24 h-80 w-80 rounded-full bg-red/10 blur-3xl dark:bg-red/20"
      />

      <div
        aria-hidden
        className="border-y border-line/70 bg-white/75 py-3 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
      >
        <div className="scroll-marquee-fwd flex w-max gap-8 whitespace-nowrap font-mono text-xs font-semibold uppercase tracking-[0.26em] text-red">
          <span>Startup Founders</span>
          <span>·</span>
          <span>Industry Professionals</span>
          <span>·</span>
          <span>Guest Sessions</span>
          <span>·</span>
          <span>Q&amp;A Discussions</span>
          <span>·</span>
          <span>Panel Discussions</span>
          <span>·</span>
          <span>Real-World Exposure</span>
          <span>·</span>
          <span>Startup Founders</span>
          <span>·</span>
          <span>Industry Professionals</span>
          <span>·</span>
          <span>Guest Sessions</span>
        </div>
      </div>

      <div className="relative mx-auto max-w-6xl px-6 pt-16">
        <div className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-end">
          <div className="reveal">
            <p className="text-sm font-semibold uppercase tracking-widest text-red">
              05 / Real-World Exposure
            </p>
            <h2 className="mt-2 text-4xl font-bold tracking-tight dark:text-white md:text-5xl">
              Founders &amp; industry leaders in the room
            </h2>
          </div>
          <p className="reveal text-muted dark:text-zinc-400">
            Alongside the competition, participants interact directly with startup founders and
            industry professionals—bridging simulated boardroom strategy with real-world business
            experience.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {INDUSTRY_SESSIONS.map((session, i) => {
            const active = selected === i;
            return (
              <button
                key={session.title}
                type="button"
                onClick={() => setSelected(i)}
                style={{ transitionDelay: `${i * 75}ms` }}
                className={`reveal group flex flex-col justify-between rounded-3xl border p-7 text-left transition-all duration-300 hover:-translate-y-1.5 ${
                  active
                    ? "liquid-glass border-red/80 ring-2 ring-red/20"
                    : "liquid-glass-subtle hover:border-red/60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold uppercase tracking-widest text-red">
                      {session.tag}
                    </span>
                    <span
                      className={`h-2.5 w-2.5 rounded-full transition-colors ${
                        active ? "bg-red" : "bg-line group-hover:bg-red/50 dark:bg-white/25"
                      }`}
                    />
                  </div>
                  <h3 className="mt-4 text-2xl font-bold tracking-tight dark:text-white">
                    {session.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted dark:text-zinc-400">
                    {session.guests}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-muted dark:text-zinc-300">
                    {session.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-line/70 pt-4 dark:border-white/10">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink dark:text-zinc-200">
                    Key Exposure
                  </p>
                  <p className="mt-1 text-sm font-semibold text-red">{session.takeaway}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div
        aria-hidden
        className="mt-16 border-y border-line/70 bg-white/75 py-3 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
      >
        <div className="scroll-marquee-rev flex w-max gap-8 whitespace-nowrap font-mono text-xs font-semibold uppercase tracking-[0.26em] text-muted dark:text-zinc-400">
          <span>Founders Perspectives</span>
          <span>·</span>
          <span>Live Q&amp;A Exchange</span>
          <span>·</span>
          <span>Cross-Industry Panels</span>
          <span>·</span>
          <span>GWD | VJIT Business Simulation</span>
          <span>·</span>
          <span>Founders Perspectives</span>
          <span>·</span>
          <span>Live Q&amp;A Exchange</span>
          <span>·</span>
          <span>Cross-Industry Panels</span>
        </div>
      </div>
    </section>
  );
}
