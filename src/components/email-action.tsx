"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, Mail } from "lucide-react";
import { SITE } from "@/data/site";
import { cn } from "@/lib/utils";

interface EmailActionProps {
  variant?: "compact" | "prominent";
  className?: string;
}

export function EmailAction({
  variant = "compact",
  className,
}: EmailActionProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = SITE.socials.email;
    }
  }

  const isProminent = variant === "prominent";

  return (
    <div
      className={cn(
        "inline-flex items-stretch overflow-hidden rounded-full border text-xs font-medium",
        isProminent
          ? "border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] font-mono text-[var(--accent-soft-text)]"
          : "border-[var(--border-card)] bg-[var(--bg-page)]/80 text-[var(--text-primary)]",
        className
      )}
    >
      <a
        href={SITE.socials.email}
        title={`Open ${SITE.email} in email app`}
        className={cn(
          "inline-flex items-center gap-1.5 transition-colors",
          isProminent
            ? "px-4 py-2.5 hover:bg-[var(--accent)]/12"
            : "px-3.5 py-2 hover:bg-[var(--accent-soft-bg)]"
        )}
      >
        <Mail className="h-3.5 w-3.5 shrink-0" />
        <span>{isProminent ? SITE.email : "Email"}</span>
      </a>

      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy ${SITE.email}`}
        title={`Copy ${SITE.email}`}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1 border-l transition-colors",
          isProminent
            ? "border-[var(--accent-soft-border)] px-3.5 py-2.5 hover:bg-[var(--accent)]/12"
            : "border-[var(--border-card)] px-3 py-2 text-[var(--text-secondary)] hover:bg-[var(--accent-soft-bg)] hover:text-[var(--accent-soft-text)]"
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span
              key="check"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 28 }}
              className="inline-flex items-center gap-1 text-[var(--accent-soft-text)]"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Copied</span>
            </motion.span>
          ) : (
            <motion.span
              key="copy"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.14 }}
              className="inline-flex items-center gap-1"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </div>
  );
}
