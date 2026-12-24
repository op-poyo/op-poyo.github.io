"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { BentoCard } from "./bento-card";
import { cn } from "@/lib/utils";

type NodeKind = "language" | "topic" | "specific";

interface SkillNode {
  id: string;
  label: string;
  x: number;
  y: number;
  labelDx?: number;
  labelDy?: number;
  kind: NodeKind;
  projects?: string[];
}

interface SkillEdge {
  from: string;
  to: string;
  bridge?: boolean;
}

const NODES: SkillNode[] = [
  // Central Hubs: LANGUAGES (4 distinct hubs)
  {
    id: "python",
    label: "Python",
    x: 430,
    y: 190,
    labelDy: 26,
    kind: "language",
    projects: ["catan_1v1_bot", "ai_from_scratch", "book_scanner", "cf_tool"],
  },
  {
    id: "cpp",
    label: "C / C++",
    x: 430,
    y: 78,
    labelDy: -18,
    kind: "language",
    projects: ["Relic Rush", "Algorithms"],
  },
  {
    id: "ts-js",
    label: "TS / JS",
    x: 720,
    y: 120,
    labelDy: -18,
    kind: "language",
    projects: ["no_shorts", "Personal Site"],
  },
  {
    id: "kotlin",
    label: "Kotlin",
    x: 735,
    y: 286,
    labelDy: 24,
    kind: "language",
    projects: ["dayplanner"],
  },

  // Central Hubs: KEY TOPICS (4 distinct hubs)
  {
    id: "ml",
    label: "Machine Learning",
    x: 205,
    y: 122,
    labelDy: -18,
    kind: "topic",
    projects: ["ai_from_scratch", "catan_1v1_bot"],
  },
  {
    id: "game-ai",
    label: "Game AI & Search",
    x: 185,
    y: 280,
    labelDy: 24,
    kind: "topic",
    projects: ["catan_1v1_bot"],
  },
  {
    id: "cv",
    label: "Computer Vision",
    x: 345,
    y: 332,
    labelDy: 24,
    kind: "topic",
    projects: ["book_scanner"],
  },
  {
    id: "systems-apps",
    label: "Systems & Apps",
    x: 610,
    y: 206,
    labelDy: 25,
    kind: "topic",
    projects: ["dayplanner", "cf_tool", "no_shorts"],
  },

  // Specifics branching off Machine Learning
  { id: "pytorch", label: "PyTorch", x: 108, y: 66, labelDy: -12, kind: "specific", projects: ["catan_1v1_bot"] },
  { id: "numpy", label: "NumPy", x: 205, y: 42, labelDy: -12, kind: "specific", projects: ["ai_from_scratch"] },
  { id: "backprop", label: "Backprop", x: 74, y: 120, labelDx: -6, labelDy: -11, kind: "specific", projects: ["ai_from_scratch"] },
  { id: "cnn-rnn", label: "CNN / RNN", x: 96, y: 174, labelDy: 16, kind: "specific", projects: ["ai_from_scratch"] },
  { id: "linalg", label: "Linear Algebra", x: 300, y: 92, labelDy: -12, kind: "specific", projects: ["ai_from_scratch"] },

  // Specifics branching off Game AI & Search
  { id: "rl", label: "RL", x: 76, y: 246, labelDy: -12, kind: "specific", projects: ["catan_1v1_bot"] },
  { id: "mcts", label: "MCTS", x: 68, y: 312, labelDy: 16, kind: "specific", projects: ["catan_1v1_bot"] },
  { id: "self-play", label: "Self-Play", x: 148, y: 368, labelDy: 15, kind: "specific", projects: ["catan_1v1_bot"] },
  { id: "algorithms", label: "Algorithms", x: 274, y: 222, labelDy: -11, kind: "specific", projects: ["cf_tool", "catan_1v1_bot"] },

  // Specifics branching off Computer Vision
  { id: "opencv", label: "OpenCV", x: 266, y: 382, labelDy: 15, kind: "specific", projects: ["book_scanner"] },
  { id: "docaligner", label: "DocAligner", x: 426, y: 380, labelDy: 15, kind: "specific", projects: ["book_scanner"] },

  // Specifics branching off Python
  { id: "fastapi", label: "FastAPI", x: 520, y: 148, labelDy: -12, kind: "specific", projects: ["catan_1v1_bot"] },
  { id: "streamlit", label: "Streamlit", x: 492, y: 282, labelDy: 16, kind: "specific", projects: ["cf_tool"] },
  { id: "sqlite", label: "SQLite", x: 562, y: 326, labelDy: 16, kind: "specific", projects: ["cf_tool", "dayplanner"] },
  { id: "jupyter", label: "Jupyter", x: 356, y: 256, labelDy: 16, kind: "specific", projects: ["ai_from_scratch"] },

  // Specifics branching off C / C++
  { id: "cp", label: "Competitive Prog", x: 344, y: 34, labelDy: -11, kind: "specific", projects: ["cf_tool"] },
  { id: "ncurses", label: "ncurses / CLI", x: 528, y: 40, labelDy: -11, kind: "specific", projects: ["Relic Rush"] },
  { id: "linux", label: "Linux", x: 576, y: 94, labelDy: -11, kind: "specific" },

  // Specifics branching off TS / JS
  { id: "react-next", label: "Next.js / React", x: 814, y: 66, labelDy: -12, kind: "specific", projects: ["Personal Site"] },
  { id: "chrome-ext", label: "Chrome Ext", x: 846, y: 144, labelDy: 16, kind: "specific", projects: ["no_shorts"] },
  { id: "svg-motion", label: "SVG / Motion", x: 812, y: 204, labelDy: 16, kind: "specific", projects: ["Personal Site"] },

  // Specifics branching off Kotlin
  { id: "android", label: "Android", x: 836, y: 286, labelDy: 16, kind: "specific", projects: ["dayplanner"] },
  { id: "local-first", label: "Local-First", x: 664, y: 368, labelDy: 15, kind: "specific", projects: ["dayplanner"] },

  // Specifics branching off Systems & Apps
  { id: "git", label: "Git & CI", x: 636, y: 120, labelDy: -12, kind: "specific" },
];

