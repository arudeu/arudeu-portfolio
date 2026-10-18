"use client";

import { useState, type PointerEvent, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "motion/react";
import {
  FaArrowUp,
  FaArrowUpRightFromSquare,
  FaCheck,
  FaDownload,
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaRegCopy,
} from "react-icons/fa6";
import { siteConfig } from "@/lib/site";
import SectionHeading from "./SectionHeading";

/** Wrapper that gently pulls its child toward the cursor. */
function Magnetic({ children, strength = 0.3 }: { children: ReactNode; strength?: number }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 14, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 14, mass: 0.4 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div style={{ x: sx, y: sy }} onPointerMove={onMove} onPointerLeave={reset} className="inline-block">
      {children}
    </motion.div>
  );
}

/** One endless row of huge outlined text. */
function MarqueeRow({ text, reverse, paused }: { text: string; reverse?: boolean; paused: boolean }) {
  const chunk = Array.from({ length: 4 }, () => `${text} ✦ `).join("");
  return (
    <motion.div
      aria-hidden
      className="flex w-max whitespace-nowrap text-[clamp(5rem,12vw,10rem)] uppercase leading-[0.95]"
      animate={paused ? undefined : { x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
      transition={{ duration: 40, ease: "linear", repeat: Infinity }}
    >
      <span className="text-outline-accent pr-8">{chunk}</span>
      <span className="text-outline-accent pr-8">{chunk}</span>
    </motion.div>
  );
}

/** Small accent heading for each contact group. */
function CardLabel({ children }: { children: ReactNode }) {
  return (
    <h3 className="flex items-center gap-3 text-2xl uppercase text-accent">
      <span className="h-0.5 w-8 bg-accent" />
      {children}
    </h3>
  );
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 30, scale: 0.9 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 180, damping: 16 } },
};

export default function Contact() {
  const { email, socials, resume, location } = siteConfig;
  const reduced = useReducedMotion() ?? false;
  const [copied, setCopied] = useState(false);

  const socialLinks = [
    { label: "GitHub", href: socials.github, Icon: FaGithub },
    { label: "LinkedIn", href: socials.linkedin, Icon: FaLinkedin },
    { label: "Instagram", href: socials.instagram, Icon: FaInstagram },
  ].filter((l) => !!l.href);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the mailto button still works */
    }
  };

  return (
    <section id="contact" className="relative flex min-h-screen flex-col justify-between overflow-hidden px-6 pt-32 sm:px-12">
      {/* drifting glow blobs */}
      {!reduced && (
        <>
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-accent/25 blur-3xl"
            animate={{ x: [0, 120, 0], y: [0, -60, 0], scale: [1, 1.25, 1] }}
            transition={{ duration: 14, ease: "easeInOut", repeat: Infinity }}
          />
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -right-24 bottom-1/4 h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl"
            animate={{ x: [0, -100, 0], y: [0, 70, 0], scale: [1.1, 0.9, 1.1] }}
            transition={{ duration: 17, ease: "easeInOut", repeat: Infinity }}
          />
        </>
      )}

      <div className="relative mx-auto w-full max-w-6xl">
        <SectionHeading index="005" label="Contact" title="Let's talk" />

        {/* availability badge */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="glass mb-8 inline-flex items-center gap-3 rounded-full px-5 py-2 text-2xl uppercase"
        >
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400" />
          </span>
          Open to new projects
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl text-4xl leading-tight text-foreground/80"
        >
          Have a project, a Sitecore problem, or just want to say hi? My inbox and socials are open.
          {location ? ` Based in ${location}.` : ""}
        </motion.p>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-10% 0px" }}
          className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {/* Email */}
          {email && (
            <motion.div variants={item} className="glass flex flex-col rounded-3xl p-6">
              <CardLabel>Email</CardLabel>
              <p className="mt-5 break-all text-3xl leading-tight">{email}</p>
              <div className="mt-auto flex items-center gap-3 pt-8">
                <Magnetic strength={0.2}>
                  <motion.a
                    href={`mailto:${email}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.96 }}
                    className="relative block overflow-hidden rounded-full bg-accent px-8 py-3 text-3xl uppercase text-background"
                  >
                    {/* shine sweep */}
                    {!reduced && (
                      <motion.span
                        aria-hidden
                        className="absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-white/40"
                        animate={{ x: ["0%", "450%"] }}
                        transition={{ duration: 1.4, ease: "easeInOut", repeat: Infinity, repeatDelay: 2.6 }}
                      />
                    )}
                    <span className="relative">Send email</span>
                  </motion.a>
                </Magnetic>
                <motion.button
                  type="button"
                  onClick={copyEmail}
                  whileHover={{ scale: 1.1, rotate: -6 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label={copied ? "Email copied" : "Copy email address"}
                  className="glass grid h-12 w-12 place-items-center rounded-full text-2xl"
                >
                  <motion.span
                    key={copied ? "ok" : "copy"}
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 15 }}
                    className={copied ? "text-emerald-400" : ""}
                  >
                    {copied ? <FaCheck /> : <FaRegCopy />}
                  </motion.span>
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Socials */}
          {socialLinks.length > 0 && (
            <motion.div variants={item} className="glass flex flex-col rounded-3xl p-6">
              <CardLabel>Socials</CardLabel>
              <ul className="mt-3 divide-y divide-white/10">
                {socialLinks.map(({ label, href, Icon }) => (
                  <li key={label}>
                    <motion.a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ x: 6 }}
                      className="flex items-center gap-4 py-3 text-3xl uppercase transition-colors hover:text-accent"
                    >
                      <Icon className="shrink-0 text-3xl" />
                      {label}
                      <FaArrowUpRightFromSquare className="ml-auto text-lg text-accent" />
                    </motion.a>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {/* Resume */}
          {resume && (
            <motion.div variants={item} className="glass flex flex-col rounded-3xl p-6">
              <CardLabel>Resume</CardLabel>
              <p className="mt-5 text-3xl leading-tight text-foreground/80">
                Experience, skills and portfolio in one PDF.
              </p>
              <div className="mt-auto pt-8">
                <Magnetic strength={0.2}>
                  <motion.a
                    href={resume}
                    download
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.96 }}
                    className="flex w-fit items-center gap-3 rounded-full bg-foreground px-8 py-3 text-3xl uppercase text-background"
                  >
                    <FaDownload className="text-2xl" />
                    Download
                  </motion.a>
                </Magnetic>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* big scrolling words */}
      <div className="relative -mx-6 mt-20 flex flex-col gap-2 sm:-mx-12 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <MarqueeRow text="Let's work together" paused={reduced} />
        <MarqueeRow text="Say hello" reverse paused={reduced} />
      </div>

      <footer className="relative mx-auto mt-16 flex w-full max-w-6xl items-center justify-between border-t border-white/15 py-8 text-2xl text-foreground/60">
        <span>
          © {new Date().getFullYear()} {siteConfig.name}
        </span>
        <a href="#home" className="group flex items-center gap-2 uppercase hover:text-accent">
          Back to top
          <motion.span
            animate={reduced ? undefined : { y: [0, -5, 0] }}
            transition={{ duration: 1.4, ease: "easeInOut", repeat: Infinity }}
            className="inline-flex"
          >
            <FaArrowUp />
          </motion.span>
        </a>
      </footer>
    </section>
  );
}
