import Link from "next/link";
import Hero3D from "@/components/Hero3D";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-line/70 bg-gradient-to-br from-white via-paper to-[#f3eceb] dark:border-white/10 dark:from-[#09090b] dark:via-[#0f0f13] dark:to-[#1a0d10]">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-red/10 blur-3xl dark:bg-red/20"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-red/5 blur-3xl dark:bg-red/15"
      />

      <div className="relative mx-auto grid max-w-7xl items-center md:min-h-[82vh] md:grid-cols-2">
        <div className="px-6 py-10 md:py-16">
          <div className="liquid-glass-subtle inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-red">
            <span className="h-2 w-2 rounded-full bg-red" aria-hidden />
            Organised by GWD | VJIT
          </div>

          <h1 className="mt-5 text-6xl font-bold leading-[0.95] tracking-tighter dark:text-white lg:text-8xl">
            <span className="block">THE</span>
            <span className="block text-red">C-SUITE</span>
          </h1>

          <p className="mt-4 text-xl font-semibold tracking-tight dark:text-zinc-100 md:text-2xl">
            Inter-College Business Simulation Event
          </p>

          <p className="my-5 max-w-lg text-base leading-relaxed text-muted dark:text-zinc-400">
            A two-day inter-college business simulation competition where students step into the
            role of business executives and experience what it takes to run a company.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link href="/register" className="btn btn-solid">
              Register Now
            </Link>
            <a href="#manifesto" className="btn liquid-glass-subtle dark:text-white">
              Explore Simulation ↓
            </a>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3 text-xs font-medium text-muted dark:text-zinc-300 sm:text-sm">
            <span className="liquid-glass-subtle rounded-full px-3.5 py-1.5">
              2-Day Simulation · 6–7 Jan 2027 (Proposed)
            </span>
            <span className="liquid-glass-subtle rounded-full px-3.5 py-1.5">
              Teams of 4 Executives
            </span>
          </div>
        </div>

        <div className="relative h-[22rem] md:h-[34rem]">
          <Hero3D />
        </div>
      </div>
    </section>
  );
}
