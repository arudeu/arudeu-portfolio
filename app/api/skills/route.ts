import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  MAX_SKILLS,
  MIN_SKILLS,
  getSkills,
  normalizeSkill,
  normalizeSkills,
  saveSkills,
} from "@/lib/skills";

export const dynamic = "force-dynamic";

function check(req: Request): NextResponse | null {
  const token = process.env.ADMIN_TOKEN;
  if (!token) {
    return NextResponse.json({ error: "ADMIN_TOKEN is not set on the server." }, { status: 500 });
  }
  if (req.headers.get("authorization") !== `Bearer ${token}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}

async function readBody(req: Request): Promise<unknown | undefined> {
  try {
    return await req.json();
  } catch {
    return undefined;
  }
}

async function persist(skills: Awaited<ReturnType<typeof getSkills>>) {
  try {
    await saveSkills(skills);
  } catch {
    return NextResponse.json(
      {
        error:
          "Could not write data/skills.json (read-only filesystem?). Edit the file in your repo instead.",
      },
      { status: 500 },
    );
  }
  revalidatePath("/");
  return null;
}

// GET /api/skills -> public list
export async function GET() {
  return NextResponse.json(await getSkills());
}

// PUT /api/skills -> replace the whole list. Body: [ ...skills ] or { "skills": [ ...skills ] }
export async function PUT(req: Request) {
  const denied = check(req);
  if (denied) return denied;

  const body = await readBody(req);
  if (body === undefined) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const list = Array.isArray(body) ? body : (body as { skills?: unknown })?.skills;
  const skills = normalizeSkills(list);
  if (skills.length < MIN_SKILLS) {
    return NextResponse.json(
      {
        error: `Send ${MIN_SKILLS}–${MAX_SKILLS} skills, each with a \`label\` and a numeric \`value\` (0–100).`,
      },
      { status: 400 },
    );
  }

  const failed = await persist(skills);
  if (failed) return failed;
  return NextResponse.json(skills);
}

// PATCH /api/skills -> change some skills by id.
// Body: { "id": "react", "value": 90 }  or  { "skills": [ { "id": "react", "value": 90 }, ... ] }
export async function PATCH(req: Request) {
  const denied = check(req);
  if (denied) return denied;

  const body = await readBody(req);
  if (body === undefined || body === null || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const updates: unknown[] = Array.isArray((body as { skills?: unknown }).skills)
    ? ((body as { skills: unknown[] }).skills)
    : [body];

  const skills = await getSkills();
  const missing: string[] = [];

  for (const update of updates) {
    const u = (update ?? {}) as Record<string, unknown>;
    const id = typeof u.id === "string" ? u.id : "";
    const index = skills.findIndex((s) => s.id === id);
    if (index === -1) {
      missing.push(id || "(no id)");
      continue;
    }
    const merged = normalizeSkill({ ...skills[index], ...u, id });
    if (!merged) {
      return NextResponse.json(
        { error: `Invalid update for "${id}". \`value\` must be a number from 0 to 100.` },
        { status: 400 },
      );
    }
    skills[index] = merged;
  }

  if (missing.length) {
    return NextResponse.json({ error: `Not found: ${missing.join(", ")}` }, { status: 404 });
  }

  const failed = await persist(skills);
  if (failed) return failed;
  return NextResponse.json(skills);
}
