"use client";

import { useEffect, useRef, useState } from "react";
import { ScrollNumber, prefersReducedMotion } from "@/components/ScrollPrimitives";

const MANIFESTO_TOKENS = [
  { text: "The C-Suite is designed to", highlight: false },
  { text: "bring the experience of running a business", highlight: true },
  { text: "into a competitive environment,", highlight: false },
  { text: "where students don't just learn business concepts", highlight: false },
  { text: "but experience business decision-making", highlight: true },
  { text: "firsthand.", highlight: true },
];

const STATS = [
  { value: 2, pad: 2, suffix: "", label: "Days of Live Competition", sub: "Two-day inter-college format" },
  { value: 4, pad: 2, suffix: "", label: "Executives Per Company", sub: "Collaborative C-Suite team" },
  { value: 6, pad: 2, suffix: "", label: "Strategic Functions", sub: "Finance to Resource Mgmt" },
  { value: 100, pad: 1, suffix: "%", label: "Firsthand Decisions", sub: "Theory tested under pressure" },
];

export default function ManifestoSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setLit(true);
      return;
    }
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLit(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="manifesto"
      ref={sectionRef}
      className="relative overflow-hidden border-b border-line/70 bg-gradient-to-b from-paper via-[#f9f4f3] to-white py-20 dark:border-white/10 dark:from-[#0d0d11] dark:via-[#120e10] dark:to-[#09090b] md:py-28"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute right-10 top-8 h-72 w-72 rounded-full bg-red/10 blur-3xl dark:bg-red/20"
      />

      <div className="relative mx-auto max-w-6xl px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm font-semibold uppercase tracking-widest text-red">
            01 / The Concept
          </p>
          <span className="liquid-glass-subtle rounded-full px-3.5 py-1 font-mono text-xs uppercase tracking-widest text-muted dark:text-zinc-300">
            Executive Briefing
          </span>
        </div>

        <h2
          data-no-reveal=""
          className="mt-6 max-w-5xl text-3xl font-bold leading-[1.18] tracking-tight md:text-5xl lg:text-6xl"
        >
          {MANIFESTO_TOKENS.map((token, idx) => (
            <span
              key={token.text}
              style={{ transitionDelay: `${idx * 90}ms` }}
              className={`mr-[0.26em] inline-block transition-all duration-700 ${
                lit
                  ? token.highlight
                    ? "translate-y-0 text-red opacity-100"
                    : "translate-y-0 text-ink opacity-100 dark:text-white"
                  : "translate-y-2 text-ink/20 opacity-70 dark:text-white/20"
              }`}
            >
              {token.text}
            </span>
          ))}
        </h2>

        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              className="reveal liquid-glass rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1"
              style={{ transitionDelay: `${i * 65}ms` }}
            >
              <div className="text-4xl font-bold tracking-tight text-red md:text-5xl">
                <ScrollNumber value={stat.value} pad={stat.pad} suffix={stat.suffix} />
              </div>
              <p className="mt-2 font-semibold text-ink dark:text-white">{stat.label}</p>
              <p className="mt-1 text-xs text-muted dark:text-zinc-400">{stat.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
