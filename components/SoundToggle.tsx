"use client";

import { useState } from "react";
import { setSoundEnabled } from "@/lib/sound";

export default function SoundToggle() {
  const [on, setOn] = useState(false);

  const toggle = () => {
    const next = !on;
    setOn(next);
    setSoundEnabled(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? "Mute interface sound" : "Enable interface sound"}
      className={`liquid-pill hidden items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest transition-all sm:inline-flex ${
        on ? "border-white/70 bg-white/25 text-white" : "text-white/80 hover:text-white"
      }`}
    >
      <span className="flex h-3 items-end gap-[2px]" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`w-[2px] rounded-full bg-current transition-all duration-300 ${
              on ? (i % 2 === 0 ? "h-3 animate-pulse" : "h-2 animate-pulse") : "h-1 opacity-60"
            }`}
          />
        ))}
      </span>
      <span>SOUND</span>
    </button>
  );
}
