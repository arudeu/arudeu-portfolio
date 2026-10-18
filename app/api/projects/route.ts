import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getProjects, saveProjects, slugify, type Project } from "@/lib/projects";

export const dynamic = "force-dynamic";

function authorized(req: Request): boolean {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return false;
  return req.headers.get("authorization") === `Bearer ${token}`;
}

function clean(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

// GET /api/projects  -> public list
export async function GET() {
  return NextResponse.json(await getProjects());
}

// POST /api/projects -> add a project (requires Authorization: Bearer <ADMIN_TOKEN>)
export async function POST(req: Request) {
  if (!process.env.ADMIN_TOKEN) {
    return NextResponse.json(
      { error: "ADMIN_TOKEN is not set on the server." },
      { status: 500 },
    );
  }
  if (!authorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const title = clean(body.title);
  const description = clean(body.description);
  if (!title || !description) {
    return NextResponse.json(
      { error: "`title` and `description` are required" },
      { status: 400 },
    );
  }

  const tags = Array.isArray(body.tags)
    ? body.tags.filter((t): t is string => typeof t === "string" && !!t.trim()).map((t) => t.trim())
    : [];

  const projects = await getProjects();
  const baseId = clean(body.id) ?? slugify(title);
  let id = baseId;
  let n = 2;
  while (projects.some((p) => p.id === id)) id = `${baseId}-${n++}`;

  const project: Project = {
    id,
    title,
    description,
    tags,
    year: clean(body.year),
    image: clean(body.image),
    liveUrl: clean(body.liveUrl),
    repoUrl: clean(body.repoUrl),
    featured: body.featured === true,
  };

  try {
    await saveProjects([project, ...projects]);
  } catch {
    return NextResponse.json(
      {
        error:
          "Could not write data/projects.json (read-only filesystem?). Edit the file in your repo instead.",
      },
      { status: 500 },
    );
  }

  revalidatePath("/");
  return NextResponse.json(project, { status: 201 });
}

// DELETE /api/projects?id=<id> -> remove a project (requires the same token)
export async function DELETE(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "`id` is required" }, { status: 400 });

  const projects = await getProjects();
  const next = projects.filter((p) => p.id !== id);
  if (next.length === projects.length) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    await saveProjects(next);
  } catch {
    return NextResponse.json({ error: "Could not write data/projects.json" }, { status: 500 });
  }
  revalidatePath("/");
  return NextResponse.json({ deleted: id });
}
