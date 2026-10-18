"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "motion/react";
import ParticleField from "./ParticleField";
import { useActiveSection } from "./useActiveSection";

// three.js / WebGL can't render on the server
const GradientCanvas = dynamic(() => import("./GradientCanvas"), { ssr: false });

export default function Background() {
  const section = useActiveSection();
  const reduced = useReducedMotion() ?? false;

  return (
    <div aria-hidden className="fixed inset-0 -z-10 bg-background">
      <GradientCanvas section={section} reduced={reduced} />
      {/* Keeps text readable on top of the moving gradient */}
      <div className="absolute inset-0 bg-linear-to-b from-background/70 via-background/55 to-background/85" />
      <ParticleField />
    </div>
  );
}
