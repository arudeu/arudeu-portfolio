"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useScroll, useMotionValueEvent } from "motion/react";

const PageNumber = () => {
  const { scrollY } = useScroll();
  const [currentSection, setCurrentSection] = useState("home");
  const [sectionColor, setSectionColor] = useState("#ffffff");
  const containerRef = useRef(null);

  // Define section colors and page numbers
  const sectionColors: { [key: string]: string } = {
    home: "#ECDFCC", // Beige for home
    about: "#ECDFCC", // Red for about
    projects: "#ECDFCC", // Teal for projects
    contact: "#ECDFCC", // Yellow for contact
  };

  const sectionNumbers: { [key: string]: number } = {
    home: 1,
    about: 2,
    projects: 3,
    contact: 4,
  };

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (typeof window === "undefined") return;

    // Get all sections in the page
    const sections = document.querySelectorAll("[data-section]");

    let activeSectionId = "home";
    const viewportCenter = window.innerHeight / 2;

    sections.forEach((section) => {
      const element = section as HTMLElement;
      const rect = element.getBoundingClientRect();
      const sectionId = element.getAttribute("data-section");

      // Check if section is in the middle of viewport
      if (rect.top <= viewportCenter && rect.bottom >= viewportCenter) {
        activeSectionId = sectionId || "home";
      }
    });

    setCurrentSection(activeSectionId);
    setSectionColor(sectionColors[activeSectionId] || "#ECDFCC");
  });

  return (
    <motion.div
      ref={containerRef}
      className="page-number fixed bottom-10 left-5 leading-1 h-30 w-30 z-40 pointer-events-none"
    >
      <motion.div
        className="text-[135px] font-bold leading-none"
        animate={{
          color: sectionColor,
        }}
        transition={{
          duration: 0.5,
          ease: "easeInOut",
          delay: 0.1,
          type: "tween",
        }}
      >
        {String(sectionNumbers[currentSection] || 1).padStart(3, "0")}
      </motion.div>
    </motion.div>
  );
};

export default PageNumber;
