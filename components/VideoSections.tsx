"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { boardroomState, triggerBoardroomBoost, type CameraPreset } from "@/lib/boardroom-state";
import { playTone } from "@/lib/sound";

const CALL_STATIONS = [
  {
    tab: "Research & Resources",
    badge: "CTO",
    label: "Resource Management",
    question: "What do you build next?",
    copy: "Allocate scarce R&D, time, and operational resources wisely—strong product foundations win late rounds, while over-spending drains cash.",
  },
  {
    tab: "Production",
    badge: "COO",
    label: "Production",
    question: "How many do you make?",
    copy: "Scale manufacturing output against forecast demand. Too few units and rivals take your buyers; too many and capital sits trapped in stock.",
  },
  {
    tab: "Pricing",
    badge: "CFO",
    label: "Pricing",
    question: "What price clears the market?",
    copy: "Set unit pricing under competitive pressure. Price too high and volume stalls; undercut recklessly and your margins collapse.",
  },
  {
    tab: "Marketing & Sales",
    badge: "CMO",
    label: "Marketing & Sales",
    question: "Who hears about it?",
    copy: "Drive brand demand and channel sales velocity. Even a superior product loses market share if competing teams capture buyer attention first.",
  },
  {
    tab: "Finance",
    badge: "FIN",
    label: "Finance & Capital",
    question: "How much do you invest?",
    copy: "Balance liquidity, credit, and growth capital across rounds so your company stays resilient when changing market conditions strike.",
  },
];

const WARMUP_ROUNDS = [
  {
    title: "Launch day. Nobody has heard of you.",
    options: [
      { label: "Make a bigger first batch", delta: 0.14, note: "Strong opening inventory ready for early buyers." },
      { label: "Spend on marketing", delta: 0.18, note: "Surged brand demand across the simulated market." },
      { label: "Launch at a low price", delta: 0.09, note: "Fast adoption with thinner opening unit margins." },
    ],
  },
  {
    title: "Input costs spike 18% across the market.",
    options: [
      { label: "Optimize production efficiency", delta: 0.21, note: "Protected gross margin without losing shelf share." },
      { label: "Absorb cost to undercut rivals", delta: -0.06, note: "Won short-term volume while tightening cash runway." },
      { label: "Reprice premium product tier", delta: 0.15, note: "Preserved operating profit on loyal accounts." },
    ],
  },
  {
    title: "Two competing teams slash prices simultaneously.",
    options: [
      { label: "Bundle marketing & channel sales", delta: 0.19, note: "Retained core buyers without entering a price war." },
      { label: "Match competitor discounts", delta: -0.08, note: "Defended headline share at the cost of margin." },
      { label: "Shift resources to high-margin niche", delta: 0.16, note: "Focused execution lifted return on capital." },
    ],
  },
  {
    title: "Sudden demand surge hits ahead of Day 2.",
    options: [
      { label: "Deploy finance reserves to scale output", delta: 0.24, note: "Captured breakout revenue and climbed to Rank #1." },
      { label: "Hold conservative inventory cap", delta: 0.07, note: "Kept cash steady; missed peak market capture." },
      { label: "Prioritize top-converting sales channels", delta: 0.18, note: "Maximized revenue per constrained unit." },
    ],
  },
  {
    title: "Supplier bottleneck tests resource management.",
    options: [
      { label: "Reallocate team bandwidth to key SKUs", delta: 0.2, note: "Zero missed deliveries during market squeeze." },
      { label: "Take emergency short-term credit", delta: 0.11, note: "Bridged supply gap with modest interest cost." },
      { label: "Pause low-yield ad campaigns", delta: 0.13, note: "Stabilized cash flow under deadline pressure." },
    ],
  },
  {
    title: "Final closing round before evaluation.",
    options: [
      { label: "Lock balanced profit & market share push", delta: 0.25, note: "Finished with top composite executive scorecard!" },
      { label: "Go all-in on final quarter sales blitz", delta: 0.17, note: "Strong revenue finish heading into judging." },
      { label: "Protect cash reserves for final audit", delta: 0.14, note: "Rock-solid balance sheet at market close." },
    ],
  },
];

function useCameraZone(preset: CameraPreset, enableTrophy = false) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          boardroomState.cameraPreset = preset;
          boardroomState.trophyActive = enableTrophy;
        }
      },
      { rootMargin: "-30% 0px -30% 0px", threshold: 0.08 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [preset, enableTrophy]);

  return ref;
}

