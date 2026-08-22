"use client";

import { motion } from "framer-motion";
import { site } from "@/data/site";

export function Skills() {
  return (
    <section id="skills" className="mx-auto max-w-6xl px-6 py-28">
      <p className="font-mono text-xs tracking-[0.3em] text-accent-cyan">SKILLS</p>
      <h2 className="mt-4 text-3xl font-bold text-foreground">기술 스택</h2>

      <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {site.skills.map((group, i) => (
          <motion.div
            key={group.category}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45, delay: i * 0.06 }}
            className="card p-6"
          >
            <h3 className="text-sm font-semibold text-accent-violet">{group.category}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-white/10 px-3 py-1 text-xs text-foreground-dim"
                >
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
