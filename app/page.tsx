"use client";

import Image from "next/image";
import navigationBar from "@/components/navigationBar";
import heroSection from "@/components/heroSection";

export default function Home() {
  return (
    <div>
      {navigationBar()}
      {heroSection()}
    </div>
  );
}