const EDGES: SkillEdge[] = [
  // Backbone bridges between Languages & Key Topics
  { from: "python", to: "ml", bridge: true },
  { from: "python", to: "game-ai", bridge: true },
  { from: "python", to: "cv", bridge: true },
  { from: "python", to: "systems-apps", bridge: true },
  { from: "cpp", to: "python", bridge: true },
  { from: "cpp", to: "systems-apps", bridge: true },
  { from: "ts-js", to: "systems-apps", bridge: true },
  { from: "kotlin", to: "systems-apps", bridge: true },
  { from: "ml", to: "game-ai", bridge: true },
  { from: "ml", to: "cv", bridge: true },

  // Machine Learning spokes
  { from: "ml", to: "pytorch" },
  { from: "ml", to: "numpy" },
  { from: "ml", to: "backprop" },
  { from: "ml", to: "cnn-rnn" },
  { from: "ml", to: "linalg" },
  { from: "python", to: "pytorch" },
  { from: "python", to: "numpy" },

  // Game AI & Search spokes
  { from: "game-ai", to: "rl" },
  { from: "game-ai", to: "mcts" },
  { from: "game-ai", to: "self-play" },
  { from: "game-ai", to: "algorithms" },
  { from: "rl", to: "pytorch" },
  { from: "algorithms", to: "cpp" },

  // Computer Vision spokes
  { from: "cv", to: "opencv" },
  { from: "cv", to: "docaligner" },
  { from: "opencv", to: "python" },

  // Python spokes
  { from: "python", to: "fastapi" },
  { from: "python", to: "streamlit" },
  { from: "python", to: "sqlite" },
  { from: "python", to: "jupyter" },
  { from: "fastapi", to: "systems-apps" },
  { from: "streamlit", to: "systems-apps" },
  { from: "sqlite", to: "systems-apps" },

  // C / C++ spokes
  { from: "cpp", to: "cp" },
  { from: "cpp", to: "ncurses" },
  { from: "cpp", to: "linux" },
  { from: "cp", to: "algorithms" },
  { from: "linux", to: "systems-apps" },

  // TS / JS spokes
  { from: "ts-js", to: "react-next" },
  { from: "ts-js", to: "chrome-ext" },
  { from: "ts-js", to: "svg-motion" },
  { from: "svg-motion", to: "systems-apps" },

  // Kotlin & Systems spokes
  { from: "kotlin", to: "android" },
  { from: "kotlin", to: "local-first" },
  { from: "local-first", to: "systems-apps" },
  { from: "local-first", to: "sqlite" },
  { from: "systems-apps", to: "git" },
];

