"use client";

import { motion } from "framer-motion";
import { projects } from "@/data/projects";

export function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-6xl px-6 py-28">
      <p className="font-mono text-xs tracking-[0.3em] text-accent-cyan">PROJECTS</p>
      <h2 className="mt-4 text-3xl font-bold text-foreground">프로젝트</h2>
      <p className="mt-3 max-w-xl text-foreground-dim">
        위 웨이퍼에서 노란색으로 빛나는 다이를 클릭하면 해당 프로젝트로 스크롤됩니다.
      </p>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        {projects.map((project, i) => (
          <motion.article
            key={project.id}
            id={`project-${project.id}`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45, delay: (i % 2) * 0.08 }}
            className="card scroll-mt-24 p-6 transition-shadow"
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-lg font-semibold text-foreground">{project.title}</h3>
              <span className="h-2 w-2 shrink-0 translate-y-2 rounded-full bg-accent-amber" />
            </div>
            <p className="mt-1 text-sm text-accent-cyan">{project.summary}</p>
            <p className="mt-4 text-sm leading-relaxed text-foreground-dim">
              {project.description}
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-white/10 px-3 py-1 font-mono text-xs text-foreground-dim"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
