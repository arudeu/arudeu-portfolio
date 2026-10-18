import { promises as fs } from "fs";
import path from "path";
import { slugify } from "./projects";

export type Skill = {
  id: string;
  label: string;
  /** 0 – 100 */
  value: number;
  note?: string;
};

/** A pentagon has 5 corners. Anything from 3 to 8 still draws a valid shape. */
export const MIN_SKILLS = 3;
export const MAX_SKILLS = 8;

const FILE = path.join(process.cwd(), "data", "skills.json");

/** Turns loose input into a valid Skill, or null if it can't be salvaged. */
export function normalizeSkill(input: unknown): Skill | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;

  const label = typeof raw.label === "string" ? raw.label.trim() : "";
  const value = typeof raw.value === "number" ? raw.value : Number(raw.value);
  if (!label || !Number.isFinite(value)) return null;

  const id =
    typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : slugify(label);
  const note = typeof raw.note === "string" && raw.note.trim() ? raw.note.trim() : undefined;

  return { id, label, value: Math.round(Math.min(100, Math.max(0, value))), note };
}

export function normalizeSkills(input: unknown): Skill[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const out: Skill[] = [];
  for (const item of input) {
    const skill = normalizeSkill(item);
    if (!skill || seen.has(skill.id)) continue;
    seen.add(skill.id);
    out.push(skill);
  }
  return out.slice(0, MAX_SKILLS);
}

export async function getSkills(): Promise<Skill[]> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return normalizeSkills(JSON.parse(raw));
  } catch {
    return [];
  }
}

export async function saveSkills(skills: Skill[]): Promise<void> {
  await fs.writeFile(FILE, JSON.stringify(skills, null, 2) + "\n", "utf8");
}
