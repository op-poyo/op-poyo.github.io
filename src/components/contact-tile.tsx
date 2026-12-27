"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, Download } from "lucide-react";
import { GitHubIcon } from "@/components/icons";
import { EmailAction } from "@/components/email-action";
import { BirdFlock } from "@/components/bird-flock";
import { HAS_CV, SITE } from "@/data/site";

const LINKS = [
  { label: "GitHub", href: SITE.socials.github },
  { label: "LinkedIn", href: SITE.socials.linkedin },
];

export function ContactTile() {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.85], [0, 1]);
  const y = useTransform(scrollYProgress, [0, 0.85], [64, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.85], [0.95, 1]);

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-label="Contact"
      className="relative flex min-h-[100svh] flex-col items-center justify-center px-4 py-12 text-center"
    >
      <BirdFlock />
      <motion.div
        style={{ opacity, y, scale }}
        className="relative w-full max-w-xl space-y-6 rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)]/90 px-6 py-12 shadow-[0_2px_20px_rgba(42,34,29,0.05)] backdrop-blur-md will-change-transform sm:px-10 sm:py-14"
      >
        <div className="space-y-3">
          <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-soft-text)]">
            Get in touch
          </span>
          <h2 className="font-serif text-4xl font-normal tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Let&apos;s connect &amp; <span className="italic">build.</span>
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
            {HAS_CV && (
            <a
              href={SITE.cvUrl}
              download
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-page)]/70 px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
            >
              <Download className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>CV (PDF)</span>
            </a>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
