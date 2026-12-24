"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import { SITE } from "@/data/site";
import { BlurFade } from "./blur-fade";

export function HeroScreen() {
  const sectionRef = useRef<HTMLElement>(null);
  const [showCue, setShowCue] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.65], [0, -72]);
  const scale = useTransform(scrollYProgress, [0, 0.65], [1, 0.94]);

  const jumpToBento = useCallback(() => {
    const bento = document.getElementById("bento");
    if (!bento) return;
    setShowCue(false);
    window.scrollTo({
      top: Math.max(0, bento.offsetTop - 24),
      behavior: "smooth",
    });
  }, []);

  useEffect(() => {
    const cueTimer = window.setTimeout(() => {
      if (window.scrollY < 20) {
        setShowCue(true);
      }
    }, 5000);

    const onScroll = () => {
      if (window.scrollY >= 20) {
        setShowCue(false);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(cueTimer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Introduction"
      className="relative flex min-h-[100svh] flex-col items-center justify-center px-4 text-center"
    >
      <motion.div
        style={{ opacity, y, scale }}
        className="space-y-4 will-change-transform"
      >
        <BlurFade delay={0.08} yOffset={12} duration={0.6} inView={false}>
          <h1 className="font-serif text-6xl font-normal tracking-tight text-[var(--text-primary)] sm:text-8xl">
            {SITE.name}
          </h1>
        </BlurFade>

        <BlurFade delay={0.2} yOffset={10} duration={0.55} inView={false}>
          <p className="font-mono text-xs font-medium tracking-wide text-[var(--accent-soft-text)] sm:text-sm">
            {SITE.subtitle}
          </p>
        </BlurFade>
      </motion.div>

      <AnimatePresence>
        {showCue && (
          <motion.button
            type="button"
            onClick={jumpToBento}
            aria-label="Scroll to overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-14 flex cursor-pointer flex-col items-center gap-2 font-mono text-[11px] tracking-widest uppercase text-[var(--text-muted)] transition-colors hover:text-[var(--accent-soft-text)]"
          >
            <span>scroll</span>
            <motion.span
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <ArrowDown className="h-3.5 w-3.5 text-[var(--accent)]" />
            </motion.span>
          </motion.button>
        )}
      </AnimatePresence>
    </section>
  );
}
