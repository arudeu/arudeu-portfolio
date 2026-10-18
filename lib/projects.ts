import { promises as fs } from "fs";
import path from "path";

export type Project = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  year?: string;
  image?: string; // e.g. "/projects/my-app.png" (put the file in /public/projects)
  liveUrl?: string;
  repoUrl?: string;
  featured?: boolean;
};

const FILE = path.join(process.cwd(), "data", "projects.json");

export async function getProjects(): Promise<Project[]> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    const data = JSON.parse(raw);
    return Array.isArray(data) ? (data as Project[]) : [];
  } catch {
    return [];
  }
}

export async function saveProjects(projects: Project[]): Promise<void> {
  await fs.writeFile(FILE, JSON.stringify(projects, null, 2) + "\n", "utf8");
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
