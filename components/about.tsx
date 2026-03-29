"use client";

import React, { useEffect, useRef } from "react";
import Ticker from "framer-motion-ticker";
import { motion, useInView, useAnimation } from "motion/react";

const languages = [
  "HTML5",
  "CSS3",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "MongoDB",
  "Node.js",
  "Express.js",
  "Sitecore CMS",
];
const languageLogo: Record<string, string> = {
  HTML5: "/logo/html5.png",
  CSS3: "/logo/css3.png",
  JavaScript: "/logo/javascript.png",
  TypeScript: "/logo/typescript.png",
  React: "/logo/react.png",
  "Next.js": "/logo/nextjs.png",
  MongoDB: "/logo/mongodb.png",
  "Node.js": "/logo/nodejs.png",
  "Express.js": "/logo/expressjs.png",
  "Sitecore CMS": "/logo/sitecore.png",
};

const about = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const controls = useAnimation();
  const slideControls = useAnimation();

  useEffect(() => {
    if (isInView) {
      controls.start("visible");
      slideControls.start("visible");
    } else {
      controls.start("hidden");
      slideControls.start("hidden");
    }
  }, [isInView, controls]);

  return (
    <div
      className="h-[100vh] flex items-center w-[90vw] mr-0 ml-auto text-[48px] mb-[14vh]"
      id="about"
      data-section="about"
    >
      <div className="background-leaf w-[90vw] h-full rounded-bl-[332px] flex">
        <div className="absolute flex flex-col w-[90vw] right-0">
          <motion.div
            ref={ref}
            className="h-full flex items-center justify-center"
          >
            <motion.p
              variants={{
                hidden: { opacity: 0, y: 5 },
                visible: { opacity: 1, y: 0 },
              }}
              initial="hidden"
              animate={controls}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="w-[80%] text-[48px] leading-[70px] py-5 text-justify"
            >
              AN EXPERIENCED{" "}
              <span className="text-[#697565]">CMS DEVELOPER</span> WITH
              EXPERTISE IN BUILDING AND MAINTAINING DYNAMIC WEB PAGES ON
              SITECORE. ALSO A{" "}
              <span className="text-[#697565]">FRONTEND DEVELOPER</span> ON THIS
              SIDE WITH PASSION IN BUILDING AND DESIGNING PAGES USING
              JAVASCRIPT. A MANGA COLLECTOR AND A TENNIS ENTHUSIAST OUTSIDE THE
              OFFICE.
            </motion.p>
            <motion.div
              variants={{
                hidden: { left: 0 },
                visible: { left: "100%" },
              }}
              initial="hidden"
              animate={slideControls}
              transition={{ duration: 0.5, ease: "easeIn" }}
              style={{
                position: "absolute",
                top: 4,
                bottom: 4,
                left: 0,
                right: 0,
                background: "var(--foreground)",
                zIndex: 1,
              }}
            />
          </motion.div>
          <div className="left-0 w-[90vw] flex items-center justify-center text-[#1E201E]">
            <div className="ticker-container overflow-hidden">
              <Ticker duration={20}>
                {languages.map((item, index) => (
                  <div
                    key={index}
                    style={{
                      marginLeft: "50px",
                      alignItems: "center",
                      display: "flex",
                      justifyContent: "center",
                      fontSize: "48px",
                    }}
                  >
                    <img
                      src={languageLogo[item]}
                      alt={`${item} logo`}
                      style={{
                        height: "100px",
                        padding: "20px",
                        marginRight: "10px",
                      }}
                    />
                    {item}
                  </div>
                ))}
              </Ticker>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default about;
