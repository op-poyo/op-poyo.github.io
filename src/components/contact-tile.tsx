"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, Check, Copy, Download, Mail } from "lucide-react";
import { GitHubIcon } from "@/components/icons";
import { SITE } from "@/data/site";

const LINKS = [
  { label: "GitHub", href: SITE.socials.github },
  { label: "LinkedIn", href: SITE.socials.linkedin },
];

export function ContactTile() {
  const [copied, setCopied] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.85], [0, 1]);
  const y = useTransform(scrollYProgress, [0, 0.85], [64, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.85], [0.95, 1]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = SITE.socials.email;
    }
  }

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-label="Contact"
      className="flex min-h-[72vh] flex-col items-center justify-center py-24 text-center"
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
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-3 rounded-full border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-5 py-2.5 font-mono text-xs font-medium text-[var(--accent-soft-text)] transition-opacity hover:opacity-85"
          >
            <Mail className="h-3.5 w-3.5 shrink-0" />
            <span>{SITE.email}</span>
            <span className="ml-1 border-l border-[var(--accent-soft-border)] pl-2.5">
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.span
                    key="check"
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 28 }}
                    className="inline-flex items-center gap-1"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Copied
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="inline-flex items-center gap-1"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </button>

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
