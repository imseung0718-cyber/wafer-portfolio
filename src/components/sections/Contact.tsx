"use client";

import { motion } from "framer-motion";
import { site } from "@/data/site";

export function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-6xl px-6 py-28">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
        className="card flex flex-col items-start gap-6 p-10 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p className="font-mono text-xs tracking-[0.3em] text-accent-cyan">CONTACT</p>
          <h2 className="mt-4 text-3xl font-bold text-foreground">함께 이야기해요</h2>
          <p className="mt-3 text-foreground-dim">새로운 프로젝트나 협업 제안, 언제든 환영합니다.</p>
        </div>
        {/* 주소를 그대로 적어두면 크롤러가 긁어가므로 버튼으로만 노출한다. */}
        <div className="flex flex-col items-start gap-3 font-mono text-sm">
          <a
            href={`mailto:${site.email}`}
            className="rounded-full border border-accent-cyan/40 px-5 py-2 text-accent-cyan transition-colors hover:bg-accent-cyan/10"
          >
            이메일 보내기 →
          </a>
          {site.github && (
            <a
              href={site.github}
              target="_blank"
              rel="noreferrer"
              className="px-5 text-foreground-dim hover:text-accent-cyan"
            >
              GitHub ↗
            </a>
          )}
        </div>
      </motion.div>
    </section>
  );
}
