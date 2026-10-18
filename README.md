# Aldous Conde — Portfolio

Next.js 16 · Tailwind 4 · [motion.dev](https://motion.dev) · [ShaderGradient](https://github.com/ruucm/shadergradient)

## Run

```bash
npm install
npm run dev
```

## Palette (color-hex #1045638)

`#111823` background · `#ff4654` accent · `#ba3a46` accent dark · `#ffffff` text

## Font

Tungsten Bold is a commercial font, so it isn't bundled. Put your licensed files in
`public/fonts/` as `Tungsten-Bold.woff2` (and optionally `.woff` / `.otf`).
Until then the site falls back to Bayon.

## Adding projects

**Option 1 — edit `data/projects.json`** (works everywhere, redeploy to publish):

```json
{
  "id": "my-project",
  "title": "My Project",
  "description": "What it is.",
  "tags": ["React", "Sitecore"],
  "year": "2026",
  "image": "/projects/my-project.png",
  "liveUrl": "https://…",
  "repoUrl": "https://github.com/…",
  "featured": false
}
```
Only `id`, `title`, `description`, `tags` are required. Put images in `public/projects/`.

**Option 2 — API** (`/api/projects`). Copy `env.example` to `.env.local` and set `ADMIN_TOKEN`.

```bash
# list (public)
curl http://localhost:3000/api/projects

# add
curl -X POST http://localhost:3000/api/projects \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"My Project","description":"What it is.","tags":["React"]}'

# remove
curl -X DELETE "http://localhost:3000/api/projects?id=my-project" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```
POST/DELETE write to `data/projects.json`, so they work locally or on a server with a writable disk,
but not on read-only serverless hosts such as Vercel. There, edit the JSON in git instead.

## Skill pentagon

The "Skills" section draws a radar shape (5 corners by default) that grows in with motion.dev.
Data lives in `data/skills.json`; `value` is 0–100, `note` is optional. 3–8 skills work; 5 gives a pentagon.

```json
[{ "id": "react", "label": "React", "value": 84, "note": "Optional line under the label." }]
```

Or use the API (same `ADMIN_TOKEN` as projects):

```bash
# read (public)
curl http://localhost:3000/api/skills

# change one value
curl -X PATCH http://localhost:3000/api/skills \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H "Content-Type: application/json" \
  -d '{"id":"react","value":92}'

# replace all of them
curl -X PUT http://localhost:3000/api/skills \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H "Content-Type: application/json" \
  -d '{"skills":[{"label":"React","value":90},{"label":"Sitecore","value":88},{"label":"Node.js","value":70},{"label":"UI Design","value":76},{"label":"JavaScript","value":92}]}'
```
Like projects, writes need a writable disk (not Vercel); there, edit the JSON in git.

## Particles

`components/ParticleField.tsx` draws the drifting dots, links and diagonal streaks behind everything
(tweak `LINK_DISTANCE`, the particle `count` and the streak count at the top of the file).
It reacts to the cursor and shows a still frame when the visitor prefers reduced motion.

## Other content

Name, bio, socials, email and the tech-stack ticker live in `data/site.json`.
Set `"email"` to show a mailto button in the Contact section.

## Logos and favicon

Stack logos in `public/logo/*.svg` come from Simple Icons (CC0), filled with each brand colour.
Add your own by dropping an `.svg` in `public/logo/` and listing it under `stack` in `data/site.json`.
The favicon is `app/icon.svg` (plus `favicon.ico` and `apple-icon.png`, rendered from the same design).

## 3D portrait

`components/HeroPortrait3D.tsx` (three.js) turns `public/images/hero-img.png` into a depth relief using
`public/images/hero-depth.png` (white = closer). It tilts with the cursor, adds a neon edge light,
orbit rings and floating dust. The flat image shows while it loads and is the fallback without WebGL
or with reduced motion.
To swap the photo, replace both images with the same framing; tweak `uDisp` (relief depth) in the component.

## Content

Everything on the page comes from JSON: `data/site.json` (name, tagline, about, email, location, experience, education,
stack logos, `resume` path), `data/projects.json` and `data/skills.json`.
The resume PDF lives at `public/Marc_Aldous_Conde_-_Resume.pdf`; replace the file (same name) to update the download buttons.
