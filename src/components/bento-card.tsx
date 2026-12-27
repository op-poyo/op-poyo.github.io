"use client";

import { useRef } from "react";
import { motion, useMotionTemplate, useMotionValue } from "motion/react";
import { cn } from "@/lib/utils";

interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  interactive?: boolean;
}

export function BentoCard({
  children,
  className,
  id,
  interactive = true,
}: BentoCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(-200);
  const mouseY = useMotionValue(-200);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!interactive || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  function handleMouseLeave() {
    mouseX.set(-200);
    mouseY.set(-200);
  }

  const spotlight = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, var(--spotlight), transparent 80%)`;

  return (
    <div
      id={id}
      ref={ref}
      data-bird-perch="true"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)]/95 p-6 shadow-[0_1px_2px_rgba(42,34,29,0.04)] backdrop-blur-sm transition-colors duration-300 hover:border-[var(--border-hover)] [&>*:not([data-spotlight]):not([data-backdrop])]:relative [&>*:not([data-spotlight]):not([data-backdrop])]:z-10",
        className
      )}
    >
      {interactive && (
        <motion.div
          data-spotlight="true"
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px z-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: spotlight }}
        />
      )}
      {children}
    </div>
  );
}
