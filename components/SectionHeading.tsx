"use client";

import { motion } from "motion/react";
import BlockWipe from "./BlockWipe";

export default function SectionHeading({
  index,
  label,
  title,
}: {
  index: string;
  label: string;
  title: string;
}) {
  return (
    <div className="mb-12">
      <p className="mb-2 text-3xl text-accent">
        <BlockWipe inView blockClassName="bg-foreground" duration={0.7}>
          {index} — {label}
        </BlockWipe>
      </p>
      <div className="overflow-hidden">
        <motion.h2
          initial={{ y: "110%" }}
          whileInView={{ y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-[clamp(4rem,11vw,9rem)] leading-[0.9] uppercase"
        >
          {title}
        </motion.h2>
      </div>
    </div>
  );
}
