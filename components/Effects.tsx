"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { sceneState } from "@/lib/scroll-driver";

export default function Effects() {
  const path = usePathname();

  useEffect(() => {
    const bar = document.getElementById("progress");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;

    let lastY = window.scrollY;
    let raf = 0;

    const tick = () => {
      raf = 0;
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, y / maxScroll));
      const dy = y - lastY;
      lastY = y;

      sceneState.targetScroll = p;
      sceneState.velocity = Math.max(-1, Math.min(1, dy / 45));

      if (bar) bar.style.transform = `scaleX(${p})`;
      root.style.setProperty("--scroll", p.toFixed(4));
      root.style.setProperty("--page-p", p.toFixed(4));
      root.style.setProperty("--vel", sceneState.velocity.toFixed(3));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    let io: IntersectionObserver | undefined;
    if (!reduced) {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("in");
              io?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.1, rootMargin: "0px 0px -4% 0px" },
      );

      document.querySelectorAll(".reveal").forEach((el, i) => {
        const htmlEl = el as HTMLElement;
        if (!htmlEl.style.transitionDelay) {
          htmlEl.style.transitionDelay = `${(i % 4) * 55}ms`;
        }
        io?.observe(el);
      });
    } else {
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      io?.disconnect();
    };
  }, [path]);

  return (
    <div
      id="progress"
      aria-hidden
      className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left scale-x-0 bg-red"
    />
  );
}
