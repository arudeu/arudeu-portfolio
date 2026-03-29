"use client";

import { motion, useScroll, useMotionValueEvent } from "motion/react";
import React, { MouseEvent, JSX, use } from "react";
import { useState } from "react";

interface NavClickEvent extends MouseEvent<HTMLAnchorElement> {}

const navigationBar = (): JSX.Element => {
  const { scrollY } = useScroll();
  const [scrollDirection, setScrollDirection] = useState("UP");

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest > 100) {
      setScrollDirection("down");
    } else {
      setScrollDirection("up");
    }
  });

  const hidden = scrollDirection === "down";

  // when the nav link is clicked, the active class is added to the clicked link and removed from the other links
  const handleNavClick = (e: NavClickEvent): void => {
    const navLinks = document.querySelectorAll(".nav-link");
    navLinks.forEach((link) => {
      link.classList.remove("active");
    });
    (e.target as HTMLAnchorElement).classList.add("active");
  };

  return (
    <motion.div
      initial={{ y: 0, opacity: 1 }}
      animate={{
        y: hidden ? -140 : 0,
        opacity: hidden ? 0 : 1,
      }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      {/* Navigation Bar - logo on the left, navigation links on the right */}
      <nav className="flex items-center justify-between px-6 w-[90vw] mr-20 ml-[8vw] mb-[14vh] min-h-[23vh] z-40 fixed top-2 left-0 right-0">
        {/* Logo */}
        <div className="pl-5 pt-5">
          <a href="#home" onClick={handleNavClick}>
            <img
              src="/logo/aldous-conde.png"
              alt="Aldous Conde Logo"
              width={282}
              height={60}
            />
          </a>
        </div>
        {/* Navigation Links */}
        <div className="space-x-[95px]">
          <a
            href="#home"
            className="nav-link text-[48px] active"
            onClick={handleNavClick}
          >
            Home
          </a>
          <a
            href="#about"
            className="nav-link text-[48px]"
            onClick={handleNavClick}
          >
            About
          </a>
          <a
            href="#projects"
            className="nav-link text-[48px]"
            onClick={handleNavClick}
          >
            Projects
          </a>
          <a
            href="#contact"
            className="nav-link text-[48px]"
            onClick={handleNavClick}
          >
            Contact
          </a>
        </div>
      </nav>
    </motion.div>
  );
};

export default navigationBar;
