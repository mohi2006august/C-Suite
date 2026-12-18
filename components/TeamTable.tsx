"use client";

import { useState } from "react";
import { EXECUTIVE_SEATS } from "@/lib/simulation-data";

export default function TeamTable() {
  const [seats, setSeats] = useState([true, true, false, false]);
  const [focused, setFocused] = useState(0);
  const filledCount = seats.filter(Boolean).length;

  const toggleSeat = (index: number) => {
    setFocused(index);
    setSeats((prev) => prev.map((s, j) => (j === index ? !s : s)));
  };

  const activeSeat = EXECUTIVE_SEATS[focused];

  return (
    <div className="reveal-right liquid-glass rounded-3xl p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 pb-4 dark:border-white/10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-red">
            Interactive Company Boardroom
          </p>
          <p className="mt-1 text-sm text-muted dark:text-zinc-400">
            Tap any seat to assemble a 4-person executive team
          </p>
        </div>
        <span
          aria-live="polite"
          className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${
            filledCount === 4
              ? "bg-red text-white shadow-sm"
              : "liquid-glass-subtle text-ink dark:text-white"
          }`}
        >
          {filledCount === 4 ? "Company Ready (4/4)" : `${filledCount} / 4 Filled`}
        </span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        {EXECUTIVE_SEATS.map((item, i) => {
          const on = seats[i];
          const isFocused = focused === i;
          return (
            <button
              key={item.seat}
              type="button"
              aria-pressed={on}
              onClick={() => toggleSeat(i)}
              onMouseEnter={() => setFocused(i)}
              className={`group relative rounded-2xl border p-4 text-left transition-all duration-300 ${
                on
                  ? "border-red bg-red text-white shadow-md"
                  : "liquid-glass-subtle text-ink hover:border-red dark:text-zinc-100"
              } ${isFocused ? "ring-2 ring-red-deep ring-offset-2 dark:ring-offset-zinc-900" : ""}`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-semibold uppercase tracking-widest ${
                    on ? "text-white/80" : "text-red"
                  }`}
                >
                  {item.seat}
                </span>
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-sm font-bold transition-transform duration-200 group-hover:scale-105 ${
                    on
                      ? "border-white bg-white text-red"
                      : "border-red text-red group-hover:bg-red group-hover:text-white"
                  }`}
                >
                  {on ? "✓" : "+"}
                </span>
              </div>
              <p className="mt-3 font-bold leading-snug">{item.title}</p>
              <p className={`mt-1 text-xs ${on ? "text-white/80" : "text-muted dark:text-zinc-400"}`}>
                {item.focus}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-5 rounded-2xl bg-white/70 p-4 backdrop-blur-sm dark:bg-white/5">
        <p className="text-xs font-semibold uppercase tracking-widest text-red">
          {activeSeat.seat} · {activeSeat.title}
        </p>
        <p className="mt-1 text-sm text-muted dark:text-zinc-300">{activeSeat.brief}</p>
      </div>
    </div>
  );
}
