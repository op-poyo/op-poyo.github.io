"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface BlurFadeProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  duration?: number;
  inView?: boolean;
}

export function BlurFade({
  children,
  className,
  delay = 0,
  yOffset = 12,
  duration = 0.5,
  inView = true,
}: BlurFadeProps) {
  const hidden = { opacity: 0, y: yOffset, filter: "blur(6px)" };
  const visible = { opacity: 1, y: 0, filter: "blur(0px)" };

  return (
    <motion.div
      initial={hidden}
      animate={inView ? undefined : visible}
      whileInView={inView ? visible : undefined}
      viewport={inView ? { once: true, amount: 0.12 } : undefined}
      transition={{
        delay,
        duration,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
