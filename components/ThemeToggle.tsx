"use client";

import { useEffect, useState } from "react";

export function useIsDark(): boolean {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDark(root.classList.contains("dark"));
    sync();

    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);

  return dark;
}

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    setReady(true);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("csuite-theme", next ? "dark" : "light");
    } catch {
      // Ignore storage restrictions
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to paper light mode" : "Switch to carbon dark mode"}
      aria-pressed={dark}
      title={dark ? "Switch to Paper (#F4F3EF)" : "Switch to Carbon (#0F0F0E)"}
      className="flex h-8 items-center gap-1.5 border border-[rgba(17,17,17,0.18)] bg-transparent px-2.5 font-mono text-[11px] font-medium uppercase tracking-wider text-ink transition-colors duration-150 hover:border-ink hover:bg-mist dark:border-[rgba(237,235,230,0.2)] dark:text-bone dark:hover:border-bone dark:hover:bg-[#181816]"
    >
      <span
        aria-hidden
        className={`h-2 w-2 border border-current ${dark ? "bg-bone" : "bg-ink"}`}
      />
      <span>{ready && dark ? "CARBON" : "PAPER"}</span>
    </button>
  );
}
