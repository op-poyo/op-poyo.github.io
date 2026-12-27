"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

interface Branch {
  x0: number;
  y0: number;
  cx: number;
  cy: number;
  x1: number;
  y1: number;
  depth: number;
  maxDepth: number;
  thickness: number;
  startP: number;
  endP: number;
  phase: number;
  layer: number; // 0 = far, 1 = mid, 2 = near
}

interface Leaf {
  x: number;
  y: number;
  angle: number;
  size: number;
  startP: number;
  endP: number;
  phase: number;
  shade: number;
  layer: number;
}

interface FernFrond {
  x: number;
  y: number;
  height: number;
  lean: number;
  startP: number;
  endP: number;
  phase: number;
  shade: number;
}

interface ShrubLeaf {
  x: number;
  y: number;
  angle: number;
  size: number;
  startP: number;
  endP: number;
  phase: number;
  shade: number;
  alpha: number;
}

interface GrassBlade {
  x: number;
  y: number;
  height: number;
  lean: number;
  thickness: number;
  startP: number;
  endP: number;
  phase: number;
  shade: number;
}

interface Wildflower {
  x: number;
  y: number;
  height: number;
  lean: number;
  petalSize: number;
  petals: number;
  startP: number;
  endP: number;
  phase: number;
  tint: number; // 0 = ivory/cream, 1 = soft bronze-blush, 2 = pale sage-white
}

interface BerryStalk {
  x: number;
  y: number;
  height: number;
  lean: number;
  berries: number;
  startP: number;
  endP: number;
  phase: number;
  shade: number;
}

