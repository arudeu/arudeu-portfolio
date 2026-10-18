"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FaArrowUpRightFromSquare, FaGithub } from "react-icons/fa6";
import type { Project } from "@/lib/projects";
import SectionHeading from "./SectionHeading";

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 40, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      whileHover="hover"
      className={`glass group relative flex flex-col overflow-hidden rounded-3xl transition-colors hover:border-accent ${
        project.featured ? "md:col-span-2" : ""
      }`}
    >
      <div className="relative h-60 overflow-hidden bg-linear-to-br from-accent-dark/60 to-background md:h-64">
        {project.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <motion.img
            src={project.image}
            alt={project.title}
            variants={{ hover: { scale: 1.08 } }}
            transition={{ duration: 0.6 }}
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-cover ${project.featured ? "object-center" : "object-top"}`}
          />
        ) : (
          <span className="text-outline absolute inset-0 flex items-center justify-center text-[10rem] leading-none opacity-40">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
        {/* whole screenshot opens the live site */}
        {project.liveUrl && (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${project.title} live site`}
            className="absolute inset-0 z-10"
          />
        )}
        {project.featured && (
          <span className="absolute left-4 top-4 z-20 rounded-full bg-accent px-4 py-1 text-xl uppercase text-background">
            Featured
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-4xl uppercase leading-none">{project.title}</h3>
          {project.year && <span className="text-2xl text-accent">{project.year}</span>}
        </div>
        <p className="text-2xl leading-tight text-foreground/75">{project.description}</p>

        <ul className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-white/20 px-3 py-0.5 text-xl uppercase">
              {tag}
            </li>
          ))}
        </ul>

        {(project.liveUrl || project.repoUrl) && (
          <div className="mt-auto flex items-center gap-5 pt-2 text-2xl uppercase">
            {project.liveUrl && (
              <motion.a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ x: 4 }}
                className="flex items-center gap-2 hover:text-accent"
              >
                Live <FaArrowUpRightFromSquare className="text-lg" />
              </motion.a>
            )}
            {project.repoUrl && (
              <motion.a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ x: 4 }}
                className="flex items-center gap-2 hover:text-accent"
              >
                Code <FaGithub className="text-lg" />
              </motion.a>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}

export default function Projects({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState("All");

  const tags = useMemo(
    () => ["All", ...Array.from(new Set(projects.flatMap((p) => p.tags)))],
    [projects],
  );
  const visible = filter === "All" ? projects : projects.filter((p) => p.tags.includes(filter));

  return (
    <section id="projects" className="relative px-6 py-32 sm:px-12">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="004" label="Projects" title="Selected work" />

        {projects.length === 0 ? (
          <p className="glass rounded-3xl p-8 text-3xl">
            No projects yet. Add some to <code>data/projects.json</code> or POST to{" "}
            <code>/api/projects</code>.
          </p>
        ) : (
          <>
            <div className="mb-10 flex flex-wrap gap-3">
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setFilter(tag)}
                  aria-pressed={filter === tag}
                  className={`relative isolate rounded-full border px-5 py-1 text-2xl uppercase transition-colors ${
                    filter === tag ? "border-foreground" : "border-white/25 hover:border-accent"
                  }`}
                >
                  {filter === tag && (
                    <motion.span
                      layoutId="filter-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-foreground"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className={filter === tag ? "text-background" : "hover:text-accent"}>
                    {tag}
                  </span>
                </button>
              ))}
            </div>

            <motion.div layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {visible.map((project, i) => (
                  <ProjectCard key={project.id} project={project} index={i} />
                ))}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
}
