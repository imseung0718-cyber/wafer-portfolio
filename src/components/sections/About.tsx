"use client";

import { motion } from "framer-motion";
import { site } from "@/data/site";

export function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-6 py-28">
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
        className="font-mono text-xs tracking-[0.3em] text-accent-cyan"
      >
        ABOUT
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mt-4 max-w-3xl space-y-4 text-lg text-foreground-dim"
      >
        {site.about.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </motion.div>
    </section>
  );
}
