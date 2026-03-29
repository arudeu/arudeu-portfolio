"use client";

import Image from "next/image";
import borderPage from "@/components/borderPage";
import navigationBar from "@/components/navigationBar";
import heroSection from "@/components/heroSection";
import PageNumber from "@/components/pageNumber";
import about from "@/components/about";
import projects from "@/components/projects";

export default function Home() {
  return (
    <div>
      {/* {borderPage()} */}
      {navigationBar()}
      <PageNumber />
      {heroSection()}
      {about()}
      {projects()}
    </div>
  );
}
