import site from "@/data/site.json";

export type SiteConfig = {
  name: string;
  role: string;
  /** "{years}" is replaced with the current years of experience */
  tagline: string;
  /** "{years}" is replaced with the current years of experience */
  about: { text: string; accent?: boolean }[];
  email: string;
  socials: { github?: string; instagram?: string; linkedin?: string };
  stack: { name: string; logo: string }[];
  location?: string;
  /** path of the PDF in /public */
  resume?: string;
  /** "YYYY-MM" of your first CMS job. Drives the "{years}+" text so it updates itself. */
  careerStart?: string;
  experience: { role: string; company: string; place?: string; period: string; points: string[] }[];
  education: { title: string; school: string; period: string }[];
};

const raw = site as SiteConfig;

/** Whole years since `careerStart` (April 2022 -> 4 until April 2027, then 5). */
export function yearsOfExperience(now: Date = new Date()): number {
  if (!raw.careerStart) return 0;
  const [y, m] = raw.careerStart.split("-").map(Number);
  let years = now.getFullYear() - y;
  if (now.getMonth() + 1 < m) years -= 1;
  return Math.max(0, years);
}

const fill = (text: string) => text.replaceAll("{years}", String(yearsOfExperience()));

export const siteConfig: SiteConfig = {
  ...raw,
  tagline: fill(raw.tagline),
  about: raw.about.map((seg) => ({ ...seg, text: fill(seg.text) })),
};
