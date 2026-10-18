"use client";

import { useMemo, type ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";

type Props = {
  children: ReactNode;
  /** seconds before the wipe starts */
  delay?: number;
  /** seconds for the whole wipe (cover + reveal) */
  duration?: number;
  /** play when scrolled into view instead of on mount */
  inView?: boolean;
  /** colour of the sweeping block, as a Tailwind background class */
  blockClassName?: string;
  className?: string;
};

/**
 * "Block wipe" text reveal: a solid block slides in from the left, covers the content,
 * the content appears behind it, then the block slides out to the right.
 */
export default function BlockWipe({
  children,
  delay = 0,
  duration = 0.8,
  inView = false,
  blockClassName = "bg-accent",
  className = "",
}: Props) {
  const reduced = useReducedMotion();

  const v = useMemo(() => {
    const parent: Variants = { hidden: {}, show: {} };
    const block: Variants = {
      hidden: { x: "-101%" },
      show: {
        x: ["-101%", "0%", "101%"],
        transition: { duration, delay, times: [0, 0.5, 1], ease: ["easeIn", "easeOut"] },
      },
    };
    const text: Variants = {
      hidden: { opacity: 0 },
      // flips to visible exactly when the block fully covers it
      show: {
        opacity: [0, 0, 1, 1],
        transition: { duration, delay, times: [0, 0.5, 0.5001, 1], ease: "linear" },
      },
    };
    return { parent, block, text };
  }, [duration, delay]);

  if (reduced) return <span className={`block w-fit ${className}`}>{children}</span>;

  return (
    <motion.span
      variants={v.parent}
      initial="hidden"
      {...(inView ? { whileInView: "show", viewport: { once: true } } : { animate: "show" })}
      className={`relative block w-fit overflow-hidden ${className}`}
    >
      <motion.span variants={v.text} className="block">
        {children}
      </motion.span>
      <motion.span aria-hidden variants={v.block} className={`absolute inset-0 ${blockClassName}`} />
    </motion.span>
  );
}
