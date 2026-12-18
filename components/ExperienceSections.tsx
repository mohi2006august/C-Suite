"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  COMPETITION_ARC,
  ENGINE_12_STEPS,
  EV_MODELS,
  EXECUTIVE_SEATS,
  INDUSTRY_SESSIONS,
  SCORE_WEIGHTS,
  SIX_QUARTERS,
} from "@/lib/simulation-data";
import { ScrollNumber } from "@/components/ScrollPrimitives";
import {
  sceneState,
  triggerBatteryCrateDrop,
  useScrollScene,
} from "@/lib/scroll-driver";
import StoryStage3D from "@/components/StoryStage3D";

const MECHANICAL_EASE = [0.22, 1, 0.36, 1] as const;

const FAQ_ITEMS = [
  [
    "How do teams play The C-Suite simulation?",
    "Teams of four represent rival electric car companies (60–100 teams, built for 400+ students). Each teammate logs in on their laptop with a private 4-digit PIN as CEO (Market), CFO (Finance), CTO (R&D Lab), or COO (Factory).",
  ],
  [
    "Is registration individual or team-based?",
    "Every student registers individually for ₹299 and creates or joins a four-person team, then submits their UTR & payment proof on /payment for manual verification by GWD | VJIT.",
  ],
  [
    "Do we need a commerce background?",
    "No—the simulation is built for engineering and cross-disciplinary students alike. Every decision shows instant live effects (parts shortages, cash lowest point, demand curve) in plain words before you lock your quarter.",
  ],
  [
    "Will there be interactions with founders & industry leaders?",
    "Yes. Alongside the six simulated business quarters across Day 1 and Day 2, the event hosts startup founder guest sessions, Q&A discussions, and industry panels.",
  ],
  [
    "How are winners decided?",
    "After Quarter 6 passes the Control Room Audit Gate, companies are ranked on a deterministic 100-point rubric: Share Price (35), Total Profit (25), Total Sales (15), Reputation (15), and Financial Health (10).",
  ],
];

/**
 * Full-Bleed Sticky 3D Canvas Stage + Freeform Architectural Left Editorial Overlay:
 * Eliminates the rigid 50/50 vertical dividing wall across Slides 01–07.
 */