export function HeroStage() {
  const ref = useCameraZone("hero", false);

  return (
    <section
      id="hero"
      ref={ref}
      className="relative flex min-h-screen items-center px-6 pb-16 pt-28"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="liquid-glass-panel max-w-xl rounded-3xl p-7 sm:p-9">
          <p className="text-sm font-medium tracking-wide text-white/85">
            Organised by GWD | VJIT
          </p>
          <h1 className="mt-3 text-6xl font-bold leading-[0.94] tracking-tighter text-white sm:text-7xl lg:text-8xl">
            The
            <br />
            C-Suite
          </h1>
          <p className="mt-5 text-2xl font-bold leading-snug tracking-tight text-white sm:text-3xl">
            Where every move makes or breaks a business.
          </p>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/85">
            A two-day inter-college business simulation competition where teams of four step into
            executive roles and run a company of their own.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#chair"
              onClick={() => playTone(540)}
              className="inline-flex items-center gap-3 rounded-full bg-white py-2 pl-5 pr-2 text-sm font-semibold text-ink shadow-lg transition-transform duration-200 hover:-translate-y-0.5"
            >
              <span>Take your seat</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-xs text-white">
                ↗
              </span>
            </a>
            <a
              href="#warmup"
              onClick={() => playTone(440)}
              className="liquid-pill inline-flex items-center gap-3 rounded-full py-2 pl-5 pr-2 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
            >
              <span>Play a round first</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs text-ink">
                ↗
              </span>
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-white/15 pt-5">
            <div>
              <p className="text-sm font-bold text-white">6 &amp; 7 January 2027 (Proposed)</p>
              <p className="text-xs text-white/80">Inter-College Business Simulation · VJIT</p>
            </div>
            <span className="rounded-xl bg-red px-4 py-2 text-sm font-bold text-white shadow-md">
              Teams of 4
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ExecutiveCallsStage() {
  const ref = useCameraZone("calls", false);
  const [idx, setIdx] = useState(0);

  const selectStation = (i: number) => {
    setIdx(i);
    boardroomState.activeStation = i;
    triggerBoardroomBoost(1.2);
    playTone(380 + i * 65);
  };

  const active = CALL_STATIONS[idx];

  return (
    <section id="calls" ref={ref} className="relative flex min-h-screen items-center px-6 py-24">
      <div className="mx-auto w-full max-w-7xl">
        <div className="liquid-glass-panel max-w-xl rounded-3xl p-7 sm:p-9">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Four executives. Six core calls.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/85 sm:text-base">
            Every team represents a company in a simulated market—making strategic decisions
            involving finance, marketing, production, pricing, sales and resource management.
          </p>

          <div className="mt-8 border-t border-white/15 pt-7">
            <div className="inline-flex items-center gap-3">
              <span className="rounded-lg bg-red px-3 py-1 font-mono text-xs font-bold tracking-wider text-white">
                {active.badge}
              </span>
              <span className="text-sm font-semibold text-white">{active.label}</span>
            </div>

            <h3 className="mt-4 text-4xl font-bold leading-[1.04] tracking-tight text-white sm:text-5xl">
              {active.question}
            </h3>

            <p className="mt-4 max-w-md text-base leading-relaxed text-white/85">{active.copy}</p>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {CALL_STATIONS.map((st, i) => {
              const on = i === idx;
              return (
                <button
                  key={st.tab}
                  type="button"
                  onClick={() => selectStation(i)}
                  className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                    on
                      ? "bg-white text-ink shadow-md"
                      : "liquid-pill text-white/90 hover:bg-white/20 hover:text-white"
                  }`}
                >
                  {st.tab}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function WarmupGameStage() {
  const ref = useCameraZone("warmup", false);
  const [round, setRound] = useState(0);
  const [capital, setCapital] = useState(1.0);
  const [lastNote, setLastNote] = useState<string | null>(null);

  const current = WARMUP_ROUNDS[round];
  const finished = round >= WARMUP_ROUNDS.length;

  const choose = (delta: number, note: string) => {
    setCapital((c) => Math.max(0.4, Number((c + delta).toFixed(2))));
    setLastNote(note);
    triggerBoardroomBoost(2.1);
    playTone(delta >= 0.15 ? 620 : 420);
    setRound((r) => r + 1);
  };

  const reset = () => {
    setRound(0);
    setCapital(1.0);
    setLastNote(null);
    playTone(480);
  };

  return (
    <section id="warmup" ref={ref} className="relative flex min-h-screen items-center px-6 py-24">
      <div className="mx-auto w-full max-w-7xl">
        <div className="max-w-md">
          <div className="liquid-glass-panel rounded-2xl px-5 py-3.5">
            <p className="text-sm font-semibold uppercase tracking-widest text-white">
              Go on. Make a move.
            </p>
            <p className="mt-1 text-xs text-white/85">
              Face changing market conditions and rival competition across six rounds.
            </p>
          </div>

          <div className="liquid-card mt-4 rounded-3xl p-6 sm:p-7">
            <div className="flex items-center justify-between border-b border-line pb-4 dark:border-white/10">
              <div>
                <span className="text-3xl font-bold tracking-tight">₹{capital.toFixed(2)}</span>{" "}
                <span className="text-sm font-semibold text-muted dark:text-zinc-300">crore</span>
              </div>
              <div className="flex items-center gap-1.5" aria-hidden>
                {WARMUP_ROUNDS.map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 w-2 rounded-full transition-colors ${
                      i < round ? "bg-red" : i === round ? "bg-ink dark:bg-white" : "bg-line dark:bg-white/20"
                    }`}
                  />
                ))}
              </div>
            </div>

            {!finished ? (
              <>
                <p className="mt-4 font-mono text-xs uppercase tracking-wider text-muted dark:text-zinc-400">
                  Round {round + 1} of {WARMUP_ROUNDS.length}
                </p>
                <h3 className="mt-1.5 text-2xl font-bold leading-snug tracking-tight">
                  {current.title}
                </h3>

                {lastNote && (
                  <p className="mt-2 rounded-xl bg-mist px-3 py-2 text-xs font-medium text-ink dark:bg-white/10 dark:text-zinc-200">
                    Last move: {lastNote}
                  </p>
                )}

                <div className="mt-5 space-y-2.5">
                  {current.options.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => choose(opt.delta, opt.note)}
                      className="w-full rounded-xl bg-mist px-4 py-3.5 text-left text-sm font-semibold text-ink transition-all hover:bg-cobalt hover:text-white dark:bg-white/10 dark:text-white dark:hover:bg-red"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="mt-5 space-y-4">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-red">
                  Simulation Complete
                </p>
                <h3 className="text-2xl font-bold">
                  Closing valuation: ₹{capital.toFixed(2)} crore
                </h3>
                <p className="text-sm text-muted dark:text-zinc-300">
                  {lastNote} Think like entrepreneurs, analyse situations, and make decisions
                  under competitive pressure at The C-Suite.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button type="button" onClick={reset} className="btn btn-solid text-sm">
                    Play again
                  </button>
                  <a
                    href="#chair"
                    className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold hover:border-ink dark:border-white/20"
                  >
                    Claim your seat →
                  </a>
                </div>
              </div>
            )}
          </div>

          <p className="liquid-glass-panel mt-3 inline-block rounded-full px-4 py-1.5 text-xs text-white/90">
            A warm-up for this page—experience business decision-making firsthand.
          </p>
        </div>
      </div>
    </section>
  );
}

export function TwoDaysStage() {
  const ref = useCameraZone("twodays", false);
  const [day, setDay] = useState<1 | 2>(1);

  return (
    <section id="twodays" ref={ref} className="relative flex min-h-screen items-center px-6 py-24">
      <div className="mx-auto flex w-full max-w-7xl justify-end">
        <div className="liquid-glass-panel w-full max-w-xl rounded-3xl p-7 sm:p-9">
          <h2 className="text-5xl font-bold leading-[0.98] tracking-tight text-white sm:text-6xl">
            Two days
            <br />
            at the table.
          </h2>

          <div className="mt-6 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setDay(1);
                playTone(460);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                day === 1 ? "bg-white text-ink" : "liquid-pill text-white/85"
              }`}
            >
              Day 01 · Market Opens
            </button>
            <button
              type="button"
              onClick={() => {
                setDay(2);
                playTone(520);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                day === 2 ? "bg-white text-ink" : "liquid-pill text-white/85"
              }`}
            >
              Day 02 · Founders &amp; Finale
            </button>
          </div>

          <div className="mt-8 grid items-start gap-6 sm:grid-cols-[175px_1fr]">
            {/* Crisp Flip Calendar Card matching mid_02.jpg */}
            <div className="liquid-card relative rounded-2xl p-5 text-center">
              <div className="absolute -top-2 left-6 h-4 w-1.5 rounded-full bg-ink dark:bg-white/60" />
              <div className="absolute -top-2 right-6 h-4 w-1.5 rounded-full bg-ink dark:bg-white/60" />
              <p className="text-xs font-medium text-muted dark:text-zinc-300">
                {day === 1 ? "Wednesday" : "Thursday"}
              </p>
              <p className="my-2 text-7xl font-bold leading-none tracking-tighter">
                {day === 1 ? "6" : "7"}
              </p>
              <p className="text-xs font-medium text-muted dark:text-zinc-300">
                January 2027 (Proposed)
              </p>
            </div>

            {day === 1 ? (
              <div className="space-y-4">
                <h3 className="text-2xl font-bold text-white">The market opens</h3>
                <div className="border-t border-white/25 pt-3">
                  <p className="font-bold text-white">Executive onboarding</p>
                  <p className="mt-0.5 text-sm text-white/80">
                    Teams of four step into their simulated company roles and receive baseline data.
                  </p>
                </div>
                <div className="border-t border-white/25 pt-3">
                  <p className="font-bold text-white">Opening strategic rounds</p>
                  <p className="mt-0.5 text-sm text-white/80">
                    Initial calls across finance, marketing, production, pricing, sales and resources.
                  </p>
                </div>
                <div className="border-t border-white/25 pt-3">
                  <p className="font-bold text-white">Guest sessions &amp; Q&amp;A</p>
                  <p className="mt-0.5 text-sm text-white/80">
                    Interactive discussions with startup founders and industry professionals.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="text-2xl font-bold text-white">The market closes</h3>
                <div className="border-t border-white/25 pt-3">
                  <p className="font-bold text-white">Competitive pressure &amp; shocks</p>
                  <p className="mt-0.5 text-sm text-white/80">
                    Changing market conditions test strategy, resource allocation, and adaptability.
                  </p>
                </div>
                <div className="border-t border-white/25 pt-3">
                  <p className="font-bold text-white">Panels, Q&amp;A &amp; founder dialogue</p>
                  <p className="mt-0.5 text-sm text-white/80">
                    Real-world business exposure with startup founders and industry leaders.
                  </p>
                </div>
                <div className="border-t border-white/25 pt-3">
                  <p className="font-bold text-white">Evaluation, winners &amp; prizes</p>
                  <p className="mt-0.5 text-sm text-white/80">
                    Evaluation of company performance, announcement of winners and prize distribution.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function WalkOutStage() {
  const ref = useCameraZone("trophy", true);

  return (
    <section id="walkout" ref={ref} className="relative flex min-h-screen items-center px-6 py-24">
      <div className="mx-auto w-full max-w-7xl">
        <div className="max-w-md">
          <div className="liquid-glass-panel inline-block rounded-3xl px-7 py-5">
            <h2 className="text-4xl font-bold leading-[0.98] tracking-tight text-white sm:text-5xl">
              What you
              <br />
              walk out with.
            </h2>
          </div>

          <div className="liquid-card mt-5 rounded-3xl p-6 sm:p-7">
            <div className="border-b border-line pb-5 dark:border-white/10">
              <p className="text-3xl font-bold tracking-tight sm:text-4xl">
                Winners &amp; Prizes
              </p>
              <p className="mt-1 text-sm text-muted dark:text-zinc-300">
                Performance evaluation, announcement of winners &amp; prize distribution
              </p>
            </div>

            <div className="divide-y divide-line dark:divide-white/10">
              <div className="py-4">
                <p className="font-bold">Founders &amp; Industry Exposure</p>
                <p className="mt-1 text-xs leading-relaxed text-muted dark:text-zinc-300">
                  Direct guest sessions, Q&amp;A discussions, and panel discussions with startup
                  founders and industry professionals.
                </p>
              </div>
              <div className="py-4">
                <p className="font-bold">Firsthand Executive Decision-Making</p>
                <p className="mt-1 text-xs leading-relaxed text-muted dark:text-zinc-300">
                  Don&apos;t just learn business concepts—experience running a company under real
                  competitive pressure.
                </p>
              </div>
              <div className="py-4">
                <p className="font-bold">Official GWD | VJIT Recognition</p>
                <p className="mt-1 text-xs leading-relaxed text-muted dark:text-zinc-300">
                  A certificate and competitive track record to carry forward.
                </p>
                {/* Signature flourish inspired by mid_09.jpg */}
                <svg viewBox="0 0 180 42" className="mt-3 h-8 w-36 text-cobalt dark:text-red" fill="none">
                  <path
                    d="M6 28 C18 6, 30 34, 42 18 C52 6, 62 30, 74 20 C88 10, 96 28, 114 18 C128 10, 140 26, 168 14"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                </svg>
                <p className="text-[11px] font-medium text-muted dark:text-zinc-400">
                  GWD | VJIT Organising Team
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ChairRegisterStage() {
  const ref = useCameraZone("chair", false);
  const [step, setStep] = useState(0);
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [collegeName, setCollegeName] = useState("Vidya Jyothi Institute of Technology (VJIT)");
  const [rollNumber, setRollNumber] = useState("");
  const [branch, setBranch] = useState("");
  const [mode, setMode] = useState<"create" | "join">("create");
  const [team, setTeam] = useState("");
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ registrationId: string; teamCode: string; token: string }>();

  // Live-update 3D Nameplate on the boardroom table!
  useEffect(() => {
    boardroomState.nameplateName = fullName;
    boardroomState.nameplateCollege = collegeName;
  }, [fullName, collegeName]);

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          rollNumber,
          branch,
          collegeName,
          phoneNumber,
          email,
          mode,
          team: mode === "join" ? team.trim().toUpperCase() : team.trim(),
          terms: terms ? "on" : "",
        }),
      });
      const j = await r.json();
      if (r.ok) {
        setDone(j);
        try {
          sessionStorage.setItem(
            "csuite_session",
            JSON.stringify({
              registrationId: j.registrationId,
              token: j.token,
              teamCode: j.teamCode,
              teamName: j.teamName ?? team,
              fullName,
              isTeamLeader: j.isTeamLeader,
            }),
          );
        } catch {
          // Ignore storage failure
        }
        playTone(680);
      } else {
        setError(j.error || "Please check all fields and try again.");
      }
    } catch {
      setError("Could not connect. Check your internet and try again.");
    }
    setBusy(false);
  };

  const tabs = ["You", "College", "Team", "Confirm"];

  return (
    <section id="chair" ref={ref} className="relative flex min-h-screen items-center px-6 py-24">
      <div className="mx-auto w-full max-w-7xl">
        <div className="max-w-md">
          <div className="liquid-glass-panel rounded-3xl p-6">
            <h2 className="text-4xl font-bold leading-[0.98] tracking-tight text-white sm:text-5xl">
              This chair
              <br />
              is yours.
            </h2>

            {/* Step progress tabs matching frame_11.jpg */}
            <div className="mt-5 grid grid-cols-4 gap-2 text-xs font-semibold">
              {tabs.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setStep(i);
                    playTone(460);
                  }}
                  className={`border-t-2 pt-2 text-left transition-colors ${
                    i <= step ? "border-white text-white" : "border-white/30 text-white/55"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="liquid-card mt-4 rounded-3xl p-6 sm:p-7">
            {done ? (
              <div className="space-y-3">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-red">
                  Seat Reserved
                </p>
                <h3 className="text-2xl font-bold">Registration saved</h3>
                <p className="text-sm">
                  Registration ID: <b>{done.registrationId}</b>
                </p>
                <p className="text-sm">
                  Team code: <b>{done.teamCode}</b>
                </p>
                <p className="break-all text-xs text-muted dark:text-zinc-300">
                  Private tracking token (save it): {done.token}
                </p>
                <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                  Status: Pending Payment. Complete your ₹299 UPI payment next.
                </p>
                <div className="pt-2">
                  <Link href="/payment" className="btn btn-solid text-sm">
                    Proceed to ₹299 Payment →
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {step === 0 && (
                  <div className="space-y-4">
                    <h3 className="text-2xl font-bold">Who is taking the seat?</h3>
                    <label className="block text-xs font-semibold">
                      Full name (updates 3D nameplate live)
                      <input
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Type your name..."
                        className="field"
                      />
                    </label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block text-xs font-semibold">
                        Phone
                        <input
                          type="tel"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          placeholder="10-digit number"
                          className="field"
                        />
                      </label>
                      <label className="block text-xs font-semibold">
                        Email
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@college.edu"
                          className="field"
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1);
                        playTone(520);
                      }}
                      className="btn btn-solid text-sm"
                    >
                      Continue
                    </button>
                  </div>
                )}

                {step === 1 && (
                  <div className="space-y-4">
                    <h3 className="text-2xl font-bold">Where do you study?</h3>
                    <label className="block text-xs font-semibold">
                      College
                      <input
                        value={collegeName}
                        onChange={(e) => setCollegeName(e.target.value)}
                        className="field"
                      />
                    </label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block text-xs font-semibold">
                        Roll number
                        <input
                          value={rollNumber}
                          onChange={(e) => setRollNumber(e.target.value)}
                          placeholder="e.g. 23911A05..."
                          className="field"
                        />
                      </label>
                      <label className="block text-xs font-semibold">
                        Branch / Department
                        <input
                          value={branch}
                          onChange={(e) => setBranch(e.target.value)}
                          placeholder="e.g. CSE"
                          className="field"
                        />
                      </label>
                    </div>
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          setStep(2);
                          playTone(520);
                        }}
                        className="btn btn-solid text-sm"
                      >
                        Continue
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(0)}
                        className="text-sm font-semibold underline"
                      >
                        Back
                      </button>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <h3 className="text-2xl font-bold">Your team of four</h3>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setMode("create")}
                        className={`rounded-xl px-3 py-2.5 text-xs font-semibold ${
                          mode === "create"
                            ? "bg-ink text-white dark:bg-red"
                            : "bg-mist text-ink dark:bg-white/10 dark:text-zinc-200"
                        }`}
                      >
                        Create a team
                      </button>
                      <button
                        type="button"
                        onClick={() => setMode("join")}
                        className={`rounded-xl px-3 py-2.5 text-xs font-semibold ${
                          mode === "join"
                            ? "bg-ink text-white dark:bg-red"
                            : "bg-mist text-ink dark:bg-white/10 dark:text-zinc-200"
                        }`}
                      >
                        Join via team code
                      </button>
                    </div>
                    <label className="block text-xs font-semibold">
                      {mode === "create" ? "Company / Team name" : "8-character Team code"}
                      <input
                        value={team}
                        onChange={(e) => setTeam(e.target.value)}
                        placeholder={mode === "create" ? "e.g. Apex Ventures" : "e.g. A1B2C3D4"}
                        className="field"
                      />
                    </label>
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          setStep(3);
                          playTone(520);
                        }}
                        className="btn btn-solid text-sm"
                      >
                        Continue
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-sm font-semibold underline"
                      >
                        Back
                      </button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-4">
                    <h3 className="text-2xl font-bold">Confirm your seat</h3>
                    <div className="rounded-xl bg-mist p-3.5 text-xs space-y-1 dark:bg-white/10">
                      <p><b>Executive:</b> {fullName || "—"}</p>
                      <p><b>College:</b> {collegeName || "—"}</p>
                      <p><b>Team ({mode}):</b> {team || "—"}</p>
                      <p><b>Registration Fee:</b> ₹299 / participant (manual UPI verification)</p>
                    </div>
                    <label className="flex items-start gap-2.5 text-xs">
                      <input
                        type="checkbox"
                        checked={terms}
                        onChange={(e) => setTerms(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>
                        GWD | VJIT may use these details to coordinate The C-Suite event and
                        contact me about my team registration.
                      </span>
                    </label>
                    {error && (
                      <p role="alert" className="text-xs font-semibold text-red">
                        {error}
                      </p>
                    )}
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={submit}
                        className="btn btn-solid text-sm"
                      >
                        {busy ? "Saving…" : "Submit registration"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-sm font-semibold underline"
                      >
                        Back
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="liquid-glass-panel mt-4 inline-flex flex-wrap gap-4 rounded-full px-5 py-2.5 text-xs text-white/90">
            <Link href="/event" className="underline hover:text-white">
              Full Event Details
            </Link>
            <Link href="/status" className="underline hover:text-white">
              Track Registration Status
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
