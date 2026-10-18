"use client";

import { useEffect, useState } from "react";
import { motion, useAnimate } from "motion/react";
import { SECTIONS, useActiveSection } from "./useActiveSection";

const EASE_IN = [0.55, 0, 1, 0.45] as const;
const EASE_OUT = [0, 0.55, 0.45, 1] as const;

/** Big rotated "001 / 002 …" indicator. The number changes with a block wipe. */
export default function SectionCounter() {
  const active = useActiveSection();
  const n = String(SECTIONS.indexOf(active) + 1).padStart(3, "0");

  const [scope, animate] = useAnimate();
  const [shown, setShown] = useState(n);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // block slides in and covers the number...
      await animate("[data-block]", { x: ["-101%", "0%"] }, { duration: 0.3, ease: EASE_IN });
      if (cancelled) return;
      // ...the number swaps behind it...
      setShown(n);
      setRevealed(true);
      // ...and the block slides out the other side.
      await animate("[data-block]", { x: ["0%", "101%"] }, { duration: 0.3, ease: EASE_OUT });
    })();
    return () => {
      cancelled = true;
    };
  }, [n, animate]);

  return (
    <div className="pointer-events-none fixed bottom-10 left-[120px] z-30 hidden origin-bottom-left -rotate-90 2xl:block">
      <div ref={scope} className="relative overflow-hidden">
        <span
          className="text-outline-accent block text-[110px] leading-none"
          style={{ opacity: revealed ? 1 : 0 }}
        >
          {shown}
        </span>
        <motion.span data-block aria-hidden className="absolute inset-0 bg-accent" initial={{ x: "-101%" }} />
      </div>
    </div>
  );
}
