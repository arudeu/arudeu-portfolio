import type { Metadata } from "next";
import { Bayon } from "next/font/google";
import "./globals.css";

const bayon = Bayon({
  variable: "--font-bayon",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Aldous Conde - Web Developer",
  description: "Portfolio website for Aldous Conde, a web developer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bayon.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
