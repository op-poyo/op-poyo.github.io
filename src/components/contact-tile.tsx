"use client";

import { useCallback, useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, Download } from "lucide-react";
import { GitHubIcon } from "@/components/icons";
import { EmailAction } from "@/components/email-action";
import { SITE } from "@/data/site";

const LINKS = [
  { label: "GitHub", href: SITE.socials.github },
  { label: "LinkedIn", href: SITE.socials.linkedin },
];

export function ContactTile() {
  const sectionRef = useRef<HTMLElement>(null);
  const jumpingRef = useRef(false);
  const lastScrollYRef = useRef(0);
  const scrollDirRef = useRef<"down" | "up">("down");
  const settleTimerRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const touchStartScrollYRef = useRef<number>(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.85], [0, 1]);
  const y = useTransform(scrollYProgress, [0, 0.85], [64, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.85], [0.95, 1]);

  const getBounds = useCallback(() => {
    const bento = document.getElementById("bento");
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const bentoEndY = bento
      ? Math.max(0, bento.offsetTop + bento.offsetHeight - window.innerHeight + 32)
      : Math.max(0, maxScroll - window.innerHeight);
    return { bentoEndY, contactTargetY: maxScroll };
  }, []);

  const jumpTo = useCallback((top: number) => {
    if (jumpingRef.current) return;
    jumpingRef.current = true;
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    window.scrollTo({ top, behavior: "smooth" });
    window.setTimeout(() => {
      jumpingRef.current = false;
    }, 800);
  }, []);

  useEffect(() => {
    const settleInZone = () => {
      if (jumpingRef.current) return;
      const yNow = window.scrollY;
      const { bentoEndY, contactTargetY } = getBounds();
      const zoneSpan = contactTargetY - bentoEndY;
      if (zoneSpan < 80) return;
      if (yNow <= bentoEndY + 12 || yNow >= contactTargetY - 12) return;

      const progress = (yNow - bentoEndY) / zoneSpan;
      if (scrollDirRef.current === "down") {
        jumpTo(progress > 0.14 ? contactTargetY : bentoEndY);
      } else {
        jumpTo(progress < 0.86 ? bentoEndY : contactTargetY);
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
      const { bentoEndY, contactTargetY } = getBounds();
      if (contactTargetY - bentoEndY < 80) return;

      // At bottom of bento scrolling down -> snap straight to contact
      if (
        window.scrollY >= bentoEndY - 36 &&
        window.scrollY < contactTargetY - 24 &&
        e.deltaY > 8
      ) {
        e.preventDefault();
        jumpTo(contactTargetY);
        return;
      }

      // At contact scrolling up -> snap straight back to bottom of bento
      if (window.scrollY >= contactTargetY - 60 && e.deltaY < -8) {
        e.preventDefault();
        jumpTo(bentoEndY);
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
      touchStartYRef.current = null;

      const { bentoEndY, contactTargetY } = getBounds();
      if (contactTargetY - bentoEndY < 80) return;

      if (
        startScrollY >= bentoEndY - 48 &&
        startScrollY < contactTargetY - 24 &&
        dy > 24
      ) {
        jumpTo(contactTargetY);
        return;
      }

      if (startScrollY >= contactTargetY - 72 && dy < -24) {
        jumpTo(bentoEndY);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const { bentoEndY, contactTargetY } = getBounds();
      if (contactTargetY - bentoEndY < 80) return;

      if (
        window.scrollY >= bentoEndY - 36 &&
        window.scrollY < contactTargetY - 24 &&
        (e.key === "ArrowDown" || e.key === "PageDown")
      ) {
        e.preventDefault();
        jumpTo(contactTargetY);
        return;
      }

      if (
        window.scrollY >= contactTargetY - 60 &&
        (e.key === "ArrowUp" || e.key === "PageUp")
      ) {
        e.preventDefault();
        jumpTo(bentoEndY);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [getBounds, jumpTo]);

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-label="Contact"
      className="flex min-h-[82svh] flex-col items-center justify-center py-24 text-center"
    >
      <motion.div
        style={{ opacity, y, scale }}
        className="w-full max-w-xl space-y-6 rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)]/90 px-6 py-12 shadow-[0_2px_20px_rgba(42,34,29,0.05)] backdrop-blur-md will-change-transform sm:px-10 sm:py-14"
      >
        <div className="space-y-3">
          <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-soft-text)]">
            Get in touch
          </span>
          <h2 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Let&apos;s connect &amp; build.
          </h2>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Always happy to chat about ML, game AI, interesting tools, or opportunities.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3 pt-1">
          <EmailAction variant="prominent" />

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="group/link inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-page)]/70 px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
              >
                {link.label === "GitHub" && (
                  <GitHubIcon className="h-3.5 w-3.5 text-[var(--bronze)]" />
                )}
                <span>{link.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--bronze)] transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 group-hover/link:text-[var(--accent)]" />
              </a>
            ))}
            <a
              href={SITE.cvUrl}
              download
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-page)]/70 px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
            >
              <Download className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>CV (PDF)</span>
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
