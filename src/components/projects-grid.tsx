"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { SITE } from "@/data/site";
import { BentoCard } from "./bento-card";

const HOVER_DELAY_MS = 850;

const QUADRANT_ORIGINS = [
  "0% 0%",
  "100% 0%",
  "0% 100%",
  "100% 100%",
];

export function ProjectsGrid() {
  const [isDesktop, setIsDesktop] = useState(true);
  const [pendingIndex, setPendingIndex] = useState<number | null>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => {
      setIsDesktop(mq.matches);
      clearTimer();
      setPendingIndex(null);
      setExpandedIndex(null);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [clearTimer]);

  const handleCardEnter = useCallback(
    (index: number) => {
      if (!isDesktop || expandedIndex !== null) return;
      clearTimer();
      setPendingIndex(index);
      timerRef.current = window.setTimeout(() => {
        setExpandedIndex(index);
        setPendingIndex(null);
        timerRef.current = null;
      }, HOVER_DELAY_MS);
    },
    [clearTimer, expandedIndex, isDesktop]
  );

  const handleCardLeave = useCallback(() => {
    if (!isDesktop) return;
    clearTimer();
    setPendingIndex(null);
  }, [clearTimer, isDesktop]);

  const handleGridLeave = useCallback(() => {
    if (!isDesktop) return;
    clearTimer();
    setPendingIndex(null);
    setExpandedIndex(null);
  }, [clearTimer, isDesktop]);

  const handleCardClick = useCallback(
    (index: number) => {
      clearTimer();
      setPendingIndex(null);
      setExpandedIndex((prev) => (prev === index ? null : index));
    },
    [clearTimer]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearTimer();
        setPendingIndex(null);
        setExpandedIndex(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimer();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [clearTimer]);

  const activeProject =
    isDesktop && expandedIndex !== null ? SITE.projects[expandedIndex] : null;

  return (
    <section id="projects" aria-label="Selected projects" className="space-y-3 pt-2">
      <div className="flex items-baseline justify-between px-1">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent-soft-text)]">
            Selected Work
          </span>
          <h2 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
            Things I&apos;ve built
          </h2>
        </div>
        <a
          href={SITE.socials.github}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--accent-soft-text)]"
        >
          All repos
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="relative" onMouseLeave={handleGridLeave}>
        <div
          className={`grid grid-cols-1 gap-4 transition-all duration-300 md:grid-cols-2 ${
            isDesktop && expandedIndex !== null
              ? "pointer-events-none opacity-15 blur-[1.5px]"
              : ""
          }`}
        >
          {SITE.projects.map((project, index) => {
            const isCharging =
              isDesktop && pendingIndex === index && expandedIndex === null;
            const isMobileExpanded = !isDesktop && expandedIndex === index;

            return (
              <div
                key={project.title}
                onMouseEnter={() => handleCardEnter(index)}
                onMouseLeave={handleCardLeave}
                onClick={() => handleCardClick(index)}
                className="cursor-pointer"
              >
                <BentoCard
                  className={`flex h-full flex-col justify-between gap-5 transition-transform duration-200 ${
                    isDesktop ? "hover:-translate-y-0.5" : ""
                  } ${isMobileExpanded ? "border-[var(--accent-soft-border)]" : ""}`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-mono text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                        {project.title}
                      </h3>
                      <span className="font-mono text-xs text-[var(--bronze)]">
                        {project.year}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {isMobileExpanded ? project.details : project.summary}
                    </p>

                    <AnimatePresence initial={false}>
                      {isMobileExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <ul className="space-y-2 pt-2">
                            {project.highlights.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2 rounded-lg border border-[var(--border-card)]/75 bg-[var(--bg-page)]/60 px-3 py-2 text-xs leading-relaxed text-[var(--text-secondary)]"
                              >
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-[var(--border-card)]/80 bg-[var(--bg-page)]/65 px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-[var(--border-card)]/70 pt-3 text-xs font-medium">
                      <div className="flex items-center gap-3">
                        {project.repo && (
                          <a
                            href={project.repo}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="group/item inline-flex items-center gap-1 text-[var(--accent-soft-text)] transition-opacity hover:opacity-80"
                          >
                            Source
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5" />
                          </a>
                        )}
                        {project.demo && (
                          <a
                            href={project.demo}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="group/item inline-flex items-center gap-1 text-[var(--bronze)] transition-opacity hover:opacity-80"
                          >
                            Live
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5" />
                          </a>
                        )}
                      </div>
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">
                        {isDesktop
                          ? "hover for details"
                          : isMobileExpanded
                            ? "tap to shrink"
                            : "tap to expand"}
                      </span>
                    </div>
                  </div>

                  {isCharging && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: HOVER_DELAY_MS / 1000, ease: "linear" }}
                      style={{ transformOrigin: "0% 50%" }}
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-[var(--accent)]"
                    />
                  )}
                </BentoCard>
              </div>
            );
          })}
        </div>

        <AnimatePresence>
          {activeProject && expandedIndex !== null && (
            <motion.div
              key={activeProject.title}
              initial={{ opacity: 0, scale: 0.56 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.62 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              style={{
                transformOrigin: QUADRANT_ORIGINS[expandedIndex] ?? "50% 50%",
              }}
              className="absolute inset-0 z-20 hidden md:block"
            >
              <BentoCard className="flex h-full flex-col justify-between gap-6 border-[var(--accent-soft-border)] bg-[var(--bg-card)] p-6 shadow-xl shadow-black/10 sm:p-8 dark:shadow-black/45">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-mono text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                          {activeProject.title}
                        </h3>
                        <span className="rounded-full border border-[var(--bronze)]/40 bg-[var(--bronze)]/10 px-2.5 py-0.5 font-mono text-xs text-[var(--bronze)]">
                          {activeProject.year}
                        </span>
                      </div>
                      <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                        {activeProject.details}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedIndex(null)}
                      aria-label="Close project details"
                      className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-page)]/80 text-[var(--text-muted)] transition-colors hover:border-[var(--accent-soft-border)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
                    {activeProject.highlights.map((item) => (
                      <div
                        key={item}
                        className="flex items-start gap-2.5 rounded-xl border border-[var(--border-card)]/75 bg-[var(--bg-page)]/60 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-card)]/70 pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {activeProject.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[var(--accent-soft-border)]/80 bg-[var(--accent-soft-bg)]/70 px-2.5 py-1 font-mono text-xs text-[var(--accent-soft-text)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2.5">
                    {activeProject.repo && (
                      <a
                        href={activeProject.repo}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-strong)] px-4 py-2 text-xs font-medium text-[#f6f2e9] transition-opacity hover:opacity-90 dark:text-[#141210]"
                      >
                        View on GitHub
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {activeProject.demo && (
                      <a
                        href={activeProject.demo}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-page)]/80 px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-soft-border)]"
                      >
                        Live Demo
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </BentoCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
