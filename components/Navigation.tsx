"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { siteConfig } from "@/lib/site";
import { SECTIONS, useActiveSection } from "./useActiveSection";

const LABELS: Record<(typeof SECTIONS)[number], string> = {
  home: "Home",
  about: "About",
  skills: "Skills",
  projects: "Projects",
  contact: "Contact",
};

export default function Navigation() {
  const active = useActiveSection();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Hide on scroll down, reveal on scroll up. Turn solid once the page has moved.
  useMotionValueEvent(scrollY, "change", (latest) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(latest > prev && latest > 120 && !open);
    setScrolled(latest > 24);
  });

  // Close the mobile menu with Escape, or when the screen grows to desktop size
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = () => mq.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: hidden ? -100 : 0, opacity: hidden ? 0 : 1 }}
      transition={{ duration: 0.35, ease: "easeInOut" }}
      className="fixed inset-x-0 top-3 z-40 px-4 sm:px-8"
    >
      <nav
        aria-label="Main"
        className={`glass nav-bar mx-auto flex max-w-6xl items-center justify-between gap-6 rounded-full py-2 pl-7 pr-3 ${
          scrolled || open ? "nav-solid" : ""
        }`}
      >
        <a href="#home" className="group text-3xl leading-none tracking-wider">
          {siteConfig.name.split(" ")[0]}
          <motion.span className="inline-block text-accent" whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 500, damping: 12 }}>
            .
          </motion.span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {SECTIONS.map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "page" : undefined}
                className={`relative isolate block rounded-full px-4 py-2.5 text-2xl leading-none uppercase transition-colors lg:px-5 ${
                  active === id ? "text-background" : "hover:bg-white/10 hover:text-accent"
                }`}
              >
                {active === id && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-accent"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                {LABELS[id]}
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="mr-1 flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full hover:bg-white/10 md:hidden"
        >
          <motion.span animate={{ rotate: open ? 45 : 0, y: open ? 8 : 0 }} className="h-0.5 w-6 bg-foreground" />
          <motion.span animate={{ opacity: open ? 0 : 1 }} className="h-0.5 w-6 bg-foreground" />
          <motion.span animate={{ rotate: open ? -45 : 0, y: open ? -8 : 0 }} className="h-0.5 w-6 bg-foreground" />
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="glass nav-solid mx-auto mt-2 max-w-6xl overflow-hidden rounded-3xl p-3 md:hidden"
          >
            {SECTIONS.map((id) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  aria-current={active === id ? "page" : undefined}
                  className={`block rounded-2xl px-5 py-3 text-3xl leading-none uppercase transition-colors ${
                    active === id ? "bg-accent text-background" : "hover:bg-white/10"
                  }`}
                >
                  {LABELS[id]}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
