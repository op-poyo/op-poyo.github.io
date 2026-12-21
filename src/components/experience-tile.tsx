"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronRight, Download, Briefcase, GraduationCap } from "lucide-react";
import { SITE } from "@/data/site";
import { BentoCard } from "./bento-card";
import { cn } from "@/lib/utils";

export function ExperienceTile() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <BentoCard id="experience" className="flex h-full flex-col justify-between gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent-soft-text)]">
            Experience & CV
          </span>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--text-primary)]">
            Quick Timeline
          </h2>
        </div>

        <a
          href={SITE.cvUrl}
          download
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent-soft-text)] transition-opacity hover:opacity-85"
        >
          <Download className="h-3.5 w-3.5" />
          Download CV (PDF)
        </a>
      </div>

      <div className="divide-y divide-[var(--border-card)]/70">
        {SITE.experience.map((item, idx) => {
          const isOpen = openIndex === idx;
          const Icon = item.type === "education" ? GraduationCap : Briefcase;

          return (
            <div key={`${item.org}-${item.period}`} className="py-3 first:pt-0 last:pb-0">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="group/row flex w-full items-start justify-between gap-4 text-left"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--border-card)] bg-[var(--bg-page)]/70 text-[var(--accent)]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium text-[var(--text-primary)]">
                        {item.org}
                      </span>
                      <ChevronRight
                        className={cn(
                          "h-3.5 w-3.5 text-[var(--text-muted)] transition-transform duration-200",
                          isOpen && "rotate-90 text-[var(--accent)]"
                        )}
                      />
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">{item.role}</p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs text-[var(--text-muted)]">
                  {item.period}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <ul className="mt-2.5 ml-11 space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {item.highlights.map((bullet) => (
                        <li key={bullet} className="flex gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--bronze)]" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </BentoCard>
  );
}
