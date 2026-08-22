"use client";

import dynamic from "next/dynamic";
import { site } from "@/data/site";

const WaferCanvas = dynamic(
  () => import("@/components/three/WaferCanvas").then((mod) => mod.WaferCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center text-sm text-foreground-dim">
        웨이퍼 로딩 중...
      </div>
    ),
  }
);

function handleSelectProject(id: string) {
  const el = document.getElementById(`project-${id}`);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.classList.add("ring-2", "ring-accent-cyan");
  setTimeout(() => el.classList.remove("ring-2", "ring-accent-cyan"), 1600);
}

export function Hero() {
  return (
    <section id="top" className="relative flex min-h-screen flex-col overflow-hidden pt-20">
      <div className="absolute inset-0">
        <WaferCanvas onSelectProject={handleSelectProject} />
      </div>

      <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-6 pb-16">
        <div className="max-w-xl">
          <p className="font-mono text-xs tracking-[0.3em] text-accent-cyan">
            ELECTRONICS ENGINEERING
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight text-foreground text-glow-cyan sm:text-6xl">
            {site.tagline}
          </h1>
          <p className="mt-6 max-w-md text-foreground-dim">
            {site.role} · 회로부터 실리콘까지. 웨이퍼 위 노란 다이를 클릭하면 프로젝트로 이동합니다.
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-3 font-mono text-xs text-foreground-dim">
          <span className="h-2 w-2 animate-pulse rounded-full bg-accent-amber" />
          클릭 가능한 다이 = 프로젝트 · 드래그로 회전
        </div>
      </div>
    </section>
  );
}
