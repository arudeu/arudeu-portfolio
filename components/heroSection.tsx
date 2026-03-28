import React from "react";

const heroSection = () => {
  return (
    <div
      className="flex items-center mt-[37vh] w-[90vw] mr-0 ml-auto text-[48px]"
      id="home"
    >
      {/* min-h-[62.9vh]*/}
      <div
        className="background-leaf w-[90vw] h-full -z-10 rounded-tl-[332px] 
      min-h-[79.1vh]
      "
      >
        <img
          src="/images/hero-img.png"
          alt=""
          className="hero-image right-[15vh] mt-[16vh] h-[100vh] -z-10"
        />
      </div>
    </div>
  );
};

export default heroSection;
