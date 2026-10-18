"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { siteConfig } from "@/lib/site";
import Experience from "./Experience";
import SectionHeading from "./SectionHeading";

type Token = { word: string; accent: boolean };

function Word({
  token,
  range,
  progress,
}: {
  token: Token;
  range: [number, number];
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return (
    <motion.span
      style={{ opacity }}
      className={`mr-[0.25em] inline-block ${token.accent ? "text-accent" : ""}`}
    >
      {token.word}
    </motion.span>
  );
}

export default function About() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });

  const tokens: Token[] = siteConfig.about.flatMap((seg) =>
    seg.text
      .toUpperCase()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => ({ word, accent: !!seg.accent })),
  );

  const stack = siteConfig.stack;
  const loop = [...stack, ...stack];

  return (
    <section id="about" className="relative px-6 py-32 sm:px-12">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="002" label="About" title="Who I am" />

        <p
          ref={ref}
          className="text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.1]"
        >
          {tokens.map((token, i) => {
            const start = i / tokens.length;
            const end = Math.min(1, start + 1.5 / tokens.length);
            return <Word key={i} token={token} range={[start, end]} progress={scrollYProgress} />;
          })}
        </p>

        <Experience />
      </div>

      {/* Tech stack marquee */}
      <div className="glass mt-24 overflow-hidden py-6 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <motion.div
          className="flex w-max gap-6"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 35, ease: "linear", repeat: Infinity }}
        >
          {loop.map((item, i) => (
            <div key={`${item.name}-${i}`} className="flex items-center gap-4 px-6 text-4xl uppercase">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.logo} alt="" width={56} height={56} className="h-12 w-12 shrink-0 object-contain" />
              {item.name}
              <span className="ml-6 text-accent">/</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
