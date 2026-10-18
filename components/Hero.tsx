"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { FaDownload } from "react-icons/fa6";
import { siteConfig } from "@/lib/site";
import BlockWipe from "./BlockWipe";
import HeroPortrait3D from "./HeroPortrait3D";

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 140]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -80]);

  const [first, last] = siteConfig.name.toUpperCase().split(" ");

  return (
    <section
      id="home"
      ref={ref}
      className="relative flex min-h-screen items-end overflow-hidden px-6 pb-16 pt-32 sm:px-12"
    >
      <div className="relative mx-auto grid w-full max-w-7xl items-end gap-8 lg:grid-cols-[1fr_1fr] 2xl:max-w-[1500px]">
        <motion.div style={{ y: textY }} className="relative z-10 pb-4">
          <p className="mb-4 text-3xl text-accent">
            <BlockWipe delay={0.1} blockClassName="bg-foreground">
              <span className="flex items-center gap-3">
                <span className="h-0.5 w-12 bg-accent" />
                {siteConfig.role}
              </span>
            </BlockWipe>
          </p>

          <h1 className="text-[clamp(5.5rem,17vw,15rem)] leading-[0.82] uppercase" aria-label={siteConfig.name}>
            <BlockWipe delay={0.25} duration={0.9} className="pb-[0.04em]" blockClassName="bg-accent">
              {first}
            </BlockWipe>
            <BlockWipe delay={0.45} duration={0.9} className="pb-[0.04em]" blockClassName="bg-foreground">
              <span className="text-outline-accent">{last ?? ""}</span>
            </BlockWipe>
          </h1>

          <p className="mt-8 max-w-md text-3xl leading-tight text-foreground/80">
            <BlockWipe delay={0.85} blockClassName="bg-accent">
              {siteConfig.tagline}
            </BlockWipe>
          </p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.1 }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <motion.a
              href="#projects"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              className="rounded-full bg-accent px-8 py-3 text-3xl uppercase text-background"
            >
              View projects
            </motion.a>
            <motion.a
              href="#contact"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              className="glass rounded-full px-8 py-3 text-3xl uppercase"
            >
              Get in touch
            </motion.a>

            {siteConfig.resume && (
              <motion.a
                href={siteConfig.resume}
                download
                whileHover={{ scale: 1.05, borderColor: "#ff4654" }}
                whileTap={{ scale: 0.96 }}
                className="glass flex items-center gap-3 rounded-full px-8 py-3 text-3xl uppercase"
              >
                <FaDownload className="text-2xl" />
                Resume
              </motion.a>
            )}
          </motion.div>
        </motion.div>

        {/* Photo: cropped to the subject and sized by the column, so it fills the right half and bleeds a little past it */}
        <motion.div
          style={{ y: imageY }}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-0 h-[72vh] w-full self-end lg:-mr-16 lg:-ml-24 lg:h-[82vh] lg:w-[calc(100%+10rem)]"
        >
          <div className="absolute inset-x-[12%] bottom-0 top-[18%] rounded-t-full bg-accent/35 blur-3xl" />
          <HeroPortrait3D
            src="/images/hero-img.png"
            depthSrc="/images/hero-depth.png"
            alt={siteConfig.name}
            width={1626}
            height={1536}
            className="relative h-full w-full object-contain object-bottom drop-shadow-[0_20px_60px_rgba(0,0,0,0.5)]"
          />
        </motion.div>
      </div>

      <motion.div
        aria-hidden
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-xl tracking-[0.3em] text-foreground/60 sm:block"
      >
        SCROLL
      </motion.div>
    </section>
  );
}
