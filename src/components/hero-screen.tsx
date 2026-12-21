"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import { SITE } from "@/data/site";
import { BlurFade } from "./blur-fade";

export function HeroScreen() {
  const sectionRef = useRef<HTMLElement>(null);
  const jumpingRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);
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
    if (!bento || jumpingRef.current) return;
    jumpingRef.current = true;
    setShowCue(false);
    bento.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => {
      jumpingRef.current = false;
    }, 850);
  }, []);

  const jumpToTop = useCallback(() => {
    if (jumpingRef.current) return;
    jumpingRef.current = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(() => {
      jumpingRef.current = false;
    }, 850);
  }, []);

  useEffect(() => {
    // Show scroll cue only after 5 seconds if the visitor is still on the start screen
    const timer = window.setTimeout(() => {
      if (window.scrollY < 20) {
        setShowCue(true);
      }
    }, 5000);

    const getBentoTop = () => {
      const bento = document.getElementById("bento");
      return bento ? bento.offsetTop : window.innerHeight;
    };

    const onScroll = () => {
      if (window.scrollY >= 20) {
        setShowCue(false);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (jumpingRef.current) {
        e.preventDefault();
        return;
      }
      const bentoTop = getBentoTop();
      // Snap down from start screen to bento
      if (window.scrollY < window.innerHeight * 0.25 && e.deltaY > 8) {
        e.preventDefault();
        jumpToBento();
        return;
      }
      // Snap up from top of bento (or transition zone) back to start screen
      if (window.scrollY > 20 && window.scrollY <= bentoTop + 40 && e.deltaY < -8) {
        e.preventDefault();
        jumpToTop();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null || jumpingRef.current) return;
      const dy =
        touchStartYRef.current -
        (e.touches[0]?.clientY ?? touchStartYRef.current);
      const bentoTop = getBentoTop();

      if (window.scrollY < window.innerHeight * 0.25 && dy > 28) {
        touchStartYRef.current = null;
        e.preventDefault();
        jumpToBento();
        return;
      }
      if (window.scrollY > 20 && window.scrollY <= bentoTop + 40 && dy < -28) {
        touchStartYRef.current = null;
        e.preventDefault();
        jumpToTop();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const bentoTop = getBentoTop();
      if (
        window.scrollY < window.innerHeight * 0.25 &&
        (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ")
      ) {
        e.preventDefault();
        jumpToBento();
        return;
      }
      if (
        window.scrollY > 20 &&
        window.scrollY <= bentoTop + 40 &&
        (e.key === "ArrowUp" || e.key === "PageUp")
      ) {
        e.preventDefault();
        jumpToTop();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [jumpToBento, jumpToTop]);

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
