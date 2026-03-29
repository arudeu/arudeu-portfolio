import React from "react";
import { FaGithub } from "react-icons/fa6";
import { FaInstagram } from "react-icons/fa";
import { FaLinkedin } from "react-icons/fa";
import { motion, AnimationGeneratorType } from "motion/react";

const heroSection = () => {
  return (
    <div
      className="flex items-center mt-[37vh] w-[90vw] mr-0 ml-auto text-[48px]"
      id="home"
      data-section="home"
    >
      {/* min-h-[79.1vh]*/}
      <div
        className="background-leaf w-[90vw] h-full rounded-tl-[332px] 
      min-h-[79.1vh]
      "
      >
        <div className="social-links w-[45vw] flex flex-col space-y-10 items-center justify-center mt-[10vh] p-5 z-10">
          {/* GitHub Link */}
          <motion.a
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            href="https://github.com/arudeu"
            target="_blank"
            rel="noopener noreferrer"
            className="icons text-[120px] text-white hover:cursor-pointer transition-colors duration-300"
          >
            <FaGithub />
          </motion.a>
          {/* Instagram Link */}
          <motion.a
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            href="https://www.instagram.com/arudeu"
            target="_blank"
            rel="noopener noreferrer"
            className="icons text-[120px] text-white hover:cursor-pointer transition-colors duration-300"
          >
            <FaInstagram />
          </motion.a>
          {/* LinkedIn Link */}
          <motion.a
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeIn" }}
            href="https://www.linkedin.com/in/marcaldousconde"
            target="_blank"
            rel="noopener noreferrer"
            className="icons text-[120px] text-white hover:cursor-pointer transition-colors duration-300"
          >
            <FaLinkedin />
          </motion.a>
        </div>
        <motion.img
          src="/images/hero-img.png"
          alt=""
          className="hero-image right-[15vh] mt-[16vh] h-[100vh] z-10"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 1,
            ease: "easeInOut",
          }}
        />
      </div>
    </div>
  );
};

export default heroSection;
