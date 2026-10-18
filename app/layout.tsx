import type { Metadata, Viewport } from "next";
import { Bayon } from "next/font/google";
import "./globals.css";

// Fallback display face used until /public/fonts/Tungsten-Bold.* is added.
const bayon = Bayon({
  variable: "--font-bayon",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Aldous Conde - CMS Developer",
  description:
    "Portfolio of Marc Aldous Conde, a Sitecore CMS developer and full-stack JavaScript developer based in Cavite, Philippines.",
};

export const viewport: Viewport = {
  themeColor: "#111823",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bayon.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