interface Mushroom {
  x: number;
  y: number;
  height: number;
  capRadius: number;
  lean: number;
  startP: number;
  endP: number;
  shade: number;
}

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  alpha: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(t: number) {
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function evalQuad(
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  t: number
) {
  const mt = 1 - t;
  return {
    x: mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
    y: mt * mt * y0 + 2 * mt * t * cy + t * t * y1,
  };
}

function buildForest(width: number, height: number) {
  const rand = mulberry32(7331);
  const widthScale = Math.max(0.28, Math.min(1.15, width / 1360));
  const isCompact = width < 640;

  const branches: Branch[] = [];
  const leaves: Leaf[] = [];
  const ferns: FernFrond[] = [];
  const shrubs: ShrubLeaf[] = [];
  const grass: GrassBlade[] = [];
  const wildflowers: Wildflower[] = [];
  const berryStalks: BerryStalk[] = [];
  const mushrooms: Mushroom[] = [];

  // Dense, layered grove framing the viewport + full understory treeline
  // minWidth thins interior trees cleanly on narrower viewports
  const treeSeeds: {
    xRatio: number;
    trunkLen: number;
    angle: number;
    maxDepth: number;
    startP: number;
    layer: number;
    minWidth: number;
  }[] = [
    // Near foreground framing trees (tall, rich canopies on both edges)
    { xRatio: 0.008, trunkLen: height * 0.3, angle: -Math.PI / 2 + 0.18, maxDepth: 5, startP: 0.0, layer: 2, minWidth: 0 },
    { xRatio: 0.055, trunkLen: height * 0.25, angle: -Math.PI / 2 + 0.1, maxDepth: 5, startP: 0.02, layer: 2, minWidth: 640 },
    { xRatio: 0.11, trunkLen: height * 0.21, angle: -Math.PI / 2 + 0.04, maxDepth: 5, startP: 0.05, layer: 2, minWidth: 1024 },
    { xRatio: 0.89, trunkLen: height * 0.215, angle: -Math.PI / 2 - 0.05, maxDepth: 5, startP: 0.05, layer: 2, minWidth: 1024 },
    { xRatio: 0.945, trunkLen: height * 0.255, angle: -Math.PI / 2 - 0.1, maxDepth: 5, startP: 0.02, layer: 2, minWidth: 640 },
    { xRatio: 0.992, trunkLen: height * 0.305, angle: -Math.PI / 2 - 0.18, maxDepth: 5, startP: 0.0, layer: 2, minWidth: 0 },

    // Midground grove (dense inward canopy as you scroll through the bento grid)
    { xRatio: 0.03, trunkLen: height * 0.22, angle: -Math.PI / 2 + 0.06, maxDepth: 5, startP: 0.03, layer: 1, minWidth: 1024 },
    { xRatio: 0.15, trunkLen: height * 0.2, angle: -Math.PI / 2 + 0.05, maxDepth: 5, startP: 0.06, layer: 1, minWidth: 0 },
    { xRatio: 0.21, trunkLen: height * 0.175, angle: -Math.PI / 2 - 0.04, maxDepth: 4, startP: 0.09, layer: 1, minWidth: 640 },
    { xRatio: 0.28, trunkLen: height * 0.155, angle: -Math.PI / 2 + 0.05, maxDepth: 4, startP: 0.12, layer: 1, minWidth: 1024 },
    { xRatio: 0.36, trunkLen: height * 0.135, angle: -Math.PI / 2 - 0.03, maxDepth: 4, startP: 0.15, layer: 1, minWidth: 1024 },
    { xRatio: 0.64, trunkLen: height * 0.14, angle: -Math.PI / 2 + 0.03, maxDepth: 4, startP: 0.14, layer: 1, minWidth: 1024 },
    { xRatio: 0.72, trunkLen: height * 0.155, angle: -Math.PI / 2 - 0.05, maxDepth: 4, startP: 0.11, layer: 1, minWidth: 1024 },
    { xRatio: 0.79, trunkLen: height * 0.18, angle: -Math.PI / 2 + 0.04, maxDepth: 4, startP: 0.08, layer: 1, minWidth: 640 },
    { xRatio: 0.85, trunkLen: height * 0.205, angle: -Math.PI / 2 - 0.05, maxDepth: 5, startP: 0.05, layer: 1, minWidth: 0 },
    { xRatio: 0.97, trunkLen: height * 0.225, angle: -Math.PI / 2 - 0.06, maxDepth: 5, startP: 0.03, layer: 1, minWidth: 1024 },

    // Far misty treeline spanning the full width
    { xRatio: 0.04, trunkLen: height * 0.175, angle: -Math.PI / 2 + 0.02, maxDepth: 4, startP: 0.05, layer: 0, minWidth: 0 },
    { xRatio: 0.12, trunkLen: height * 0.16, angle: -Math.PI / 2 - 0.03, maxDepth: 4, startP: 0.08, layer: 0, minWidth: 1024 },
    { xRatio: 0.2, trunkLen: height * 0.145, angle: -Math.PI / 2 + 0.03, maxDepth: 4, startP: 0.11, layer: 0, minWidth: 640 },
    { xRatio: 0.29, trunkLen: height * 0.14, angle: -Math.PI / 2 - 0.02, maxDepth: 4, startP: 0.13, layer: 0, minWidth: 1024 },
    { xRatio: 0.38, trunkLen: height * 0.13, angle: -Math.PI / 2 + 0.04, maxDepth: 4, startP: 0.15, layer: 0, minWidth: 0 },
    { xRatio: 0.46, trunkLen: height * 0.12, angle: -Math.PI / 2 - 0.02, maxDepth: 4, startP: 0.17, layer: 0, minWidth: 640 },
    { xRatio: 0.54, trunkLen: height * 0.125, angle: -Math.PI / 2 + 0.03, maxDepth: 4, startP: 0.16, layer: 0, minWidth: 640 },
    { xRatio: 0.62, trunkLen: height * 0.135, angle: -Math.PI / 2 - 0.04, maxDepth: 4, startP: 0.14, layer: 0, minWidth: 0 },
    { xRatio: 0.71, trunkLen: height * 0.145, angle: -Math.PI / 2 + 0.02, maxDepth: 4, startP: 0.12, layer: 0, minWidth: 1024 },
    { xRatio: 0.8, trunkLen: height * 0.15, angle: -Math.PI / 2 - 0.03, maxDepth: 4, startP: 0.1, layer: 0, minWidth: 640 },
    { xRatio: 0.88, trunkLen: height * 0.165, angle: -Math.PI / 2 + 0.03, maxDepth: 4, startP: 0.07, layer: 0, minWidth: 1024 },
    { xRatio: 0.96, trunkLen: height * 0.18, angle: -Math.PI / 2 - 0.02, maxDepth: 4, startP: 0.04, layer: 0, minWidth: 0 },
  ];

  function growRecursive(
    x0: number,
    y0: number,
    len: number,
    angle: number,
    depth: number,
    maxDepth: number,
    startP: number,
    layer: number
  ) {
    const duration = 0.095 + (maxDepth - depth) * 0.01;
    const endP = Math.min(0.84, startP + duration);

    const x1 = x0 + Math.cos(angle) * len;
    const y1 = y0 + Math.sin(angle) * len;

    const bend = (rand() - 0.5) * len * 0.28;
    const nx = -Math.sin(angle);
    const ny = Math.cos(angle);
    const cx = (x0 + x1) / 2 + nx * bend;
    const cy = (y0 + y1) / 2 + ny * bend;

    const baseThick = layer === 2 ? 9.2 : layer === 1 ? 6.2 : 3.9;
    const thickness = Math.max(0.85, baseThick * Math.pow(0.68, depth));

    branches.push({
      x0,
      y0,
      cx,
      cy,
      x1,
      y1,
      depth,
      maxDepth,
      thickness,
      startP,
      endP,
      phase: rand() * Math.PI * 2,
      layer,
    });

    // Fuller, richer botanical leaf clusters along upper boughs & twigs
    if (depth >= maxDepth - 2) {
      const leafCount = depth === maxDepth ? 9 : depth === maxDepth - 1 ? 6 : 3;
      for (let i = 0; i < leafCount; i++) {
        const t = depth === maxDepth ? 0.35 + rand() * 0.65 : 0.35 + rand() * 0.6;
        const pos = evalQuad(x0, y0, cx, cy, x1, y1, t);
        const spread = (rand() - 0.5) * 2.4;
        leaves.push({
          x: pos.x + (rand() - 0.5) * 18,
          y: pos.y + (rand() - 0.5) * 18,
          angle: angle + spread,
          size: (layer === 2 ? 16 : layer === 1 ? 13 : 10) * (0.75 + rand() * 0.7),
          startP: Math.min(0.82, endP - 0.04 + rand() * 0.05),
          endP: Math.min(0.95, endP + 0.07 + rand() * 0.05),
          phase: rand() * Math.PI * 2,
          shade: Math.floor(rand() * 3),
          layer,
        });
      }
    }

    if (depth >= maxDepth) return;

    const childCount =
      depth === 0
        ? rand() > 0.5
          ? 3
          : 2
        : depth <= 2 && rand() > 0.58
          ? 3
          : 2;
    const childStartP = startP + duration * 0.52;

    for (let i = 0; i < childCount; i++) {
      const spreadBase = childCount === 2 ? (i === 0 ? -1 : 1) : i - 1;
      const angleOffset =
        spreadBase * (0.28 + rand() * 0.26) + (rand() - 0.5) * 0.13;
      const nextAngle = angle + angleOffset * 0.88 - 0.02;
      const nextLen = len * (0.72 + rand() * 0.15);

      const attachT = i === 0 && depth > 0 ? 0.82 + rand() * 0.18 : 1.0;
      const pt = evalQuad(x0, y0, cx, cy, x1, y1, attachT);

      growRecursive(
        pt.x,
        pt.y,
        nextLen,
        nextAngle,
        depth + 1,
        maxDepth,
        childStartP,
        layer
      );
    }
  }

  for (const seed of treeSeeds) {
    if (width < seed.minWidth) continue;
    const depthCap = isCompact ? Math.max(3, seed.maxDepth - 1) : seed.maxDepth;
    const trunkScale = isCompact ? 0.85 : 1;
    growRecursive(
      width * seed.xRatio,
      height + 8,
      seed.trunkLen * trunkScale,
      seed.angle,
      0,
      depthCap,
      seed.startP,
      seed.layer
    );
  }

  // 1. Lush understory shrubs & leafy groundcover mounds (density scales with width)
  const bushCount = Math.max(6, Math.round(22 * widthScale));
  for (let i = 0; i < bushCount; i++) {
    const xr = (i + 0.5) / bushCount;
    const edgeBoost = 1 + Math.pow(Math.abs(xr - 0.5) * 2, 1.4) * 0.6;
    const cx = width * xr + (rand() - 0.5) * 32;
    const moundHeight = (44 + rand() * 68) * edgeBoost * (isCompact ? 0.82 : 1);
    const moundWidth = (40 + rand() * 54) * (isCompact ? 0.82 : 1);
    const bushStart = rand() * 0.16;
    const leavesInBush = isCompact ? 8 + Math.floor(rand() * 4) : 10 + Math.floor(rand() * 6);

    for (let j = 0; j < leavesInBush; j++) {
      const a = -Math.PI + rand() * Math.PI;
      const dist = 0.25 + Math.pow(rand(), 0.7) * 0.85;
      const lx = cx + Math.cos(a) * moundWidth * dist;
      const ly = height + 6 + Math.sin(a) * moundHeight * dist;
      shrubs.push({
        x: lx,
        y: ly,
        angle: a + (rand() - 0.5) * 0.55,
        size: (13 + rand() * 13) * (0.85 + edgeBoost * 0.15) * (isCompact ? 0.88 : 1),
        startP: bushStart + rand() * 0.1,
        endP: Math.min(0.68, bushStart + 0.16 + rand() * 0.18),
        phase: rand() * Math.PI * 2,
        shade: Math.floor(rand() * 3),
        alpha: 0.24 + rand() * 0.22,
      });
    }
  }

  // 2. Soft curving grass & sedge blades carpeting the forest floor
  const grassCount = Math.max(34, Math.round(125 * widthScale));
  for (let i = 0; i < grassCount; i++) {
    const xr = (i + rand()) / grassCount;
    const edgeBoost = 1 + Math.pow(Math.abs(xr - 0.5) * 2, 1.5) * 0.45;
    const startP = rand() * 0.18;
    grass.push({
      x: width * xr,
      y: height + 4,
      height: (24 + rand() * 64) * edgeBoost * (isCompact ? 0.85 : 1),
      lean: (rand() - 0.5) * 38,
      thickness: 1.1 + rand() * 1.35,
      startP,
      endP: Math.min(0.55, startP + 0.14 + rand() * 0.18),
      phase: rand() * Math.PI * 2,
      shade: Math.floor(rand() * 3),
    });
  }

  // 3. Multi-tier understory ferns
  const fernClusters = Math.max(10, Math.round(44 * widthScale));
  for (let i = 0; i < fernClusters; i++) {
    const xr = (i + 0.5) / fernClusters;
    const edgeBoost = 1 + Math.pow(Math.abs(xr - 0.5) * 2, 1.6) * 0.45;
    const count = isCompact ? 1 + Math.floor(rand() * 2) : 2 + Math.floor(rand() * 3);
    for (let j = 0; j < count; j++) {
      const startP = rand() * 0.18;
      ferns.push({
        x: width * xr + (rand() - 0.5) * 28,
        y: height + 4,
        height: (46 + rand() * 94) * edgeBoost * (isCompact ? 0.82 : 1),
        lean: (rand() - 0.5) * 54,
        startP,
        endP: Math.min(0.62, startP + 0.16 + rand() * 0.24),
        phase: rand() * Math.PI * 2,
        shade: Math.floor(rand() * 3),
      });
    }
  }

  // 4. Delicate meadow wildflowers on curved stems
  const flowerCount = Math.max(6, Math.round(26 * widthScale));
  for (let i = 0; i < flowerCount; i++) {
    const xr = (i + 0.2 + rand() * 0.6) / flowerCount;
    const startP = 0.08 + rand() * 0.24;
    wildflowers.push({
      x: width * xr,
      y: height + 4,
      height: (38 + rand() * 70) * (isCompact ? 0.85 : 1),
      lean: (rand() - 0.5) * 34,
      petalSize: 4.5 + rand() * 3.8,
      petals: rand() > 0.45 ? 5 : 6,
      startP,
      endP: Math.min(0.75, startP + 0.18 + rand() * 0.18),
      phase: rand() * Math.PI * 2,
      tint: Math.floor(rand() * 3),
    });
  }

  // 5. Arching berry & bud stalks
  const berryStalkCount = Math.max(5, Math.round(18 * widthScale));
  for (let i = 0; i < berryStalkCount; i++) {
    const xr = (i + 0.25 + rand() * 0.5) / berryStalkCount;
    const edgeBoost = 1 + Math.pow(Math.abs(xr - 0.5) * 2, 1.4) * 0.35;
    const startP = 0.06 + rand() * 0.22;
    berryStalks.push({
      x: width * xr,
      y: height + 4,
      height: (48 + rand() * 78) * edgeBoost * (isCompact ? 0.85 : 1),
      lean: (rand() > 0.5 ? 1 : -1) * (24 + rand() * 38),
      berries: 5 + Math.floor(rand() * 4),
      startP,
      endP: Math.min(0.72, startP + 0.18 + rand() * 0.2),
      phase: rand() * Math.PI * 2,
      shade: Math.floor(rand() * 2),
    });
  }

  // 6. Woodland mushroom clusters nestled near tree bases
  const mushroomClusters = Math.max(3, Math.round(8 * widthScale));
  for (let i = 0; i < mushroomClusters; i++) {
    const onLeft = i % 2 === 0;
    const baseXr = onLeft
      ? 0.03 + rand() * 0.22
      : 0.75 + rand() * 0.22;
    const cx = width * baseXr;
    const clusterStart = 0.1 + rand() * 0.24;
    const count = 2 + Math.floor(rand() * 2);
    for (let j = 0; j < count; j++) {
      mushrooms.push({
        x: cx + (j - (count - 1) / 2) * (10 + rand() * 6),
        y: height + 2,
        height: 14 + rand() * 22,
        capRadius: 6 + rand() * 7,
        lean: (rand() - 0.5) * 8,
        startP: clusterStart + j * 0.03,
        endP: Math.min(0.72, clusterStart + 0.16 + j * 0.03),
        shade: Math.floor(rand() * 2),
      });
    }
  }

  const moteCount = Math.max(10, Math.round(30 * widthScale));
  const motes: Mote[] = Array.from({ length: moteCount }, () => ({
    x: rand() * width,
    y: rand() * height,
    vx: 0.16 + rand() * 0.36,
    vy: 0.12 + rand() * 0.26,
    size: 3.5 + rand() * 4.5,
    angle: rand() * Math.PI * 2,
    spin: (rand() - 0.5) * 0.016,
    alpha: 0.18 + rand() * 0.22,
  }));

  return {
    branches,
    leaves,
    ferns,
    shrubs,
    grass,
    wildflowers,
    berryStalks,
    mushrooms,
    motes,
  };
}

export function ForestBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = document.documentElement.clientWidth || window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let forest = buildForest(width, height);

    function resize() {
      width = document.documentElement.clientWidth || window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.floor(width * dpr);
      canvas!.height = Math.floor(height * dpr);
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      forest = buildForest(width, height);
    }

    resize();
    window.addEventListener("resize", resize);

    function getTargetScroll() {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (window.scrollY <= 12) return 0;
      // Fully hidden on the opening start screen, then surges up quickly into a lush canopy
      const raw = clamp01(
        (window.scrollY - 12) / Math.max(1, (maxScroll - 12) * 0.72)
      );
      return Math.pow(raw, 0.75);
    }

    let currentP = getTargetScroll();
    let targetP = currentP;
    let rafId = 0;
    let running = false;

    function startLoop() {
      if (running || document.hidden) return;
      running = true;
      rafId = requestAnimationFrame(render);
    }

    function stopLoop() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(rafId);
      rafId = 0;
    }

    function onScroll() {
      targetP = getTargetScroll();
      if (targetP > 0.002 || currentP > 0.002) {
        startLoop();
      }
    }

    function onVisibilityChange() {
      if (document.hidden) {
        stopLoop();
      } else if (targetP > 0.002 || currentP > 0.002) {
        startLoop();
      }
    }

    function onResize() {
      resize();
      if (targetP > 0.002 || currentP > 0.002) {
        startLoop();
      }
    }

    window.removeEventListener("resize", resize);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    const startTime = performance.now();

    function getPalette() {
      const styles = getComputedStyle(document.documentElement);
      const isDark = document.documentElement.classList.contains("dark");
      return {
        isDark,
        accent: styles.getPropertyValue("--accent").trim() || (isDark ? "#7fa87e" : "#4f7350"),
        accentStrong:
          styles.getPropertyValue("--accent-strong").trim() ||
          (isDark ? "#9bc09a" : "#3e6240"),
        bronze: styles.getPropertyValue("--bronze").trim() || (isDark ? "#b69374" : "#8d6d52"),
        leafSoft: isDark ? "#5d7d5c" : "#7e9b7d",
      };
    }

    function drawLeafShape(
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      angle: number,
      size: number
    ) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(size * 0.52, -size * 0.34, size, 0);
      c.quadraticCurveTo(size * 0.52, size * 0.34, 0, 0);
      c.fill();
      c.restore();
    }

    function render(now: number) {
      const tSec = prefersReducedMotion ? 0 : (now - startTime) * 0.001;
      currentP += (targetP - currentP) * 0.14;

      const palette = getPalette();

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, width, height);

      if (currentP <= 0.002) {
        if (targetP <= 0.002) {
          currentP = 0;
          running = false;
          rafId = 0;
          return;
        }
        rafId = requestAnimationFrame(render);
        return;
      }

      // Soft bottom atmospheric mist glow (scales from 0 so start screen is completely clear)
      const mistGrad = ctx!.createLinearGradient(0, height * 0.5, 0, height);
      mistGrad.addColorStop(0, "transparent");
      mistGrad.addColorStop(
        1,
        palette.isDark
          ? `rgba(127, 168, 126, ${(currentP * 0.14).toFixed(3)})`
          : `rgba(79, 115, 80, ${(currentP * 0.15).toFixed(3)})`
      );
      ctx!.fillStyle = mistGrad;
      ctx!.fillRect(0, height * 0.5, width, height * 0.5);

      const layerAlpha = [0.26, 0.38, 0.54];

      for (let layer = 0; layer <= 2; layer++) {
        const baseAlpha = layerAlpha[layer];

        for (const b of forest.branches) {
          if (b.layer !== layer) continue;
          const rawT = clamp01((currentP - b.startP) / (b.endP - b.startP));
          if (rawT <= 0.001) continue;
          const growT = easeOutCubic(rawT);

          const swayAmp = (b.depth + 0.5) * 1.45;
          const swayX = Math.sin(tSec * 0.85 + b.phase) * swayAmp;
          const swayY = Math.cos(tSec * 0.65 + b.phase) * (swayAmp * 0.35);

          const cx = b.cx + swayX * 0.5;
          const cy = b.cy + swayY * 0.5;
          const x1 = b.x1 + swayX;
          const y1 = b.y1 + swayY;

          const qx = b.x0 + (cx - b.x0) * growT;
          const qy = b.y0 + (cy - b.y0) * growT;
          const endPt = evalQuad(b.x0, b.y0, cx, cy, x1, y1, growT);

          ctx!.beginPath();
          ctx!.moveTo(b.x0, b.y0);
          ctx!.quadraticCurveTo(qx, qy, endPt.x, endPt.y);
          ctx!.strokeStyle = b.depth <= 1 ? palette.bronze : palette.accentStrong;
          ctx!.globalAlpha = baseAlpha * (0.65 + growT * 0.35);
          ctx!.lineWidth = b.thickness * (0.55 + growT * 0.45);
          ctx!.lineCap = "round";
          ctx!.stroke();
        }

        for (const leaf of forest.leaves) {
          if (leaf.layer !== layer) continue;
          const rawT = clamp01((currentP - leaf.startP) / (leaf.endP - leaf.startP));
          if (rawT <= 0.001) continue;
          const bloom = easeOutBack(rawT);

          const swayX = Math.sin(tSec * 1.1 + leaf.phase) * 3.4;
          const swayY = Math.cos(tSec * 0.9 + leaf.phase) * 1.5;
          const flutter = Math.sin(tSec * 1.4 + leaf.phase) * 0.09;

          ctx!.fillStyle =
            leaf.shade === 0
              ? palette.accent
              : leaf.shade === 1
                ? palette.accentStrong
                : palette.leafSoft;
          ctx!.globalAlpha = baseAlpha * Math.min(1, rawT * 1.25);

          drawLeafShape(
            ctx!,
            leaf.x + swayX,
            leaf.y + swayY,
            leaf.angle + flutter,
            leaf.size * bloom
          );
        }
      }

      // Low leafy understory shrubs
      for (const s of forest.shrubs) {
        const rawT = clamp01((currentP - s.startP) / (s.endP - s.startP));
        if (rawT <= 0.001) continue;
        const bloom = easeOutBack(rawT);

        const swayX = Math.sin(tSec * 0.95 + s.phase) * 2.6;
        const swayY = Math.cos(tSec * 0.8 + s.phase) * 1.1;
        const flutter = Math.sin(tSec * 1.2 + s.phase) * 0.06;

        ctx!.fillStyle =
          s.shade === 0
            ? palette.accent
            : s.shade === 1
              ? palette.accentStrong
              : palette.leafSoft;
        ctx!.globalAlpha = s.alpha * Math.min(1, rawT * 1.2);

        drawLeafShape(
          ctx!,
          s.x + swayX,
          s.y + swayY,
          s.angle + flutter,
          s.size * bloom
        );
      }

      // Forest floor grass & sedge blades
      for (const g of forest.grass) {
        const rawT = clamp01((currentP - g.startP) / (g.endP - g.startP));
        if (rawT <= 0.001) continue;
        const growT = easeOutCubic(rawT);

        const sway = Math.sin(tSec * 1.3 + g.phase) * 5.2 * growT;
        const tipX = g.x + (g.lean + sway) * growT;
        const tipY = g.y - g.height * growT;
        const ctrlX = g.x + g.lean * 0.28 * growT;
        const ctrlY = g.y - g.height * 0.58 * growT;

        ctx!.beginPath();
        ctx!.moveTo(g.x, g.y);
        ctx!.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
        ctx!.strokeStyle =
          g.shade === 0
            ? palette.accent
            : g.shade === 1
              ? palette.accentStrong
              : palette.leafSoft;
        ctx!.globalAlpha = 0.32 * growT;
        ctx!.lineWidth = g.thickness;
        ctx!.lineCap = "round";
        ctx!.stroke();
      }

      // Multi-tier understory ferns
      for (const f of forest.ferns) {
        const rawT = clamp01((currentP - f.startP) / (f.endP - f.startP));
        if (rawT <= 0.001) continue;
        const growT = easeOutCubic(rawT);

        const sway = Math.sin(tSec * 1.05 + f.phase) * 5.2 * growT;
        const tipX = f.x + (f.lean + sway) * growT;
        const tipY = f.y - f.height * growT;
        const ctrlX = f.x + f.lean * 0.35 * growT;
        const ctrlY = f.y - f.height * 0.55 * growT;

        const fernColor =
          f.shade === 0
            ? palette.accent
            : f.shade === 1
              ? palette.accentStrong
              : palette.leafSoft;

        ctx!.beginPath();
        ctx!.moveTo(f.x, f.y);
        ctx!.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
        ctx!.strokeStyle = fernColor;
        ctx!.globalAlpha = 0.38 * growT;
        ctx!.lineWidth = 1.65;
        ctx!.lineCap = "round";
        ctx!.stroke();

        const pairs = 6;
        ctx!.fillStyle = fernColor;
        for (let i = 1; i <= pairs; i++) {
          const ft = (i / (pairs + 0.5)) * growT;
          if (ft <= 0.12) continue;
          const pt = evalQuad(f.x, f.y, ctrlX, ctrlY, tipX, tipY, ft / growT);
          const lSize = (9.5 - i * 1.1) * growT;
          ctx!.globalAlpha = 0.36 * growT;
          drawLeafShape(ctx!, pt.x, pt.y, -Math.PI / 2 - 0.72, lSize);
          drawLeafShape(ctx!, pt.x, pt.y, -Math.PI / 2 + 0.72, lSize);
        }
      }

      // Arching berry & bud stalks
      for (const bs of forest.berryStalks) {
        const rawT = clamp01((currentP - bs.startP) / (bs.endP - bs.startP));
        if (rawT <= 0.001) continue;
        const growT = easeOutCubic(rawT);

        const sway = Math.sin(tSec * 1.0 + bs.phase) * 5.0 * growT;
        const tipX = bs.x + (bs.lean + sway) * growT;
        const tipY = bs.y - bs.height * growT;
        const ctrlX = bs.x + bs.lean * 0.25 * growT;
        const ctrlY = bs.y - bs.height * 0.72 * growT;

        ctx!.beginPath();
        ctx!.moveTo(bs.x, bs.y);
        ctx!.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
        ctx!.strokeStyle = palette.bronze;
        ctx!.globalAlpha = 0.36 * growT;
        ctx!.lineWidth = 1.4;
        ctx!.lineCap = "round";
        ctx!.stroke();

        const berryColor =
          bs.shade === 0
            ? palette.bronze
            : palette.isDark
              ? "#c7a98a"
              : "#a37b59";
        ctx!.fillStyle = berryColor;
        for (let i = 1; i <= bs.berries; i++) {
          const bt = 0.38 + (i / (bs.berries + 0.5)) * 0.6;
          if (bt > growT) continue;
          const pt = evalQuad(bs.x, bs.y, ctrlX, ctrlY, tipX, tipY, bt / growT);
          const side = i % 2 === 0 ? 1 : -1;
          const r = (2.4 + (1 - bt) * 1.4) * Math.min(1, (growT - bt + 0.15) * 4);
          ctx!.globalAlpha = 0.48 * growT;
          ctx!.beginPath();
          ctx!.arc(pt.x + side * 4.2, pt.y + 1.2, Math.max(0.5, r), 0, Math.PI * 2);
          ctx!.fill();
        }
      }

      // Delicate meadow wildflowers
      const flowerTints = palette.isDark
        ? ["#efe5d1", "#d4b296", "#c6d6c3"]
        : ["#f9f3e6", "#d9b99c", "#d3e0cf"];
      const flowerCenter = palette.isDark ? "#c9a476" : "#9c754d";

      for (const wf of forest.wildflowers) {
        const rawT = clamp01((currentP - wf.startP) / (wf.endP - wf.startP));
        if (rawT <= 0.001) continue;
        const growT = easeOutCubic(rawT);

        const sway = Math.sin(tSec * 1.15 + wf.phase) * 4.8 * growT;
        const tipX = wf.x + (wf.lean + sway) * growT;
        const tipY = wf.y - wf.height * growT;
        const ctrlX = wf.x + wf.lean * 0.3 * growT;
        const ctrlY = wf.y - wf.height * 0.55 * growT;

        ctx!.beginPath();
        ctx!.moveTo(wf.x, wf.y);
        ctx!.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
        ctx!.strokeStyle = palette.accentStrong;
        ctx!.globalAlpha = 0.38 * growT;
        ctx!.lineWidth = 1.3;
        ctx!.lineCap = "round";
        ctx!.stroke();

        // Blossom blooms once stem reaches ~55% height
        const bloomRaw = clamp01((rawT - 0.5) / 0.5);
        if (bloomRaw > 0.01) {
          const bloom = easeOutBack(bloomRaw);
          const pSize = wf.petalSize * bloom;
          ctx!.fillStyle = flowerTints[wf.tint];
          ctx!.globalAlpha = 0.62 * Math.min(1, bloomRaw * 1.3);
          for (let p = 0; p < wf.petals; p++) {
            const pa = (p / wf.petals) * Math.PI * 2 + wf.phase * 0.3;
            drawLeafShape(ctx!, tipX, tipY, pa, pSize * 1.5);
          }
          ctx!.fillStyle = flowerCenter;
          ctx!.globalAlpha = 0.7 * Math.min(1, bloomRaw * 1.3);
          ctx!.beginPath();
          ctx!.arc(tipX, tipY, Math.max(1, pSize * 0.34), 0, Math.PI * 2);
          ctx!.fill();
        }
      }

      // Woodland mushrooms near tree bases
      const stemColor = palette.isDark ? "#cfc4b2" : "#dfd4c3";
      for (const m of forest.mushrooms) {
        const rawT = clamp01((currentP - m.startP) / (m.endP - m.startP));
        if (rawT <= 0.001) continue;
        const bloom = easeOutBack(rawT);
        const h = m.height * Math.min(1.05, bloom);
        const r = m.capRadius * bloom;
        const topX = m.x + m.lean * Math.min(1, rawT);
        const topY = m.y - h;

        // Stem
        ctx!.beginPath();
        ctx!.moveTo(m.x, m.y);
        ctx!.quadraticCurveTo(m.x + m.lean * 0.3, m.y - h * 0.5, topX, topY + r * 0.15);
        ctx!.strokeStyle = stemColor;
        ctx!.globalAlpha = 0.48 * Math.min(1, rawT * 1.3);
        ctx!.lineWidth = Math.max(1.8, r * 0.32);
        ctx!.lineCap = "round";
        ctx!.stroke();

        // Dome cap
        ctx!.beginPath();
        ctx!.arc(topX, topY + r * 0.25, Math.max(1, r), Math.PI, 0, false);
        ctx!.closePath();
        ctx!.fillStyle = m.shade === 0 ? palette.bronze : palette.accentStrong;
        ctx!.globalAlpha = 0.54 * Math.min(1, rawT * 1.3);
        ctx!.fill();
      }

      if (!prefersReducedMotion && currentP > 0.15) {
        const moteVis = clamp01((currentP - 0.15) / 0.25);
        ctx!.fillStyle = palette.accent;
        for (const m of forest.motes) {
          m.x += m.vx + Math.sin(tSec * 0.6 + m.angle) * 0.25;
          m.y += m.vy;
          m.angle += m.spin;

          if (m.x > width + 20) m.x = -20;
          if (m.y > height + 20) {
            m.y = -20;
            m.x = Math.random() * width;
          }

          ctx!.globalAlpha = m.alpha * moteVis;
          drawLeafShape(ctx!, m.x, m.y, m.angle, m.size * 2);
        }
      }

      ctx!.globalAlpha = 1;
      if (running && !document.hidden) {
        rafId = requestAnimationFrame(render);
      } else {
        running = false;
      }
    }

    if (targetP > 0.002 || currentP > 0.002) {
      startLoop();
    }

    return () => {
      stopLoop();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [resolvedTheme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
