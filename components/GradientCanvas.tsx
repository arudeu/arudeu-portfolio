"use client";

import type { ComponentProps } from "react";
import { ShaderGradient, ShaderGradientCanvas } from "@shadergradient/react";
import type { SectionId } from "./useActiveSection";

type GradientProps = ComponentProps<typeof ShaderGradient>;

// Valorant palette: #ff4654 / #ba3a46 / #111823
const base: GradientProps = {
  control: "props",
  type: "plane",
  shader: "defaults",
  lightType: "3d",
  brightness: 1.1,
  reflection: 0.1,
  grain: "off",
  uAmplitude: 1,
  uDensity: 1.3,
  uFrequency: 5.5,
  uSpeed: 0.2,
  uStrength: 3.2,
  cAzimuthAngle: 180,
  cPolarAngle: 90,
  cDistance: 3.6,
  cameraZoom: 1,
  positionX: -1.4,
  positionY: 0,
  positionZ: 0,
  rotationX: 0,
  rotationY: 10,
  rotationZ: 50,
  color1: "#ff4654",
  color2: "#ba3a46",
  color3: "#111823",
};

// One look per section; the active one is swapped in as you scroll.
const presets: Record<SectionId, Partial<GradientProps>> = {
  home: {},
  about: { positionX: 1.2, rotationZ: 130, uStrength: 2.4, color1: "#ba3a46", color2: "#ff4654" },
  skills: { positionX: 0.8, positionY: -0.2, rotationZ: 165, uFrequency: 4.5, uStrength: 2.6, color1: "#ff4654", color2: "#111823", color3: "#ba3a46" },
  projects: { positionX: -0.6, positionY: 0.4, rotationZ: 200, uFrequency: 3.5, uStrength: 2.8 },
  contact: { positionX: 0.4, rotationZ: 300, uSpeed: 0.3, uStrength: 4, color1: "#ff4654", color2: "#111823", color3: "#ba3a46" },
};

export default function GradientCanvas({
  section,
  reduced,
}: {
  section: SectionId;
  reduced: boolean;
}) {
  return (
    <ShaderGradientCanvas
      style={{ position: "absolute", inset: 0 }}
      pixelDensity={1}
      fov={45}
    >
      <ShaderGradient
        {...base}
        {...presets[section]}
        animate={reduced ? "off" : "on"}
        enableTransition
      />
    </ShaderGradientCanvas>
  );
}
