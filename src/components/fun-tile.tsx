"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, BookOpen, Disc3, SkipForward } from "lucide-react";
import { SITE } from "@/data/site";
import { BentoCard } from "./bento-card";
import { cn } from "@/lib/utils";

type TabKey = "toy" | "books" | "music";

const TABS: { key: TabKey; label: string; icon: typeof Sparkles }[] = [
  { key: "toy", label: "Toy", icon: Sparkles },
  { key: "books", label: "Books", icon: BookOpen },
  { key: "music", label: "Music", icon: Disc3 },
];

function MagneticDotField() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const [pulseCount, setPulseCount] = useState(0);

  const cols = 9;
  const rows = 5;
  const dots = Array.from({ length: cols * rows }, (_, i) => ({
    col: i % cols,
    row: Math.floor(i / cols),
  }));

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setPointer({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    });
  }

  return (
    <div className="flex h-full flex-col justify-between gap-3">
      <div
        ref={containerRef}
        onMouseMove={handleMove}
        onMouseLeave={() => setPointer(null)}
        onClick={() => setPulseCount((c) => c + 1)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setPulseCount((c) => c + 1);
        }}
        aria-label="Interactive magnetic dot field"
        className="relative grid h-36 cursor-crosshair grid-cols-9 place-items-center rounded-xl border border-[var(--border-card)]/80 bg-[var(--bg-page)]/65 p-3 select-none"
      >
        {dots.map(({ col, row }) => {
          const nx = (col + 0.5) / cols;
          const ny = (row + 0.5) / rows;
          let dx = 0;
          let dy = 0;
          let scale = 1;
          let active = false;

          if (pointer) {
            const distX = nx - pointer.x;
            const distY = ny - pointer.y;
            const dist = Math.hypot(distX, distY);
            if (dist < 0.36 && dist > 0.001) {
              const force = (1 - dist / 0.36) * 14;
              const dir = pulseCount % 2 === 0 ? -1 : 1;
              dx = (distX / dist) * force * dir;
              dy = (distY / dist) * force * dir;
              scale = 1 + (1 - dist / 0.36) * 1.15;
              active = true;
            }
          }

          return (
            <motion.span
              key={`${col}-${row}`}
              animate={{ x: dx, y: dy, scale }}
              transition={{ type: "spring", stiffness: 320, damping: 22, mass: 0.4 }}
              className={cn(
                "h-1.5 w-1.5 rounded-full transition-colors duration-150",
                active ? "bg-[var(--accent)]" : "bg-[var(--border-card)]"
              )}
            />
          );
        })}
      </div>
      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span>Move cursor · click to flip polarity</span>
        <span className="font-mono text-[11px] text-[var(--accent-soft-text)]">
          {pulseCount % 2 === 0 ? "ATTRACT" : "REPEL"}
        </span>
      </div>
    </div>
  );
}

function BooksShelf() {
  const [selected, setSelected] = useState(0);

  return (
    <div className="flex h-full flex-col justify-between gap-3">
      <div className="space-y-1.5">
        {SITE.books.map((book, idx) => {
          const isActive = selected === idx;
          return (
            <button
              key={book.title}
              type="button"
              onMouseEnter={() => setSelected(idx)}
              onClick={() => setSelected(idx)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors",
                isActive
                  ? "bg-[var(--bg-card-subtle)]"
                  : "hover:bg-[var(--bg-page)]/50"
              )}
            >
              <span className={cn("h-5 w-1.5 shrink-0 rounded-full", book.spineColor)} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                  {book.title}
                </p>
                <p className="truncate text-[11px] text-[var(--text-muted)]">
                  {book.author}
                </p>
              </div>
            </button>
          );
        })}
      </div>
      <p className="border-t border-[var(--border-card)]/70 pt-2.5 text-xs text-[var(--text-secondary)]">
        &ldquo;{SITE.books[selected].note}&rdquo;
      </p>
    </div>
  );
}

function MusicRotation() {
  const [trackIdx, setTrackIdx] = useState(0);
  const track = SITE.tracks[trackIdx];

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex items-center gap-4 rounded-xl border border-[var(--border-card)]/80 bg-[var(--bg-page)]/65 p-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[var(--accent-soft-text)]"
        >
          <Disc3 className="h-5 w-5" />
        </motion.div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-[var(--text-primary)]">
            {track.title}
          </p>
          <p className="truncate text-xs text-[var(--text-secondary)]">
            {track.artist} · {track.vibe}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setTrackIdx((i) => (i + 1) % SITE.tracks.length)}
          aria-label="Next track"
          className="rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] p-2 text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
        >
          <SkipForward className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span>On repeat lately</span>
        <div className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
          {[0.4, 0.9, 0.6, 1, 0.5].map((h, i) => (
            <motion.span
              key={i}
              animate={{ scaleY: [0.35, h, 0.45] }}
              transition={{
                duration: 0.9 + i * 0.14,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
              }}
              style={{ originY: 1 }}
              className="h-full w-0.5 rounded-full bg-[var(--accent)]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function FunTile() {
  const [tab, setTab] = useState<TabKey>("toy");

  return (
    <BentoCard className="flex h-full flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent-soft-text)]">
          Playground
        </span>
        <div className="flex items-center gap-0.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-card-subtle)] p-0.5">
          {TABS.map(({ key, label, icon: Icon }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={cn(
                  "relative flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="fun-tile-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[var(--bg-card)] shadow-xs"
                  />
                )}
                <Icon className="relative z-10 h-3 w-3" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="h-full"
          >
            {tab === "toy" && <MagneticDotField />}
            {tab === "books" && <BooksShelf />}
            {tab === "music" && <MusicRotation />}
          </motion.div>
        </AnimatePresence>
      </div>
    </BentoCard>
  );
}
