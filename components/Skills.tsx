"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import type { Skill } from "@/lib/skills";
import SectionHeading from "./SectionHeading";

// viewBox geometry. Wide on purpose so the side labels never clip.
const W = 800;
const H = 570;
const CX = W / 2;
const CY = 290;
const R = 170;
const LABEL_R = R + 30;
const RINGS = [20, 40, 60, 80, 100];

/** Point on axis `i` of `n`, `r` units from the centre. Axis 0 points straight up. */
function point(i: number, n: number, r: number): [number, number] {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
}

function polygon(n: number, radius: (i: number) => number): string {
  return Array.from({ length: n }, (_, i) => point(i, n, radius(i)).join(",")).join(" ");
}

function Vertex({
  i,
  n,
  values,
  active,
}: {
  i: number;
  n: number;
  values: MotionValue<number[]>;
  active: boolean;
}) {
  const cx = useTransform(values, (v) => point(i, n, (R * (v[i] ?? 0)) / 100)[0]);
  const cy = useTransform(values, (v) => point(i, n, (R * (v[i] ?? 0)) / 100)[1]);
  return (
    <motion.circle
      cx={cx}
      cy={cy}
      initial={false}
      animate={{ r: active ? 10 : 5.5 }}
      transition={{ type: "spring", stiffness: 500, damping: 24 }}
      className="fill-foreground stroke-accent"
      strokeWidth={3}
    />
  );
}

function Count({ i, values }: { i: number; values: MotionValue<number[]> }) {
  const text = useTransform(values, (v) => Math.round(v[i] ?? 0));
  return <motion.span>{text}</motion.span>;
}

function Pentagon({ skills }: { skills: Skill[] }) {
  const n = skills.length;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const reduced = useReducedMotion() ?? false;
  const [active, setActive] = useState<number | null>(null);

  // One motion value holds every skill's currently displayed value.
  const values = useMotionValue<number[]>(skills.map(() => 0));
  const points = useTransform(values, (v) => polygon(n, (i) => (R * (v[i] ?? 0)) / 100));

  // Grow in when scrolled into view, and ease to the new numbers if the data changes.
  useEffect(() => {
    if (!inView) return;
    const end = skills.map((s) => s.value);
    if (reduced) {
      values.set(end);
      return;
    }
    const start = skills.map((_, i) => values.get()[i] ?? 0);
    const controls = animate(0, 1, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (p) => values.set(start.map((s, i) => s + (end[i] - s) * p)),
      onComplete: () => values.set(end),
    });
    return () => controls.stop();
  }, [inView, skills, reduced, values]);

  const summary = skills.map((s) => `${s.label} ${s.value} out of 100`).join(", ");

  return (
    <div ref={ref} className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Skill pentagon: ${summary}`}
        className="w-full overflow-visible"
      >
        {/* slow outer ring */}
        {!reduced && (
          <motion.circle
            cx={CX}
            cy={CY}
            r={R + 78}
            fill="none"
            strokeDasharray="2 14"
            strokeLinecap="round"
            strokeWidth={3}
            className="stroke-white/25"
            animate={{ rotate: 360 }}
            transition={{ duration: 90, ease: "linear", repeat: Infinity }}
          />
        )}

        {/* grid */}
        {RINGS.map((level, k) => (
          <motion.polygon
            key={level}
            points={polygon(n, () => (R * level) / 100)}
            fill="none"
            strokeWidth={1.5}
            className={level === 100 ? "stroke-white/45" : "stroke-white/15"}
            initial={reduced ? false : { opacity: 0, scale: 0.85 }}
            animate={inView ? { opacity: 1, scale: 1 } : undefined}
            transition={{ duration: 0.6, delay: k * 0.08, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: `${CX}px ${CY}px`, transformBox: "view-box" }}
          />
        ))}

        {/* axes */}
        {skills.map((s, i) => {
          const [x, y] = point(i, n, R);
          return (
            <line
              key={s.id}
              x1={CX}
              y1={CY}
              x2={x}
              y2={y}
              strokeWidth={active === i ? 2.5 : 1.5}
              className={active === i ? "stroke-accent" : "stroke-white/15"}
              style={{ transition: "stroke 0.2s" }}
            />
          );
        })}

        {/* the shape itself */}
        <motion.polygon
          points={points}
          strokeWidth={4}
          strokeLinejoin="round"
          className="fill-accent/30 stroke-accent drop-shadow-[0_0_18px_rgba(255,70,84,0.55)]"
        />

        {skills.map((s, i) => (
          <Vertex key={s.id} i={i} n={n} values={values} active={active === i} />
        ))}

        {/* labels */}
        {skills.map((s, i) => {
          const [x, y] = point(i, n, LABEL_R);
          const cos = Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / n);
          const anchor = cos > 0.3 ? "start" : cos < -0.3 ? "end" : "middle";
          return (
            <text
              key={s.id}
              x={x}
              y={y}
              textAnchor={anchor}
              dominantBaseline="middle"
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              className={`cursor-default uppercase transition-colors ${
                active === i ? "fill-accent" : "fill-foreground"
              }`}
              style={{ fontFamily: "var(--font-display)", fontSize: 36, letterSpacing: "0.04em" }}
            >
              {s.label}
            </text>
          );
        })}
      </svg>

      <ul className="flex flex-col">
        {skills.map((s, i) => (
          <li
            key={s.id}
            tabIndex={0}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            className={`relative border-b border-white/10 py-4 pl-5 outline-none transition-colors ${
              active === i ? "text-accent" : ""
            }`}
          >
            <span
              className={`absolute left-0 top-4 h-[calc(100%-2rem)] w-1 origin-top rounded-full bg-accent transition-transform duration-300 ${
                active === i ? "scale-y-100" : "scale-y-0"
              }`}
            />
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-4xl uppercase leading-none">{s.label}</span>
              <span className="text-5xl leading-none tabular-nums">
                <Count i={i} values={values} />
              </span>
            </div>
            {s.note && (
              <p className="mt-2 max-w-sm text-2xl leading-tight text-foreground/65">{s.note}</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Skills({ skills }: { skills: Skill[] }) {
  if (skills.length < 3) return null;
  // Remount if the set of axes changes so the geometry is rebuilt cleanly.
  const key = skills.map((s) => s.id).join("|");

  return (
    <section id="skills" className="relative px-6 py-32 sm:px-12">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="003" label="Skills" title="Skill set" />
        <Pentagon key={key} skills={skills} />
      </div>
    </section>
  );
}
