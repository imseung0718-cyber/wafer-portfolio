import { site } from "@/data/site";

export function Footer() {
  return (
    <footer className="border-t border-white/5 px-6 py-8 text-center font-mono text-xs text-foreground-dim">
      © {new Date().getFullYear()} {site.name}. Built with Next.js & Three.js.
    </footer>
  );
}