type FilterKey = "all" | NodeKind;

function curvedPath(ax: number, ay: number, bx: number, by: number, bend = 0.14) {
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const dx = bx - ax;
  const dy = by - ay;
  const cx = mx - dy * bend;
  const cy = my + dx * bend;
  return `M ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`;
}

export function SkillsGraphTile() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterKey>("all");

  const activeId = hoveredId ?? pinnedId;

  const { nodeMap, neighborMap, degreeMap } = useMemo(() => {
    const nMap = new Map(NODES.map((n) => [n.id, n]));
    const nbMap = new Map<string, Set<string>>();
    const dMap = new Map<string, number>();

    for (const node of NODES) {
      nbMap.set(node.id, new Set([node.id]));
      dMap.set(node.id, 0);
    }

    for (const edge of EDGES) {
      nbMap.get(edge.from)?.add(edge.to);
      nbMap.get(edge.to)?.add(edge.from);
      dMap.set(edge.from, (dMap.get(edge.from) ?? 0) + 1);
      dMap.set(edge.to, (dMap.get(edge.to) ?? 0) + 1);
    }

    return { nodeMap: nMap, neighborMap: nbMap, degreeMap: dMap };
  }, []);

  const activeNode = activeId ? nodeMap.get(activeId) : null;
  const activeNeighbors = activeId ? neighborMap.get(activeId) : null;
  const connectionCount = activeNeighbors ? activeNeighbors.size - 1 : 0;

  return (
    <BentoCard id="skills" className="flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="h-4 w-1 rounded-full bg-[var(--accent)]" />
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-soft-text)]">
            Skills Graph
          </span>
          <span className="text-xs text-[var(--text-muted)]">
            {activeNode
              ? `· ${activeNode.label} (${connectionCount} links)`
              : "· Languages & Key Topics as hubs — hover or click to trace"}
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-[var(--border-card)] bg-[var(--bg-card-subtle)] p-0.5">
          {(
            [
              { key: "all", label: "All" },
              { key: "language", label: "Languages" },
              { key: "topic", label: "Topics" },
              { key: "specific", label: "Specifics" },
            ] as { key: FilterKey; label: string }[]
          ).map(({ key, label }) => {
            const selected = filter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setFilter(key);
                  setPinnedId(null);
                }}
                className={cn(
                  "relative rounded-full px-2.5 py-0.5 font-mono text-[11px] transition-colors",
                  selected
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="skills-filter-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[var(--bg-card)] shadow-xs"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile-friendly tappable hub-and-spoke view (< sm) */}
      <div className="space-y-3 sm:hidden">
        {(
          [
            { kind: "language" as const, heading: "Languages" },
            { kind: "topic" as const, heading: "Key Topics" },
          ]
        )
          .filter(({ kind }) => filter === "all" || filter === kind || filter === "specific")
          .map(({ kind, heading }) => (
            <div key={kind} className="space-y-1.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                {heading}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {NODES.filter((n) => n.kind === kind).map((hub) => {
                  const selected = activeId === hub.id;
                  const isTopic = kind === "topic";
                  return (
                    <button
                      key={hub.id}
                      type="button"
                      onClick={() =>
                        setPinnedId((prev) => (prev === hub.id ? null : hub.id))
                      }
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                        selected
                          ? isTopic
                            ? "border-[var(--bronze)] bg-[var(--bronze)]/15 text-[var(--text-primary)]"
                            : "border-[var(--accent)] bg-[var(--accent-soft-bg)] text-[var(--accent-soft-text)]"
                          : "border-[var(--border-card)] bg-[var(--bg-page)]/70 text-[var(--text-secondary)]"
                      )}
                    >
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          isTopic ? "bg-[var(--bronze)]" : "bg-[var(--accent-strong)]"
                        )}
                      />
                      {hub.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

        <div className="space-y-1.5 rounded-xl border border-[var(--border-card)]/80 bg-[var(--bg-page)]/65 p-3">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            {activeNode
              ? `Connected to ${activeNode.label}`
              : "Specific skills (tap a hub above to filter)"}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {NODES.filter((n) => {
              if (activeId) {
                return n.id !== activeId && activeNeighbors?.has(n.id);
              }
              return n.kind === "specific";
            }).map((node) => (
              <button
                key={node.id}
                type="button"
                onClick={() =>
                  setPinnedId((prev) => (prev === node.id ? null : node.id))
                }
                className="rounded-md border border-[var(--border-card)] bg-[var(--bg-card)] px-2 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
              >
                {node.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop interactive constellation SVG (>= sm) */}
      <div className="relative hidden overflow-hidden rounded-xl border border-[var(--border-card)]/80 bg-[var(--bg-page)]/65 sm:block">
        <svg
          viewBox="0 0 900 415"
          className="h-auto w-full select-none"
          role="img"
          aria-label="Interactive hub-and-spoke skills graph"
        >
          {/* Subtle domain halos around central hubs */}
          <g opacity="0.09">
            <circle cx="205" cy="122" r="96" fill="var(--bronze)" />
            <circle cx="185" cy="280" r="88" fill="var(--bronze)" />
            <circle cx="430" cy="190" r="96" fill="var(--accent)" />
            <circle cx="610" cy="206" r="92" fill="var(--bronze)" />
            <circle cx="725" cy="195" r="96" fill="var(--accent)" />
          </g>

          {/* Curved edges */}
          {EDGES.map((edge, idx) => {
            const a = nodeMap.get(edge.from);
            const b = nodeMap.get(edge.to);
            if (!a || !b) return null;

            const isConnected =
              activeId !== null && (edge.from === activeId || edge.to === activeId);
            const filterDimmed =
              filter !== "all" && a.kind !== filter && b.kind !== filter;

            const opacity = activeId
              ? isConnected
                ? 0.95
                : 0.09
              : filterDimmed
                ? 0.1
                : edge.bridge
                  ? 0.65
                  : 0.42;

            const stroke = isConnected
              ? a.kind === "topic" || b.kind === "topic"
                ? "var(--bronze)"
                : "var(--accent)"
              : edge.bridge
                ? "var(--accent)"
                : "var(--border-card)";

            const bend = idx % 2 === 0 ? 0.11 : -0.11;

            return (
              <path
                key={`${edge.from}-${edge.to}`}
                d={curvedPath(a.x, a.y, b.x, b.y, edge.bridge ? bend * 0.7 : bend)}
                fill="none"
                stroke={stroke}
                strokeWidth={isConnected ? 2 : edge.bridge ? 1.4 : 1.05}
                strokeDasharray={edge.bridge && !isConnected ? "4 3" : undefined}
                opacity={opacity}
                className="transition-all duration-200"
              />
            );
          })}

          {/* Outer rings on central hubs (Languages = solid matcha, Topics = dashed bronze) */}
          {NODES.filter((n) => n.kind !== "specific").map((node) => {
            const isHighlighted = !activeId || activeNeighbors?.has(node.id);
            const isTopic = node.kind === "topic";
            const deg = degreeMap.get(node.id) ?? 4;
            const baseR = Math.min(13.5, 9 + deg * 0.55);

            return (
              <motion.circle
                key={`ring-${node.id}`}
                cx={node.x}
                cy={node.y}
                fill="none"
                stroke={isTopic ? "var(--bronze)" : "var(--accent)"}
                strokeWidth={1.15}
                strokeDasharray={isTopic ? "3 3" : undefined}
                animate={{
                  opacity: isHighlighted ? [0.28, 0.55, 0.28] : 0.08,
                  r: activeId === node.id ? baseR + 8.5 : baseR + 5.5,
                }}
                transition={{
                  opacity: { duration: 3.6, repeat: Infinity, ease: "easeInOut" },
                  r: { type: "spring", stiffness: 320, damping: 24 },
                }}
              />
            );
          })}

          {/* Nodes + Labels */}
          {NODES.map((node) => {
            const isSelected = activeId === node.id;
            const isNeighbor = activeNeighbors ? activeNeighbors.has(node.id) : false;
            const filterDimmed = filter !== "all" && node.kind !== filter;
            const dimmed = activeId ? !isNeighbor : filterDimmed;
            const deg = degreeMap.get(node.id) ?? 1;

            const radius =
              node.kind === "language"
                ? Math.min(11.5, 8 + deg * 0.4)
                : node.kind === "topic"
                  ? Math.min(11, 8 + deg * 0.35)
                  : 4.5 + Math.min(1.5, deg * 0.3);

            const fill =
              node.kind === "language"
                ? "var(--accent-strong)"
                : node.kind === "topic"
                  ? "var(--bronze)"
                  : "var(--accent)";

            return (
              <g
                key={node.id}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() =>
                  setPinnedId((prev) => (prev === node.id ? null : node.id))
                }
                className="cursor-pointer"
                style={{
                  opacity: dimmed ? 0.18 : 1,
                  transition: "opacity 180ms ease",
                }}
              >
                <circle cx={node.x} cy={node.y} r={17} fill="transparent" />

                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  fill={fill}
                  stroke="var(--bg-card)"
                  strokeWidth={node.kind === "specific" ? 1.5 : 2.2}
                  animate={{ r: isSelected ? radius * 1.28 : radius }}
                  transition={{ type: "spring", stiffness: 380, damping: 24 }}
                />

                <text
                  x={node.x + (node.labelDx ?? 0)}
                  y={node.y + (node.labelDy ?? 16)}
                  textAnchor="middle"
                  className={cn(
                    "pointer-events-none select-none",
                    node.kind !== "specific" ? "font-sans font-semibold" : "font-mono"
                  )}
                  fontSize={node.kind !== "specific" ? 12 : 10}
                  fontWeight={node.kind !== "specific" || isSelected ? 600 : 500}
                  fill={
                    node.kind !== "specific" || isSelected
                      ? "var(--text-primary)"
                      : "var(--text-secondary)"
                  }
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend + contextual project readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--text-muted)]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-strong)] ring-2 ring-[var(--accent)]/35" />
            language hub
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--bronze)] ring-2 ring-[var(--bronze)]/35" />
            topic hub
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            specific skill
          </span>
        </div>

        <div className="truncate">
          {activeNode?.projects?.length ? (
            <span className="text-[var(--accent-soft-text)]">
              Used in: {activeNode.projects.join(" · ")}
            </span>
          ) : pinnedId ? (
            <span>Click pinned node to clear</span>
          ) : (
            <span>Dashed lines bridge languages ↔ topics</span>
          )}
        </div>
      </div>
    </BentoCard>
  );
}
