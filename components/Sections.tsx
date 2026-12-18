import Link from "next/link";
import { event } from "@/lib/event";

export const Head = ({ label, title }: { label: string; title: string }) => (
  <>
    <p className="text-sm font-semibold uppercase tracking-widest text-red">{label}</p>
    <h2 className="mt-2 text-4xl font-bold tracking-tight text-ink dark:text-white md:text-5xl">
      {title}
    </h2>
  </>
);

const wrap = "mx-auto max-w-6xl px-6 py-16";

export function Details() {
  const rows = [
    ["Organiser", event.organiser],
    ["Format", "Two-day inter-college business simulation"],
    ["Proposed dates", "6–7 January 2027"],
    ["Venue", "To be confirmed"],
    ["Fee", "₹299 per participant"],
    ["Team size", "4 participants per simulated company"],
    ["Registration deadline", "To be announced"],
    ["Payment", "UPI QR with manual verification"],
  ];

  return (
    <section id="details">
      <div className={wrap}>
        <div className="reveal">
          <Head label="Event details" title="At a glance" />
        </div>
        <div className="mt-10 grid gap-8 md:grid-cols-[2fr_1fr]">
          <dl className="liquid-card rounded-3xl p-6 sm:p-8">
            {rows.map(([k, v], i) => (
              <div
                key={k}
                className="reveal grid grid-cols-2 border-b border-line py-4 last:border-b-0 dark:border-white/10"
                style={{ transitionDelay: `${(i % 4) * 50}ms` }}
              >
                <dt className="text-muted dark:text-zinc-400">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="reveal liquid-card flex flex-col items-center justify-center rounded-3xl p-8 text-center">
            <p aria-hidden className="text-[8.5rem] font-bold leading-none text-red md:text-[10rem]">
              04
            </p>
            <p className="mt-2 font-mono text-xs font-semibold uppercase tracking-widest text-muted dark:text-zinc-400">
              Executives per company
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Journey() {
  const steps = [
    ["Create or join a team", "Start a company of four, or enter the code your leader shared."],
    ["Register individually", "Enter your personal, college and contact details."],
    ["Submit payment proof", "Pay ₹299 by the official UPI QR, then upload proof."],
    ["Receive confirmation", "You are confirmed only after an organiser approves."],
  ];

  return (
    <section id="how" className={wrap}>
      <div className="reveal">
        <Head label="How it works" title="Your path to The C-Suite" />
      </div>
      <ol className="mt-12 grid gap-5 md:grid-cols-4">
        {steps.map(([t, d], i) => (
          <li
            key={t}
            className="reveal liquid-card rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1"
            style={{ transitionDelay: `${i * 70}ms` }}
          >
            <b className="text-3xl text-red">0{i + 1}</b>
            <h3 className="mt-2 font-bold">{t}</h3>
            <p className="mt-1 text-sm text-muted dark:text-zinc-400">{d}</p>
          </li>
        ))}
      </ol>
      <Link href="/register" className="btn btn-solid mt-10">
        Register Now
      </Link>
    </section>
  );
}
