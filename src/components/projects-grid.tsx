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

function ProjectShowcase({
  project,
  compact = false,
}: {
  project: (typeof SITE.projects)[number];
  compact?: boolean;
}) {
  if (project.image) {
    return (
      <div
        className={
          compact
            ? "overflow-hidden rounded-xl border border-[var(--border-card)]/80 bg-[var(--bg-page)]/70"
            : "h-44 w-64 shrink-0 overflow-hidden rounded-xl border border-[var(--border-card)]/80 bg-[var(--bg-page)]/70"
        }
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={project.image}
          alt={`${project.title} preview`}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const wrapperClass = compact
    ? "w-full overflow-hidden rounded-xl border border-[var(--border-card)]/80 bg-[var(--bg-page)]/70 p-2.5"
    : "w-64 shrink-0 overflow-hidden rounded-xl border border-[var(--border-card)]/80 bg-[var(--bg-page)]/70 p-3";

  if (project.title === "catan_1v1_bot") {
    return (
      <div className={wrapperClass}>
        <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] text-[var(--text-muted)]">
          <span>1v1 SVG Board</span>
          <span className="text-[var(--accent-soft-text)]">MCTS · 311 actions</span>
        </div>
        <svg viewBox="0 0 220 116" className="h-auto w-full" aria-hidden="true">
          <g stroke="var(--border-card)" strokeWidth="1.2">
            <polygon points="82,12 100,22 100,42 82,52 64,42 64,22" fill="var(--accent-soft-bg)" opacity="0.85" />
            <polygon points="118,12 136,22 136,42 118,52 100,42 100,22" fill="var(--bronze)" fillOpacity="0.22" />
            <polygon points="64,42 82,52 82,72 64,82 46,72 46,52" fill="var(--bronze)" fillOpacity="0.14" />
            <polygon points="100,42 118,52 118,72 100,82 82,72 82,52" fill="var(--accent)" fillOpacity="0.28" />
            <polygon points="136,42 154,52 154,72 136,82 118,72 118,52" fill="var(--accent-soft-bg)" opacity="0.65" />
            <polygon points="82,72 100,82 100,102 82,112 64,102 64,82" fill="var(--bg-card)" />
            <polygon points="118,72 136,82 136,102 118,112 100,102 100,82" fill="var(--bronze)" fillOpacity="0.18" />
          </g>
          {[
            [82, 32, "6"],
            [118, 32, "9"],
            [64, 62, "5"],
            [100, 62, "8"],
            [136, 62, "4"],
            [82, 92, "10"],
            [118, 92, "3"],
          ].map(([cx, cy, num]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={Number(cx)} cy={Number(cy)} r="8" fill="var(--bg-page)" stroke="var(--border-card)" strokeWidth="1" />
              <text
                x={Number(cx)}
                y={Number(cy) + 3}
                textAnchor="middle"
                fontSize="8"
                fontFamily="monospace"
                fontWeight="600"
                fill={num === "6" || num === "8" ? "var(--bronze)" : "var(--text-secondary)"}
              >
                {num}
              </text>
            </g>
          ))}
          <path d="M 82 52 L 100 42 L 118 52 L 118 72" fill="none" stroke="var(--accent-strong)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 82 72 L 100 82 L 118 72" fill="none" stroke="var(--bronze)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="82" cy="52" r="4.5" fill="var(--accent-strong)" stroke="var(--bg-page)" strokeWidth="1.2" />
          <circle cx="118" cy="52" r="4.5" fill="var(--accent-strong)" stroke="var(--bg-page)" strokeWidth="1.2" />
          <circle cx="100" cy="82" r="4.5" fill="var(--bronze)" stroke="var(--bg-page)" strokeWidth="1.2" />
        </svg>
      </div>
    );
  }

  if (project.title === "ai_from_scratch") {
    return (
      <div className={wrapperClass}>
        <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] text-[var(--text-muted)]">
          <span>NumPy Backprop</span>
          <span className="text-[var(--accent-soft-text)]">94.46% MNIST</span>
        </div>
        <svg viewBox="0 0 220 116" className="h-auto w-full" aria-hidden="true">
          <g stroke="var(--border-card)" strokeWidth="1">
            <line x1="22" y1="98" x2="206" y2="98" />
            <line x1="22" y1="16" x2="22" y2="98" />
            <line x1="22" y1="42" x2="206" y2="42" strokeDasharray="2 3" opacity="0.55" />
            <line x1="22" y1="70" x2="206" y2="70" strokeDasharray="2 3" opacity="0.55" />
          </g>
          <path
            d="M 28 24 C 52 28, 72 64, 108 78 C 142 90, 174 91, 202 92"
            fill="none"
            stroke="var(--accent-strong)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M 28 32 C 56 40, 78 70, 114 82 C 148 92, 176 93, 202 94"
            fill="none"
            stroke="var(--bronze)"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
          <circle cx="28" cy="24" r="3.2" fill="var(--accent-strong)" />
          <circle cx="108" cy="78" r="3.2" fill="var(--accent)" />
          <circle cx="202" cy="92" r="3.2" fill="var(--bronze)" />
          <text x="148" y="26" fontSize="8" fontFamily="monospace" fill="var(--accent-soft-text)">— train loss</text>
          <text x="148" y="38" fontSize="8" fontFamily="monospace" fill="var(--bronze)">--- val loss</text>
        </svg>
      </div>
    );
  }

  if (project.title === "book_scanner") {
    return (
      <div className={wrapperClass}>
        <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] text-[var(--text-muted)]">
          <span>Dewarp Pipeline</span>
          <span className="text-[var(--accent-soft-text)]">DocAligner + OCR</span>
        </div>
        <svg viewBox="0 0 220 116" className="h-auto w-full" aria-hidden="true">
          <polygon
            points="16,22 92,14 102,94 10,102"
            fill="var(--accent-soft-bg)"
            fillOpacity="0.45"
            stroke="var(--accent)"
            strokeWidth="1.4"
          />
          <line x1="54" y1="18" x2="56" y2="98" stroke="var(--bronze)" strokeWidth="1.2" strokeDasharray="3 2" />
          <g stroke="var(--accent-strong)" strokeWidth="2" fill="none">
            <path d="M 13 30 L 16 22 L 24 21" />
            <path d="M 84 15 L 92 14 L 93 22" />
            <path d="M 101 86 L 102 94 L 94 95" />
            <path d="M 18 101 L 10 102 L 11 94" />
          </g>
          <path d="M 110 58 H 126 M 122 54 L 126 58 L 122 62" stroke="var(--bronze)" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="136" y="18" width="72" height="80" rx="4" fill="var(--bg-card)" stroke="var(--accent-soft-border)" strokeWidth="1.4" />
          <g stroke="var(--text-muted)" strokeWidth="1.4" strokeLinecap="round" opacity="0.65">
            <line x1="146" y1="32" x2="196" y2="32" />
            <line x1="146" y1="42" x2="192" y2="42" />
            <line x1="146" y1="52" x2="198" y2="52" />
            <line x1="146" y1="62" x2="184" y2="62" />
            <line x1="146" y1="74" x2="194" y2="74" />
            <line x1="146" y1="84" x2="178" y2="84" />
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div className={wrapperClass}>
      <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] text-[var(--text-muted)]">
        <span>Tag &amp; Rating Analytics</span>
        <span className="text-[var(--accent-soft-text)]">Local SQLite</span>
      </div>
      <svg viewBox="0 0 220 116" className="h-auto w-full" aria-hidden="true">
        <g fill="var(--accent-soft-bg)" stroke="var(--border-card)" strokeWidth="1">
          <rect x="18" y="68" width="24" height="32" rx="3" />
          <rect x="52" y="54" width="24" height="46" rx="3" />
          <rect x="86" y="42" width="24" height="58" rx="3" />
          <rect x="120" y="34" width="24" height="66" rx="3" />
          <rect x="154" y="20" width="24" height="80" rx="3" fill="var(--accent)" fillOpacity="0.35" />
        </g>
        <path
          d="M 30 62 L 64 48 L 98 38 L 132 28 L 166 16 L 198 12"
          fill="none"
          stroke="var(--bronze)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="166" cy="16" r="3.5" fill="var(--accent-strong)" />
        <circle cx="198" cy="12" r="3.5" fill="var(--bronze)" />
        <g fontSize="7.5" fontFamily="monospace" fill="var(--text-muted)" textAnchor="middle">
          <text x="30" y="111">DP</text>
          <text x="64" y="111">Graph</text>
          <text x="98" y="111">Tree</text>
          <text x="132" y="111">Math</text>
          <text x="166" y="111">Greedy</text>
        </g>
      </svg>
    </div>
  );
}

function CatanHexBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      <svg
        className="h-full w-full opacity-[0.22] dark:opacity-[0.18]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="catan-hex-grid"
            width="56"
            height="97"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M28 0 L56 16.17 L56 48.5 L28 64.67 L0 48.5 L0 16.17 Z M28 64.67 L28 97 M0 48.5 L0 80.83 L28 97 L56 80.83 L56 48.5"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1"
            />
            <polygon
              points="28,0 56,16.17 56,48.5 28,64.67 0,48.5 0,16.17"
              fill="var(--accent-soft-bg)"
              fillOpacity="0.22"
            />
          </pattern>
          <radialGradient id="catan-hex-fade" cx="50%" cy="48%" r="68%">
            <stop offset="0%" stopColor="white" stopOpacity="0.28" />
            <stop offset="65%" stopColor="white" stopOpacity="0.72" />
            <stop offset="100%" stopColor="white" stopOpacity="1" />
          </radialGradient>
          <mask id="catan-hex-mask">
            <rect width="100%" height="100%" fill="url(#catan-hex-fade)" />
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="url(#catan-hex-grid)"
          mask="url(#catan-hex-mask)"
        />
      </svg>
    </div>
  );
}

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
    <section id="projects" aria-label="Things I've built" className="space-y-3.5 pt-2">
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
          Things I&apos;ve built
        </h2>
        <a
          href={SITE.socials.github}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)]/90 px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] shadow-sm transition-colors hover:border-[var(--accent-soft-border)] hover:bg-[var(--accent-soft-bg)] hover:text-[var(--accent-soft-text)]"
        >
          All repos
          <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent)]" />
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
                  {isMobileExpanded && project.title === "catan_1v1_bot" && (
                    <CatanHexBackdrop />
                  )}
                  <div className="relative z-10 space-y-2.5">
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
                          <div className="space-y-2.5 pt-2.5">
                            <ProjectShowcase project={project} compact />
                            <ul className="space-y-2">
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
                          </div>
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
                {activeProject.title === "catan_1v1_bot" && <CatanHexBackdrop />}
                <div className="relative z-10 space-y-4">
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

                    <div className="flex items-start gap-3">
                      <div className="hidden lg:block">
                        <ProjectShowcase project={activeProject} />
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

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-card)]/70 pt-4">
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