export function SplitStoryShowcase() {
  const splitRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [activeSlide, setActiveSlide] = useState(0);
  const [heroExploded, setHeroExploded] = useState(false);
  const [serverMode, setServerMode] = useState<0 | 1 | 2>(0);
  const [activeRole, setActiveRole] = useState(0);
  const [evTier, setEvTier] = useState<0 | 1 | 2>(1);
  const [factoryOutput, setFactoryOutput] = useState(110);
  const [qualityCheck, setQualityCheck] = useState(2);
  const [shelfPct, setShelfPct] = useState(82);
  const [priceDelta, setPriceDelta] = useState(4);
  const [soldWhatIf, setSoldWhatIf] = useState(104);
  const [activeQuarter, setActiveQuarter] = useState(1);
  const [highestBid, setHighestBid] = useState(42);
  const [auditApproved, setAuditApproved] = useState(true);

  const registerSlide = (idx: number) => (el: HTMLDivElement | null) => {
    slideRefs.current[idx] = el;
  };

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const nodes = slideRefs.current.filter(Boolean) as HTMLDivElement[];
      if (nodes.length < 2) return;

      const vh = window.innerHeight || 1;
      const isMobile = window.innerWidth < 1024;
      const midY = isMobile ? vh * 0.66 : vh * 0.5;
      const centers = nodes.map((n) => {
        const r = n.getBoundingClientRect();
        return r.top + r.height * 0.5;
      });

      let computed = 0;
      if (midY <= centers[0]) {
        computed = 0;
      } else if (midY >= centers[centers.length - 1]) {
        computed = centers.length - 1;
      } else {
        for (let i = 0; i < centers.length - 1; i++) {
          if (midY >= centers[i] && midY <= centers[i + 1]) {
            const span = Math.max(1, centers[i + 1] - centers[i]);
            computed = i + (midY - centers[i]) / span;
            break;
          }
        }
      }

      sceneState.slideFloat = computed;
      const splitEl = splitRef.current;
      if (splitEl) {
        const rect = splitEl.getBoundingClientRect();
        const travel = Math.max(1, rect.height - window.innerHeight);
        sceneState.stageProgress = Math.max(0, Math.min(1, -rect.top / travel));
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const handleJumpSlide = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (window.innerWidth < 1024) {
      const r = el.getBoundingClientRect();
      const targetTop =
        window.scrollY + r.top + r.height * 0.5 - window.innerHeight * 0.66;
      window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
    } else {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  const model = EV_MODELS[evTier];
  const quarter = SIX_QUARTERS[activeQuarter];

  const expectedOrders = useMemo(() => {
    const base = evTier === 0 ? 310 : evTier === 1 ? 112 : 34;
    const factor =
      priceDelta <= 10 ? 1 - priceDelta * 0.011 : 0.89 - (priceDelta - 10) * 0.032;
    return Math.max(12, Math.round(base * factor));
  }, [evTier, priceDelta]);

  const cfoCashEnd = useMemo(() => {
    const fixedOut = 3.99;
    const salesCr = (soldWhatIf * 5.2) / 100;
    return Number((11.0 - fixedOut + salesCr - 0.55).toFixed(2));
  }, [soldWhatIf]);

  const isOverdraftRisk = soldWhatIf < 62;
  const faultRate = Math.max(2, 10 - qualityCheck * 1.6).toFixed(1);

  return (
    <section
      ref={splitRef}
      className="relative mx-auto max-w-[1440px] border-x border-[rgba(17,17,17,0.14)] pt-14 dark:border-[rgba(237,235,230,0.14)]"
    >
      {/* STICKY 3D STAGE (Pinned below header on BOTH mobile and desktop so Slides 01–07 all animate!) */}
      <div className="sticky top-14 z-20 w-full lg:sticky lg:top-14 lg:z-0 lg:h-[calc(100vh-3.5rem)]">
        <StoryStage3D
          activeSlide={activeSlide}
          onSlideChange={setActiveSlide}
          onJumpSlide={handleJumpSlide}
          financeTelemetry={{ priceDelta, expectedOrders, cfoCashEnd, isOverdraftRisk }}
        />
      </div>

      {/* FOREGROUND SCROLL OVERLAY — native touch on mobile, transparent passthrough on desktop */}
      <div className="pointer-events-auto relative z-10 bg-paper dark:bg-carbon lg:pointer-events-none lg:-mt-[calc(100vh-3.5rem)] lg:bg-transparent dark:lg:bg-transparent">
        {/* SLIDE 01: HERO EV PROTOTYPE */}
        <div
          id="hero"
          ref={registerSlide(0)}
          className="flex flex-col justify-between px-5 pb-10 pt-6 sm:px-10 sm:pt-8 lg:min-h-[calc(100vh-3.5rem)] lg:pb-16 lg:pt-14"
        >
          {/* Quiet Left Hero Typography */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: MECHANICAL_EASE }}
            className="pointer-events-auto max-w-[440px] pt-2 xl:max-w-[500px]"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted dark:text-[#9E9B93]">
              INTER-COLLEGE BUSINESS SIMULATION EVENT — GWD | VJIT
            </p>

            <h1 className="mt-4 font-display text-5xl font-bold leading-[0.94] tracking-[-0.04em] text-ink dark:text-bone sm:text-6xl xl:text-[4.75rem]">
              The C-Suite
            </h1>

            <p className="mt-4 font-display text-xl font-semibold leading-snug tracking-tight text-ink dark:text-bone">
              Step into executive shoes. Experience what it takes to run a company firsthand.
            </p>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted dark:text-[#9E9B93]">
              A two-day inter-college business simulation competition by <b>GWD | VJIT</b> where
              teams of four run rival electric vehicle companies—making real calls across{" "}
              <b>Finance, Marketing, Production, Pricing, Sales &amp; Resource Management</b>{" "}
              alongside startup founder sessions, panels, and prizes.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <motion.div whileTap={{ scale: 0.985 }} transition={{ ease: MECHANICAL_EASE }}>
                <Link
                  href="/register"
                  className="inline-flex h-10 items-center border border-red bg-red px-5 font-mono text-xs font-medium uppercase tracking-[0.12em] text-bone transition-colors duration-150 hover:border-ink hover:bg-ink hover:text-paper dark:hover:border-bone dark:hover:bg-bone dark:hover:text-carbon"
                >
                  REGISTER NOW →
                </Link>
              </motion.div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.985 }}
                transition={{ ease: MECHANICAL_EASE }}
                onClick={() => {
                  const next = !heroExploded;
                  setHeroExploded(next);
                  sceneState.heroExplode = next ? 1 : 0;
                }}
                className={`inline-flex h-10 items-center border px-4 font-mono text-xs uppercase tracking-[0.1em] transition-colors duration-150 ${
                  heroExploded
                    ? "border-ink bg-ink text-paper dark:border-bone dark:bg-bone dark:text-carbon"
                    : "border-[rgba(17,17,17,0.28)] bg-paper/90 text-ink hover:border-ink dark:border-[rgba(237,235,230,0.28)] dark:bg-carbon/90 dark:text-bone dark:hover:border-bone"
                }`}
              >
                {heroExploded ? "[ - ] COLLAPSE ASSEMBLY" : "[ + ] EXPLODE ASSEMBLY"}
              </motion.button>
            </div>
          </motion.div>

          {/* Bottom-Aligned 1-Line Specification KPI Strip sitting cleanly above 01–07 ledger tabs */}
          <dl className="pointer-events-auto mt-10 grid max-w-[560px] grid-cols-2 divide-x divide-y divide-[rgba(17,17,17,0.14)] border-y border-[rgba(17,17,17,0.14)] bg-paper/95 dark:divide-[rgba(237,235,230,0.14)] dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon/95 sm:grid-cols-4 sm:divide-y-0 lg:mb-2">
            {[
              ["60+", "TEAMS OF 4"],
              ["₹10 CR", "1 CR SHARES"],
              ["2 DAYS", "6 QUARTERS"],
              ["₹299", "PER HEAD"],
            ].map(([val, label]) => (
              <div key={label} className="px-4 py-3">
                <dd className="whitespace-nowrap font-mono text-base font-semibold tracking-tight text-ink dark:text-bone">
                  {val}
                </dd>
                <dt className="mt-0.5 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.12em] text-muted dark:text-[#9E9B93]">
                  {label}
                </dt>
              </div>
            ))}
          </dl>
        </div>

        {/* SLIDE 02: HOW THE COMPETITION WORKS */}
        <div
          id="architecture"
          ref={registerSlide(1)}
          className="flex items-center border-t border-[rgba(17,17,17,0.1)] px-5 py-12 sm:px-10 lg:min-h-[82vh] lg:border-t-0 lg:py-16 dark:border-[rgba(237,235,230,0.1)]"
        >
          <motion.div
            initial={{ opacity: 0.72, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.36, ease: MECHANICAL_EASE }}
            className="pointer-events-auto w-full max-w-[430px] bg-paper/95 py-2 dark:bg-carbon/95 lg:bg-transparent dark:lg:bg-transparent xl:max-w-[470px]"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-red">
              02 / HOW THE COMPETITION WORKS
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-ink dark:text-bone sm:text-4xl">
              Two days. Six quarters. Six core decisions.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted dark:text-[#9E9B93]">
              Forget passive textbook cases. Every team runs a simulated EV business on a shared
              live market—making real moves whose financial consequences clash head-to-head with
              rival college teams every round.
            </p>

            <div className="mt-6 grid grid-cols-3 divide-x divide-[rgba(17,17,17,0.14)] border border-[rgba(17,17,17,0.14)] bg-paper dark:divide-[rgba(237,235,230,0.14)] dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon">
              {[
                { label: "LIVE MOVES", sub: "IN-ROUND ACTIONS" },
                { label: "QUARTER CLASH", sub: "RIVAL MARKET SOLVE" },
                { label: "FAIR AUDIT", sub: "JUDGED & BACKED UP" },
              ].map((m, idx) => (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => {
                    const mIdx = idx as 0 | 1 | 2;
                    setServerMode(mIdx);
                    sceneState.serverMode = mIdx;
                  }}
                  className={`p-2 sm:p-3 text-left transition-colors duration-150 ${
                    serverMode === idx
                      ? "bg-ink text-paper dark:bg-bone dark:text-carbon"
                      : "bg-transparent text-ink hover:bg-mist dark:text-bone dark:hover:bg-[#181816]"
                  }`}
                >
                  <p className="font-mono text-[11px] font-semibold tracking-wider">{m.label}</p>
                  <p
                    className={`mt-1 font-mono text-[10px] ${
                      serverMode === idx ? "opacity-80" : "text-muted dark:text-[#9E9B93]"
                    }`}
                  >
                    {m.sub}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-4 divide-y divide-[rgba(17,17,17,0.14)] border border-[rgba(17,17,17,0.14)] bg-paper dark:divide-[rgba(237,235,230,0.14)] dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon">
              {[
                ["SIX STRATEGIC CALLS", "Finance · Marketing · Production · Pricing · Sales · Resource Management."],
                ["COMPETITIVE PRESSURE", "Supplier costs, customer demand & rival prices respond to every company's decisions."],
                ["FOUNDERS & PRIZES", "Includes startup founder guest sessions, Q&A, panels, evaluation & awards."],
              ].map(([t, d]) => (
                <div key={t} className="p-3.5">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-red">
                    {t}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted dark:text-[#9E9B93]">{d}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* SLIDE 03: CEO · CFO · CTO · COO TEAM COCKPIT */}
        <div
          id="teams"
          ref={registerSlide(2)}
          className="flex items-center border-t border-[rgba(17,17,17,0.1)] px-5 py-12 sm:px-10 lg:min-h-[82vh] lg:border-t-0 lg:py-16 dark:border-[rgba(237,235,230,0.1)]"
        >
          <motion.div
            initial={{ opacity: 0.72, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.36, ease: MECHANICAL_EASE }}
            className="pointer-events-auto w-full max-w-[430px] xl:max-w-[470px]"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-red">
              03 / TEAMS OF FOUR · EXECUTIVE ROLES
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-ink dark:text-bone sm:text-4xl">
              Step into an executive seat.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted dark:text-[#9E9B93]">
              Every team of four represents a single company. Assign one teammate to each seat—CEO
              (Market), CFO (Finance), CTO (R&amp;D), and COO (Factory)—and coordinate decisions
              live around one table.
            </p>

            <div className="mt-6 grid grid-cols-2 divide-x divide-y divide-[rgba(17,17,17,0.14)] border border-[rgba(17,17,17,0.14)] bg-paper dark:divide-[rgba(237,235,230,0.14)] dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon">
              {EXECUTIVE_SEATS.map((item, i) => {
                const selected = activeRole === i;
                return (
                  <button
                    key={item.seat}
                    type="button"
                    onClick={() => {
                      setActiveRole(i);
                      sceneState.activeRole = i;
                      sceneState.activeChair = i;
                    }}
                    onMouseEnter={() => {
                      setActiveRole(i);
                      sceneState.activeRole = i;
                      sceneState.activeChair = i;
                    }}
                    className={`p-3.5 text-left transition-colors duration-150 ${
                      selected
                        ? "bg-ink text-paper dark:bg-bone dark:text-carbon"
                        : "bg-transparent text-ink hover:bg-mist dark:text-bone dark:hover:bg-[#181816]"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                      <span className={selected ? "text-red" : "text-muted dark:text-[#9E9B93]"}>
                        {item.seat}
                      </span>
                      <span>{selected ? "ACTIVE" : "VIEW"}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold">{item.title}</p>
                    <p
                      className={`mt-0.5 font-mono text-[10px] ${
                        selected ? "opacity-75" : "text-muted dark:text-[#9E9B93]"
                      }`}
                    >
                      {item.focus}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 border border-[rgba(17,17,17,0.14)] bg-mist p-4 dark:border-[rgba(237,235,230,0.14)] dark:bg-[#181816]">
              <p className="text-xs leading-relaxed">
                <span className="font-mono font-semibold text-red">
                  {EXECUTIVE_SEATS[activeRole].seat}:
                </span>{" "}
                {EXECUTIVE_SEATS[activeRole].brief}
              </p>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-muted dark:text-[#9E9B93]">
                60M CLOCK // 0–10 READ · 10–20 PLAN · 20–30 BID · 30–35 LOCK
              </p>
            </div>
          </motion.div>
        </div>

        {/* SLIDE 04: INSIDE EV FACTORY, SHARED SHELF & R&D LAB */}
        <div
          id="company"
          ref={registerSlide(3)}
          className="flex items-center border-t border-[rgba(17,17,17,0.1)] px-5 py-12 sm:px-10 lg:min-h-[82vh] lg:border-t-0 lg:py-16 dark:border-[rgba(237,235,230,0.1)]"
        >
          <motion.div
            initial={{ opacity: 0.72, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.36, ease: MECHANICAL_EASE }}
            className="pointer-events-auto w-full max-w-[430px] xl:max-w-[470px]"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-red">
              04 / PRODUCTION &amp; RESOURCE MGMT
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-ink dark:text-bone sm:text-4xl">
              Manage scarce parts, lines &amp; R&amp;D
            </h2>
            <p className="mt-2 text-sm text-muted dark:text-[#9E9B93]">
              Balance scarce batteries, motors, chips, and assembly capacity across Budget, Middle,
              or Premium EVs—while keeping fault rates and holding costs under control.
            </p>

            <div className="mt-5 grid grid-cols-3 divide-x divide-[rgba(17,17,17,0.14)] border border-[rgba(17,17,17,0.14)] bg-paper dark:divide-[rgba(237,235,230,0.14)] dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon">
              {EV_MODELS.map((m, i) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    const idx = i as 0 | 1 | 2;
                    setEvTier(idx);
                    sceneState.evTier = idx;
                  }}
                  className={`p-2.5 text-left transition-colors duration-150 ${
                    evTier === i
                      ? "bg-ink text-paper dark:bg-bone dark:text-carbon"
                      : "bg-transparent hover:bg-mist dark:hover:bg-[#181816]"
                  }`}
                >
                  <p className="font-mono text-[11px] font-semibold uppercase">{m.name}</p>
                  <p
                    className={`mt-0.5 font-mono text-[10px] ${
                      evTier === i ? "opacity-75" : "text-muted dark:text-[#9E9B93]"
                    }`}
                  >
                    {m.usualPrice}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-4 border border-[rgba(17,17,17,0.14)] bg-mist p-4 dark:border-[rgba(237,235,230,0.14)] dark:bg-[#181816]">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span>
                  {model.parts.batteries} BATT · {model.parts.motors} MTR · {model.parts.chips} CHP
                </span>
                <span className="font-semibold text-red">COST {model.makeCost}</span>
              </div>

              <div>
                <div className="flex justify-between font-mono text-[11px]">
                  <span>PLANNED EV OUTPUT</span>
                  <span className="text-red">{factoryOutput} UNITS</span>
                </div>
                <input
                  type="range"
                  aria-label="Planned EV Production Output"
                  min={40}
                  max={140}
                  value={factoryOutput}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setFactoryOutput(val);
                    sceneState.factoryOutput = val;
                  }}
                  className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#C81E1E]"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-[11px]">
                  <span>QUALITY INSPECTION ({faultRate}/100 FAULTY)</span>
                  <span className="text-red">{qualityCheck}%</span>
                </div>
                <input
                  type="range"
                  aria-label="Quality Check Percentage"
                  min={0}
                  max={5}
                  value={qualityCheck}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setQualityCheck(val);
                    sceneState.qualityCheck = val;
                  }}
                  className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#C81E1E]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(17,17,17,0.12)] pt-3 dark:border-[rgba(237,235,230,0.12)]">
                <span className="font-mono text-[11px]">
                  SHELF STOCK: <b className="text-red">{shelfPct}%</b>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    triggerBatteryCrateDrop();
                    setShelfPct(sceneState.shelfSupply);
                  }}
                  className="border border-red bg-red px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-bone transition-colors hover:border-ink hover:bg-ink hover:text-paper dark:hover:border-bone dark:hover:bg-bone dark:hover:text-carbon"
                >
                  [ + ] BUY 170 BATTERIES
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* SLIDE 05: 1,000 DEALERS & CFO CASH WATERFALL */}
        <div
          id="decisions"
          ref={registerSlide(4)}
          className="flex items-center border-t border-[rgba(17,17,17,0.1)] px-5 py-12 sm:px-10 lg:min-h-[82vh] lg:border-t-0 lg:py-16 dark:border-[rgba(237,235,230,0.1)]"
        >
          <motion.div
            initial={{ opacity: 0.72, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.36, ease: MECHANICAL_EASE }}
            className="pointer-events-auto w-full max-w-[430px] xl:max-w-[470px]"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-red">
              05 / PRICING, SALES &amp; FINANCE
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-ink dark:text-bone sm:text-4xl">
              Win customers without draining cash
            </h2>
            <p className="mt-2 text-sm text-muted dark:text-[#9E9B93]">
              Analyze how 1,000 simulated customers react to price changes while your CFO stress-tests
              cash flow before loans, interest rates, or overdraft penalties squeeze liquidity.
            </p>

            <div className="mt-5 grid grid-cols-3 divide-x divide-[rgba(17,17,17,0.14)] border border-[rgba(17,17,17,0.14)] bg-paper font-mono dark:divide-[rgba(237,235,230,0.14)] dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon">
              {[
                ["760", "BUDGET · 45% PX"],
                ["180", "MIDDLE · BALANCED"],
                ["60", "PREM · 25% SMART"],
              ].map(([n, label]) => (
                <div key={n} className="p-2.5">
                  <p className="text-sm font-semibold text-red">{n}</p>
                  <p className="text-[10px] text-muted dark:text-[#9E9B93]">{label}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-4 border border-[rgba(17,17,17,0.14)] bg-mist p-4 dark:border-[rgba(237,235,230,0.14)] dark:bg-[#181816]">
              <div>
                <div className="flex justify-between font-mono text-[11px]">
                  <span>CEO PRICE OFFSET ({priceDelta >= 0 ? `+${priceDelta}` : priceDelta}%)</span>
                  <span className="text-red">~{expectedOrders} ORDERS</span>
                </div>
                <input
                  type="range"
                  aria-label="CEO Price Offset Percentage"
                  min={-25}
                  max={30}
                  value={priceDelta}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setPriceDelta(val);
                    sceneState.priceDelta = val;
                  }}
                  className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#C81E1E]"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-[11px]">
                  <span>CFO STRESS VOLUME ({soldWhatIf} EVs)</span>
                  <span className={isOverdraftRisk ? "font-semibold text-red" : "font-semibold"}>
                    END ₹{cfoCashEnd.toFixed(2)} CR
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="CFO What-If Cars Sold Slider"
                  min={40}
                  max={130}
                  value={soldWhatIf}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setSoldWhatIf(val);
                    sceneState.soldWhatIf = val;
                  }}
                  className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#C81E1E]"
                />
                {isOverdraftRisk && (
                  <p className="mt-2 border border-red bg-red/10 px-3 py-1.5 font-mono text-[11px] font-medium text-red">
                    OVERDRAFT ALERT: Cash &lt; ₹0 triggers 5% Central Bank penalty + credit score drop.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* SLIDE 06: LIVE AUCTIONS, Q1–Q6 SHOCKS & STOCK EXCHANGE */}
        <div
          id="auction"
          ref={registerSlide(5)}
          className="flex items-center border-t border-[rgba(17,17,17,0.1)] px-5 py-12 sm:px-10 lg:min-h-[82vh] lg:border-t-0 lg:py-16 dark:border-[rgba(237,235,230,0.1)]"
        >
          <motion.div
            initial={{ opacity: 0.72, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.36, ease: MECHANICAL_EASE }}
            className="pointer-events-auto w-full max-w-[430px] xl:max-w-[470px]"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-red">
              06 / MARKET CONDITIONS &amp; AUCTIONS
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-ink dark:text-bone sm:text-4xl">
              React to shocks &amp; outbid rivals live
            </h2>
            <p className="mt-2 text-sm text-muted dark:text-[#9E9B93]">
              Shifting market conditions test every team across two days—from battery shortages and
              rate hikes to safety recalls and live auditorium auctions.
            </p>

            <div className="mt-5 grid grid-cols-2 divide-x divide-y divide-[rgba(17,17,17,0.14)] border border-[rgba(17,17,17,0.14)] bg-paper dark:divide-[rgba(237,235,230,0.14)] dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon sm:grid-cols-3">
              {SIX_QUARTERS.map((item, idx) => (
                <button
                  key={item.q}
                  type="button"
                  onClick={() => {
                    setActiveQuarter(idx);
                    sceneState.activeQuarter = idx;
                  }}
                  className={`px-2.5 py-2 text-left font-mono text-[10px] uppercase transition-colors duration-150 ${
                    activeQuarter === idx
                      ? "bg-ink font-semibold text-paper dark:bg-bone dark:text-carbon"
                      : "bg-transparent hover:bg-mist dark:hover:bg-[#181816]"
                  }`}
                >
                  <span className={activeQuarter === idx ? "text-red" : ""}>{item.q}</span> ·{" "}
                  {item.title}
                </button>
              ))}
            </div>

            <div className="mt-4 border border-[rgba(17,17,17,0.14)] bg-mist p-4 dark:border-[rgba(237,235,230,0.14)] dark:bg-[#181816]">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="font-semibold text-red">
                  {quarter.day} · {quarter.q} ({quarter.time})
                </span>
                <span className="font-semibold">TOP BID: ₹{highestBid}L</span>
              </div>
              <p className="mt-2 text-sm font-semibold">{quarter.auction}</p>
              <p className="mt-1 text-xs text-muted dark:text-[#9E9B93]">
                <b>Shock:</b> {quarter.newsShock}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(17,17,17,0.12)] pt-3 dark:border-[rgba(237,235,230,0.12)]">
                <span className="font-mono text-[10px] uppercase text-muted dark:text-[#9E9B93]">
                  CONTROL ROOM SEES FULL EXCHANGE
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setHighestBid((b) => b + 1);
                    sceneState.highestBid = highestBid + 1;
                    sceneState.gavelPending = true;
                  }}
                  className="border border-red bg-red px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-bone transition-colors hover:border-ink hover:bg-ink hover:text-paper dark:hover:border-bone dark:hover:bg-bone dark:hover:text-carbon"
                >
                  PLACE BID +₹1 LAKH
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* SLIDE 07: 12-STEP QUARTER ENGINE, AUDIT GATE & 100-PT CHAMPIONSHIP */}
        <div
          id="score"
          ref={registerSlide(6)}
          className="flex items-center border-t border-[rgba(17,17,17,0.1)] px-5 pb-16 pt-12 sm:px-10 lg:min-h-[82vh] lg:border-t-0 lg:pb-24 lg:pt-16 dark:border-[rgba(237,235,230,0.1)]"
        >
          <motion.div
            initial={{ opacity: 0.72, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.36, ease: MECHANICAL_EASE }}
            className="pointer-events-auto w-full max-w-[430px] xl:max-w-[470px]"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-red">
              07 / EVALUATION &amp; PRIZE DISTRIBUTION
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-ink dark:text-bone sm:text-4xl">
              Final evaluation, winners &amp; prizes
            </h2>
            <p className="mt-2 text-sm text-muted dark:text-[#9E9B93]">
              After Quarter 6 closes, every team’s accounts (Worth + Profit) are audited and ranked
              on a balanced 100-point rubric before announcing winners and awarding prizes on stage.
            </p>

            <div className="mt-5 grid grid-cols-2 divide-x divide-y divide-[rgba(17,17,17,0.14)] border border-[rgba(17,17,17,0.14)] bg-paper text-center font-mono dark:divide-[rgba(237,235,230,0.14)] dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon sm:grid-cols-5 sm:divide-y-0">
              {SCORE_WEIGHTS.map((w, wi) => (
                <div
                  key={w.label}
                  className={`p-2 ${wi === SCORE_WEIGHTS.length - 1 ? "col-span-2 sm:col-span-1" : ""}`}
                >
                  <p className="text-sm font-semibold text-red">{w.pts}</p>
                  <p className="mt-0.5 text-[9px] uppercase tracking-tight text-muted dark:text-[#9E9B93]">
                    {w.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 divide-x divide-y divide-[rgba(17,17,17,0.14)] border border-[rgba(17,17,17,0.14)] bg-paper font-mono text-[10px] dark:divide-[rgba(237,235,230,0.14)] dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon">
              {ENGINE_12_STEPS.slice(0, 6).map((step) => (
                <div key={step} className="px-2.5 py-2">
                  {step}
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  sceneState.engineRunPending = true;
                }}
                className="border border-red bg-red px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-bone transition-colors hover:border-ink hover:bg-ink hover:text-paper dark:hover:border-bone dark:hover:bg-bone dark:hover:text-carbon"
              >
                RUN 12-STEP ENGINE
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !auditApproved;
                  setAuditApproved(next);
                  sceneState.auditApproved = next;
                }}
                className="border border-[rgba(17,17,17,0.28)] bg-paper px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-ink transition-colors hover:border-ink dark:border-[rgba(237,235,230,0.28)] dark:bg-carbon dark:text-bone dark:hover:border-bone"
              >
                AUDIT GATE: {auditApproved ? "APPROVED" : "HELD"}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/**
 * Full-Width Swiss Architectural Grid: Two-Day Six-Quarter Roadmap
 */
export function ConceptManifestoExperience() {
  const ref = useRef<HTMLElement>(null);
  useScrollScene(ref);

  return (
    <section
      id="concept"
      ref={ref}
      data-scroll-scene=""
      className="relative z-10 border-t border-[rgba(17,17,17,0.14)] bg-paper px-4 py-20 dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-[1440px]">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-red">
          EVENT OVERVIEW // ABOUT THE C-SUITE
        </p>
        <h2 className="sx-rise mt-3 max-w-4xl font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-ink dark:text-bone sm:text-5xl">
          Experience business decision-making firsthand across two competitive days
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted dark:text-[#9E9B93] sm:text-base">
          Organised by <b>GWD | VJIT</b>, The C-Suite is a two-day inter-college business simulation
          competition designed to challenge students to think like entrepreneurs and business
          leaders—analysing situations, managing resources, developing strategies, and making
          real decisions under competitive pressure.
        </p>

        {/* Four Core Leadership Capabilities */}
        <div className="mt-10 grid divide-x divide-y divide-[rgba(17,17,17,0.14)] border border-[rgba(17,17,17,0.14)] dark:divide-[rgba(237,235,230,0.14)] dark:border-[rgba(237,235,230,0.14)] sm:grid-cols-2 lg:grid-cols-4 lg:divide-y-0">
          {[
            [
              "01 // THINK LIKE LEADERS",
              "Step into executive C-suite roles running a full company rather than solving abstract quizzes.",
            ],
            [
              "02 // ANALYSE SITUATIONS",
              "Respond to shifting market demand, competitor undercutting, supply shocks, and credit costs.",
            ],
            [
              "03 // MANAGE RESOURCES",
              "Balance capital budgets, production hours, parts inventory, R&D investments, and quality checks.",
            ],
            [
              "04 // REAL-WORLD EXPOSURE",
              "Engage directly with startup founders & industry professionals via guest sessions, Q&A & panels.",
            ],
          ].map(([head, body]) => (
            <div key={head} className="p-6">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-red">
                {head}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-muted dark:text-[#9E9B93]">{body}</p>
            </div>
          ))}
        </div>

        <p className="mt-16 font-mono text-[11px] uppercase tracking-[0.16em] text-red">
          COMPETITION ROADMAP // TWO-DAY SIX-QUARTER SCHEDULE
        </p>
        <h3 className="mt-2 max-w-3xl font-display text-2xl font-bold tracking-[-0.03em] text-ink dark:text-bone sm:text-3xl">
          Six quarters of business strategy—step by step across Day 1 &amp; Day 2
        </h3>

        <div className="mt-10 grid divide-x divide-y divide-[rgba(17,17,17,0.14)] border border-[rgba(17,17,17,0.14)] dark:divide-[rgba(237,235,230,0.14)] dark:border-[rgba(237,235,230,0.14)] sm:grid-cols-2 lg:grid-cols-3">
          {SIX_QUARTERS.map((q) => (
            <article key={q.q} className="p-6">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="font-semibold uppercase text-red">
                  {q.day} // {q.q}
                </span>
                <span className="text-muted dark:text-[#9E9B93]">{q.time}</span>
              </div>
              <h3 className="mt-3 font-display text-xl font-bold">{q.title}</h3>
              <dl className="mt-4 space-y-2.5 text-xs">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-red">
                    NEW TOOLS
                  </dt>
                  <dd className="mt-0.5 text-muted dark:text-[#9E9B93]">{q.newTools}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-ink dark:text-bone">
                    LIVE AUCTION
                  </dt>
                  <dd className="mt-0.5 text-muted dark:text-[#9E9B93]">{q.auction}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-ink dark:text-bone">
                    MACRO NEWS
                  </dt>
                  <dd className="mt-0.5 text-muted dark:text-[#9E9B93]">{q.newsShock}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-2 divide-x divide-y divide-[rgba(17,17,17,0.14)] border border-[rgba(17,17,17,0.14)] dark:divide-[rgba(237,235,230,0.14)] dark:border-[rgba(237,235,230,0.14)] md:grid-cols-4 md:divide-y-0">
          {[
            { value: 60, pad: 2, suffix: "+", label: "EV COMPANIES", sub: "Up to 100-team capacity" },
            { value: 400, pad: 1, suffix: "+", label: "STUDENT EXECS", sub: "Laptops + backup phones" },
            { value: 1000, pad: 1, suffix: "", label: "DEALER POOL", sub: "760 Budget · 180 Mid · 60 Prem" },
            { value: 100, pad: 1, suffix: " PT", label: "CHAMPIONSHIP", sub: "5 balanced weighted metrics" },
          ].map((stat) => (
            <div key={stat.label} className="p-6">
              <div className="font-mono text-3xl font-semibold text-red sm:text-4xl">
                <ScrollNumber value={stat.value} pad={stat.pad} suffix={stat.suffix} />
              </div>
              <p className="mt-2 font-mono text-xs font-semibold uppercase tracking-wider">
                {stat.label}
              </p>
              <p className="mt-0.5 text-xs text-muted dark:text-[#9E9B93]">{stat.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Founders, Industry Exposure & Finale Arc
 */
export function FoundersAndArcExperience() {
  const ref = useRef<HTMLElement>(null);
  useScrollScene(ref);

  return (
    <section
      id="dialogue"
      ref={ref}
      data-scroll-scene=""
      className="relative z-10 overflow-hidden border-t border-[rgba(17,17,17,0.14)] bg-paper py-20 dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-red">
            FOUNDERS &amp; INDUSTRY EXPOSURE
          </p>
          <h2 className="sx-rise mt-2 font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl">
            Operators &amp; startup founders in the room
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-muted dark:text-[#9E9B93]">
            Between simulation quarters, guest sessions, live Q&amp;A floors, and panel debates
            connect simulation trade-offs with real operating companies.
          </p>

          <div className="mt-8 grid divide-x divide-y divide-[rgba(17,17,17,0.14)] border border-[rgba(17,17,17,0.14)] dark:divide-[rgba(237,235,230,0.14)] dark:border-[rgba(237,235,230,0.14)] md:grid-cols-3 md:divide-y-0">
            {INDUSTRY_SESSIONS.map((s) => (
              <div key={s.title} className="p-6">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-red">
                  {s.tag}
                </p>
                <h3 className="mt-3 font-display text-2xl font-bold">{s.title}</h3>
                <p className="mt-1 font-mono text-[11px] text-muted dark:text-[#9E9B93]">
                  {s.guests}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted dark:text-[#9E9B93]">
                  {s.description}
                </p>
                <p className="mt-4 border-t border-[rgba(17,17,17,0.12)] pt-3 font-mono text-[11px] font-medium text-ink dark:border-[rgba(237,235,230,0.12)] dark:text-bone">
                  {s.takeaway}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div id="arc" className="mt-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-red">
            COMPETITION ARC // FINALE
          </p>
          <h2 className="sx-rise mt-2 font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl">
            Evaluation, Top 3 &amp; prize distribution
          </h2>

          <div className="mt-8 grid divide-y divide-[rgba(17,17,17,0.14)] border border-[rgba(17,17,17,0.14)] dark:divide-[rgba(237,235,230,0.14)] dark:border-[rgba(237,235,230,0.14)]">
            {COMPETITION_ARC.map((phase, idx) => (
              <article key={phase.day} className="grid gap-6 p-6 sm:grid-cols-12 sm:p-8">
                <div className="sm:col-span-3">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-red">
                    0{idx + 1} // {phase.day}
                  </span>
                  <p className="mt-1 font-mono text-[11px] text-muted dark:text-[#9E9B93]">
                    {phase.phase}
                  </p>
                </div>
                <div className="sm:col-span-9">
                  <h3 className="font-display text-2xl font-bold">{phase.title}</h3>
                  <p className="mt-2 text-sm text-muted dark:text-[#9E9B93]">{phase.summary}</p>
                  <ul className="mt-4 grid gap-2 sm:grid-cols-3">
                    {phase.highlights.map((h) => (
                      <li
                        key={h}
                        className="border border-[rgba(17,17,17,0.12)] bg-mist px-3 py-2 font-mono text-[11px] dark:border-[rgba(237,235,230,0.12)] dark:bg-[#181816]"
                      >
                        {h}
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

/**
 * Practical Registration FAQ & Architectural Call-To-Action
 */
export function PracticalAndCtaExperience() {
  const ref = useRef<HTMLElement>(null);
  useScrollScene(ref);

  return (
    <section
      id="details"
      ref={ref}
      data-scroll-scene=""
      className="relative z-10 border-t border-[rgba(17,17,17,0.14)] bg-paper px-4 pb-20 pt-16 dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-[1440px] space-y-12">
        <div className="border border-[rgba(17,17,17,0.14)] dark:border-[rgba(237,235,230,0.14)]">
          <div className="border-b border-[rgba(17,17,17,0.14)] px-6 py-5 dark:border-[rgba(237,235,230,0.14)]">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-red">
              FREQUENTLY ASKED QUESTIONS
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em]">
              Key event &amp; registration answers
            </h2>
          </div>

          <div className="divide-y divide-[rgba(17,17,17,0.14)] dark:divide-[rgba(237,235,230,0.14)]">
            {FAQ_ITEMS.map(([q, a]) => (
              <details key={q} className="group px-6 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between font-medium">
                  <span>{q}</span>
                  <span className="font-mono text-xs text-muted group-open:hidden dark:text-[#9E9B93]">
                    [+]
                  </span>
                  <span className="hidden font-mono text-xs text-red group-open:inline">[-]</span>
                </summary>
                <p className="mt-3 max-w-3xl text-sm text-muted dark:text-[#9E9B93]">{a}</p>
              </details>
            ))}
          </div>
        </div>

        <div className="grid border border-ink bg-ink p-8 text-paper dark:border-bone dark:bg-[#181816] dark:text-bone sm:grid-cols-12 sm:items-center sm:p-12">
          <div className="sm:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-red">
              GWD | VJIT · REGISTRATION OPEN
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl">
              Reserve your executive seat for ₹299.
            </h2>
            <p className="mt-3 max-w-xl text-sm opacity-80">
              Register individually, create or join a four-person EV company, pay via official UPI
              QR, and monitor confirmation live.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 sm:col-span-5 sm:mt-0 sm:justify-end">
            <Link
              href="/register"
              className="inline-flex h-10 items-center border border-red bg-red px-5 font-mono text-xs uppercase tracking-[0.12em] text-bone transition-colors hover:border-bone hover:bg-bone hover:text-ink"
            >
              REGISTER NOW →
            </Link>
            <Link
              href="/payment"
              className="inline-flex h-10 items-center border border-current px-4 font-mono text-xs uppercase tracking-[0.12em] transition-colors hover:bg-paper hover:text-ink dark:hover:bg-bone dark:hover:text-carbon"
            >
              UPI PAYMENT
            </Link>
            <Link
              href="/status"
              className="inline-flex h-10 items-center border border-current px-4 font-mono text-xs uppercase tracking-[0.12em] transition-colors hover:bg-paper hover:text-ink dark:hover:bg-bone dark:hover:text-carbon"
            >
              TRACK STATUS
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
