"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import { SITE } from "@/data/site";
import { BlurFade } from "./blur-fade";

export function HeroScreen() {
  const sectionRef = useRef<HTMLElement>(null);
  const jumpingRef = useRef(false);
  const lastScrollYRef = useRef(0);
  const scrollDirRef = useRef<"down" | "up">("down");
  const settleTimerRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const touchStartScrollYRef = useRef<number>(0);
  const [showCue, setShowCue] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.65], [0, -72]);
  const scale = useTransform(scrollYProgress, [0, 0.65], [1, 0.94]);

  const getBentoTargetY = useCallback(() => {
    const bento = document.getElementById("bento");
    if (!bento) return window.innerHeight;
    return Math.max(0, bento.offsetTop - 24);
  }, []);

  const jumpToBento = useCallback(() => {
    if (jumpingRef.current) return;
    jumpingRef.current = true;
    setShowCue(false);
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    window.scrollTo({ top: getBentoTargetY(), behavior: "smooth" });
    window.setTimeout(() => {
      jumpingRef.current = false;
    }, 800);
  }, [getBentoTargetY]);

  const jumpToTop = useCallback(() => {
    if (jumpingRef.current) return;
    jumpingRef.current = true;
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(() => {
      jumpingRef.current = false;
    }, 800);
  }, []);

  useEffect(() => {
    // Show scroll cue only after 5 seconds if the visitor is still on the start screen
    const cueTimer = window.setTimeout(() => {
      if (window.scrollY < 20) {
        setShowCue(true);
      }
    }, 5000);

    const settleInZone = () => {
      if (jumpingRef.current) return;
      const yNow = window.scrollY;
      const bentoTop = getBentoTargetY();
      if (yNow <= 12 || yNow >= bentoTop - 12) return;

      // Never leave mobile momentum scroll stranded between the title and bento grid
      if (scrollDirRef.current === "down") {
        if (yNow > bentoTop * 0.12) {
          jumpToBento();
        } else {
          jumpToTop();
        }
      } else {
        if (yNow < bentoTop * 0.88) {
          jumpToTop();
        } else {
          jumpToBento();
        }
      }
    };

    const onScroll = () => {
      const yNow = window.scrollY;
      if (yNow > lastScrollYRef.current + 1) {
        scrollDirRef.current = "down";
      } else if (yNow < lastScrollYRef.current - 1) {
        scrollDirRef.current = "up";
      }
      lastScrollYRef.current = yNow;

      if (yNow >= 20) {
        setShowCue(false);
      }

      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
      settleTimerRef.current = window.setTimeout(settleInZone, 140);
    };

    const onWheel = (e: WheelEvent) => {
      if (jumpingRef.current) {
        e.preventDefault();
        return;
      }
      const bentoTop = getBentoTargetY();
      if (window.scrollY < bentoTop * 0.25 && e.deltaY > 8) {
        e.preventDefault();
        jumpToBento();
        return;
      }
      if (window.scrollY > 20 && window.scrollY <= bentoTop + 48 && e.deltaY < -8) {
        e.preventDefault();
        jumpToTop();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
      touchStartScrollYRef.current = window.scrollY;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartYRef.current === null || jumpingRef.current) return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
      const dy = touchStartYRef.current - endY;
      const startScrollY = touchStartScrollYRef.current;
      const bentoTop = getBentoTargetY();
      touchStartYRef.current = null;

      // Swiped up from the title screen -> snap straight down to bento
      if (startScrollY < bentoTop * 0.25 && dy > 24) {
        jumpToBento();
        return;
      }
      // Swiped down from the top of bento (or transition zone) -> snap straight up to title
      if (startScrollY > 20 && startScrollY <= bentoTop + 60 && dy < -24) {
        jumpToTop();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const bentoTop = getBentoTargetY();
      if (
        window.scrollY < bentoTop * 0.25 &&
        (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ")
      ) {
        e.preventDefault();
        jumpToBento();
        return;
      }
      if (
        window.scrollY > 20 &&
        window.scrollY <= bentoTop + 48 &&
        (e.key === "ArrowUp" || e.key === "PageUp")
      ) {
        e.preventDefault();
        jumpToTop();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(cueTimer);
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [getBentoTargetY, jumpToBento, jumpToTop]);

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
