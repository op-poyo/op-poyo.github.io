"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import { SITE } from "@/data/site";
import { BlurFade } from "./blur-fade";

export function HeroScreen() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.65], [0, -72]);
  const scale = useTransform(scrollYProgress, [0, 0.65], [1, 0.94]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.18], [1, 0]);

  return (
    <section
      ref={sectionRef}
      aria-label="Introduction"
      className="relative flex min-h-screen flex-col items-center justify-center px-4 text-center"
    >
      <motion.div
        style={{ opacity, y, scale }}
        className="space-y-4 will-change-transform"
      >
        <BlurFade delay={0.08} yOffset={12} duration={0.6} inView={false}>
          <h1 className="text-5xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-7xl">
            {SITE.name}
          </h1>
        </BlurFade>

        <BlurFade delay={0.2} yOffset={10} duration={0.55} inView={false}>
          <p className="font-mono text-xs font-medium tracking-wide text-[var(--accent-soft-text)] sm:text-sm">
            {SITE.subtitle}
          </p>
        </BlurFade>
      </motion.div>

      <motion.a
        href="#bento"
        aria-label="Scroll to overview"
        style={{ opacity: cueOpacity }}
        className="absolute bottom-24 flex flex-col items-center gap-2 font-mono text-[11px] tracking-widest uppercase text-[var(--text-muted)] transition-colors hover:text-[var(--accent-soft-text)]"
      >
        <span>scroll</span>
        <motion.span
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown className="h-3.5 w-3.5 text-[var(--accent)]" />
        </motion.span>
      </motion.a>
    </section>
  );
}
