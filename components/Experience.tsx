"use client";

import { motion } from "motion/react";
import { siteConfig } from "@/lib/site";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0 },
};

/** Work history and education, shown under the About paragraph. */
export default function Experience() {
  const { experience, education } = siteConfig;

  return (
    <div className="mt-28 grid gap-16 lg:grid-cols-[1.6fr_1fr]">
      <div>
        <h3 className="mb-8 text-4xl uppercase text-accent">Experience</h3>
        <ol className="relative border-l-2 border-white/15 pl-8">
          {experience.map((job, i) => (
            <motion.li
              key={`${job.role}-${job.period}`}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="relative pb-14 last:pb-0"
            >
              <span className="absolute -left-[2.6rem] top-3 h-4 w-4 rounded-full border-2 border-accent bg-background" />
              <p className="text-2xl text-accent">{job.period}</p>
              <h4 className="text-5xl leading-none uppercase">{job.role}</h4>
              <p className="mt-2 text-3xl text-foreground/70">
                {job.company}
                {job.place ? ` · ${job.place}` : ""}
              </p>
              <ul className="mt-5 space-y-2">
                {job.points.map((point) => (
                  <li key={point} className="flex gap-3 text-2xl leading-snug text-foreground/80">
                    <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" />
                    {point}
                  </li>
                ))}
              </ul>
            </motion.li>
          ))}
        </ol>
      </div>

      <div>
        <h3 className="mb-8 text-4xl uppercase text-accent">Education</h3>
        <ul className="space-y-8">
          {education.map((ed, i) => (
            <motion.li
              key={ed.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="glass rounded-2xl p-6"
            >
              <p className="text-2xl text-accent">{ed.period}</p>
              <h4 className="text-4xl leading-none uppercase">{ed.title}</h4>
              <p className="mt-2 text-2xl leading-snug text-foreground/70">{ed.school}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}
