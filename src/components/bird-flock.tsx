"use client";

import { useEffect, useRef } from "react";

interface Palette {
  back: string;
  belly: string;
  wing: string;
  breast: string;
  beak: string;
  leg: string;
  eye: string;
  glint: string;
}

const LIGHT_SPECIES: Palette[] = [
  {
    back: "#6e5540",
    belly: "#ede5d4",
    wing: "#4d3a2b",
    breast: "#c27b4b",
    beak: "#8d6d52",
    leg: "#4a3b30",
    eye: "#1e1814",
    glint: "#ffffff",
  },
  {
    back: "#5c4e43",
    belly: "#f2ece0",
    wing: "#3e342c",
    breast: "#cb6a3e",
    beak: "#7c5f48",
    leg: "#3f342c",
    eye: "#1e1814",
    glint: "#ffffff",
  },
  {
    back: "#4f7350",
    belly: "#e8ede1",
    wing: "#38563a",
    breast: "#84ab7f",
    beak: "#8d6d52",
    leg: "#3d4a3c",
    eye: "#182118",
    glint: "#ffffff",
  },
  {
    back: "#453d37",
    belly: "#e6dfd2",
    wing: "#2b2520",
    breast: "#a6805c",
    beak: "#8d6d52",
    leg: "#322b26",
    eye: "#151210",
    glint: "#ffffff",
  },
];

const DARK_SPECIES: Palette[] = [
  {
    back: "#b89574",
    belly: "#efe7d8",
    wing: "#8a6a4e",
    breast: "#d89260",
    beak: "#d9b998",
    leg: "#9c8875",
    eye: "#141210",
    glint: "#fffaf0",
  },
  {
    back: "#a9998a",
    belly: "#f0e8da",
    wing: "#7d6f62",
    breast: "#dc7e52",
    beak: "#cfa988",
    leg: "#96887c",
    eye: "#141210",
    glint: "#fffaf0",
  },
  {
    back: "#7fa87e",
    belly: "#e2ecde",
    wing: "#577d58",
    breast: "#a4c79f",
    beak: "#c9ae92",
    leg: "#7d947c",
    eye: "#111811",
    glint: "#fffaf0",
  },
  {
    back: "#c4b8aa",
    belly: "#f2ece1",
    wing: "#8d8174",
    breast: "#c29b76",
    beak: "#d4b596",
    leg: "#9e9285",
    eye: "#141210",
    glint: "#fffaf0",
  },
];

type BirdState = "perched" | "flying-away" | "arriving";

interface Bird {
  state: BirdState;
  species: number;
  size: number;
  facing: 1 | -1;
  // Perch anchor (element + normalized offset along top edge)
  perchEl: HTMLElement | null;
  perchRatio: number;
  // Current viewport coordinates
  x: number;
  y: number;
  vx: number;
  vy: number;
  // Depth: 1 = foreground (on boxes), < 0.72 = background (behind boxes into forest)
  depth: number;
  alpha: number;
  // Animation timers
  phase: number;
  wingPhase: number;
  headTilt: number;
  targetHeadTilt: number;
  idleTimer: number;
  hopT: number;
  hopFromRatio: number;
  hopToRatio: number;
  restlessTimer: number;
  // Arrival Bezier / target
  arriveT: number;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  // Staggered startle countdown (seconds)
  startleDelay: number;
  startleFromX: number;
  startleFromY: number;
}

function isPerchUsable(el: HTMLElement, viewH: number): boolean {
  const r = el.getBoundingClientRect();
  if (r.width < 180 || r.height < 40) return false;
  if (r.top < 40 || r.top > viewH - 56) return false;
  let cur: HTMLElement | null = el;
  while (cur && cur !== document.body) {
    const style = getComputedStyle(cur);
    if (
      parseFloat(style.opacity) < 0.6 ||
      style.visibility === "hidden" ||
      style.pointerEvents === "none"
    ) {
      return false;
    }
    cur = cur.parentElement;
  }
  return true;
}

function getVisiblePerches(viewH: number): HTMLElement[] {
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>("[data-bird-perch='true']")
  );
  return nodes.filter((el) => isPerchUsable(el, viewH));
}

function perchCoords(el: HTMLElement, ratio: number): { x: number; y: number } {
  const r = el.getBoundingClientRect();
  const pad = Math.min(34, r.width * 0.12);
  const usable = Math.max(10, r.width - pad * 2);
  return {
    x: r.left + pad + ratio * usable,
    y: r.top + 1,
  };
}

function pickPerchSlot(
  perches: HTMLElement[],
  birds: Bird[],
  excludeEl?: HTMLElement | null
): { el: HTMLElement; ratio: number } | null {
  if (perches.length === 0) return null;
  const counts = new Map<HTMLElement, number>();
  for (const b of birds) {
    if (b.perchEl && (b.state === "perched" || b.state === "arriving")) {
      counts.set(b.perchEl, (counts.get(b.perchEl) ?? 0) + 1);
    }
  }
  const candidates = perches.filter(
    (el) => el !== excludeEl && (counts.get(el) ?? 0) < 2
  );
  const pool = candidates.length > 0 ? candidates : perches.filter((el) => (counts.get(el) ?? 0) < 2);
  if (pool.length === 0) return null;

  // Prefer boxes with 0 birds first so birds sit across multiple boxes
  const empty = pool.filter((el) => (counts.get(el) ?? 0) === 0);
  const chosenPool = empty.length > 0 ? empty : pool;
  const el = chosenPool[Math.floor(Math.random() * chosenPool.length)];

  // Pick a ratio along the top edge away from any existing bird on this box
  const existingRatios = birds
    .filter((b) => b.perchEl === el && (b.state === "perched" || b.state === "arriving"))
    .map((b) => b.perchRatio);

  let ratio = 0.12 + Math.random() * 0.76;
  for (let tries = 0; tries < 8; tries++) {
    const candidate = 0.1 + Math.random() * 0.8;
    if (existingRatios.every((r) => Math.abs(r - candidate) > 0.22)) {
      ratio = candidate;
      break;
    }
  }
  return { el, ratio };
}

function drawPerchedBird(
  ctx: CanvasRenderingContext2D,
  b: Bird,
  pal: Palette,
  t: number
) {
  const s = b.size;
  const breath = Math.sin(t * 2.6 + b.phase) * 0.4;
  const tailBob = Math.sin(t * 2.1 + b.phase * 1.4) * 0.09;
  const hopArc = b.hopT > 0 ? Math.sin(b.hopT * Math.PI) * s * 0.55 : 0;

  ctx.save();
  ctx.translate(b.x, b.y - hopArc);
  ctx.scale(b.facing, 1);
  ctx.globalAlpha = b.alpha;

  // Legs & little toes gripping the top edge of the box
  ctx.strokeStyle = pal.leg;
  ctx.lineWidth = Math.max(1.1, s * 0.055);
  ctx.lineCap = "round";
  ctx.beginPath();
  // Back leg
  ctx.moveTo(-s * 0.06, -s * 0.24);
  ctx.lineTo(-s * 0.1, 0);
  ctx.moveTo(-s * 0.15, 0);
  ctx.lineTo(-s * 0.02, 0);
  // Front leg
  ctx.moveTo(s * 0.08, -s * 0.24);
  ctx.lineTo(s * 0.08, 0);
  ctx.moveTo(s * 0.02, 0);
  ctx.lineTo(s * 0.18, 0);
  ctx.stroke();

  // Tail feathers angled down and back
  ctx.save();
  ctx.translate(-s * 0.34, -s * 0.34 + breath * 0.3);
  ctx.rotate(0.46 + tailBob);
  ctx.fillStyle = pal.wing;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.06);
  ctx.lineTo(-s * 0.54, -s * 0.03);
  ctx.lineTo(-s * 0.48, s * 0.09);
  ctx.lineTo(0, s * 0.06);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Plump side-profile body
  ctx.save();
  ctx.translate(0, -s * 0.44 + breath * 0.4);
  ctx.rotate(-0.22);

  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.44, s * 0.27, 0, 0, Math.PI * 2);
  ctx.fillStyle = pal.back;
  ctx.fill();

  // Belly & warm breast patch clipped to body
  ctx.save();
  ctx.clip();
  ctx.fillStyle = pal.belly;
  ctx.beginPath();
  ctx.ellipse(s * 0.06, s * 0.14, s * 0.36, s * 0.2, 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.breast;
  ctx.beginPath();
  ctx.ellipse(s * 0.26, s * 0.06, s * 0.22, s * 0.18, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Folded wing resting along the flank
  ctx.fillStyle = pal.wing;
  ctx.beginPath();
  ctx.moveTo(s * 0.1, -s * 0.11);
  ctx.quadraticCurveTo(-s * 0.14, -s * 0.15, -s * 0.38, s * 0.04);
  ctx.quadraticCurveTo(-s * 0.12, s * 0.14, s * 0.12, s * 0.03);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Round head + beak + eye
  ctx.save();
  ctx.translate(s * 0.32, -s * 0.68 + breath * 0.5);
  ctx.rotate(b.headTilt);

  // Beak
  ctx.fillStyle = pal.beak;
  ctx.beginPath();
  ctx.moveTo(s * 0.18, -s * 0.04);
  ctx.lineTo(s * 0.36, s * 0.01);
  ctx.lineTo(s * 0.18, s * 0.06);
  ctx.closePath();
  ctx.fill();

  // Head
  ctx.fillStyle = pal.back;
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.21, 0, Math.PI * 2);
  ctx.fill();

  // Eye + tiny light glint
  ctx.fillStyle = pal.eye;
  ctx.beginPath();
  ctx.arc(s * 0.08, -s * 0.03, Math.max(1.1, s * 0.045), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.glint;
  ctx.beginPath();
  ctx.arc(s * 0.095, -s * 0.045, Math.max(0.45, s * 0.017), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

function drawFlyingBird(
  ctx: CanvasRenderingContext2D,
  b: Bird,
  pal: Palette
) {
  const s = b.size * b.depth;
  const dir = b.vx >= 0 ? 1 : -1;
  // Pitch gently along climb/descent without flipping upside down
  const pitch = Math.max(-0.42, Math.min(0.35, Math.atan2(b.vy, Math.abs(b.vx) + 0.6) * 0.6));
  // Flap in bursts with brief glides
  const gliding = b.state === "flying-away" && Math.sin(b.wingPhase * 0.16 + b.phase) > 0.68;
  const stroke = gliding ? 0.15 : Math.sin(b.wingPhase);

  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.scale(dir, 1);
  ctx.rotate(pitch);
  ctx.globalAlpha = b.alpha;

  // Back wing (slightly behind & offset in phase)
  const backTipY = -s * (0.15 + stroke * 0.78);
  ctx.fillStyle = pal.wing;
  ctx.globalAlpha = b.alpha * 0.78;
  ctx.beginPath();
  ctx.moveTo(s * 0.12, -s * 0.06);
  ctx.quadraticCurveTo(s * 0.02, backTipY * 0.75, -s * 0.36, backTipY);
  ctx.quadraticCurveTo(-s * 0.24, backTipY * 0.3, -s * 0.16, -s * 0.02);
  ctx.closePath();
  ctx.fill();

  // Trailing tail
  ctx.globalAlpha = b.alpha;
  ctx.fillStyle = pal.wing;
  ctx.beginPath();
  ctx.moveTo(-s * 0.36, -s * 0.03);
  ctx.lineTo(-s * 0.86, -s * 0.14);
  ctx.lineTo(-s * 0.8, s * 0.09);
  ctx.lineTo(-s * 0.34, s * 0.05);
  ctx.closePath();
  ctx.fill();

  // Streamlined side-profile body
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.42, s * 0.18, 0, 0, Math.PI * 2);
  ctx.fillStyle = pal.back;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = pal.belly;
  ctx.beginPath();
  ctx.ellipse(s * 0.05, s * 0.1, s * 0.34, s * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.breast;
  ctx.beginPath();
  ctx.ellipse(s * 0.24, s * 0.05, s * 0.2, s * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Head + beak + eye
  ctx.fillStyle = pal.beak;
  ctx.beginPath();
  ctx.moveTo(s * 0.5, -s * 0.06);
  ctx.lineTo(s * 0.68, -s * 0.02);
  ctx.lineTo(s * 0.5, s * 0.02);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = pal.back;
  ctx.beginPath();
  ctx.arc(s * 0.39, -s * 0.04, s * 0.15, 0, Math.PI * 2);
  ctx.fill();

  if (s >= 10) {
    ctx.fillStyle = pal.eye;
    ctx.beginPath();
    ctx.arc(s * 0.45, -s * 0.06, Math.max(0.9, s * 0.036), 0, Math.PI * 2);
    ctx.fill();
  }

  // Front wing sweeping dynamically
  const frontTipY = -s * (0.04 + stroke * 0.92);
  ctx.fillStyle = pal.wing;
  ctx.beginPath();
  ctx.moveTo(s * 0.14, 0);
  ctx.quadraticCurveTo(s * 0.06, frontTipY * 0.7, -s * 0.42, frontTipY);
  ctx.quadraticCurveTo(-s * 0.2, frontTipY * 0.25, -s * 0.14, s * 0.06);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function BirdFlock() {
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    const bgCtx = bgCanvas?.getContext("2d");
    const fgCtx = fgCanvas?.getContext("2d");
    if (!bgCanvas || !fgCanvas || !bgCtx || !fgCtx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let birds: Bird[] = [];
    let rafId = 0;
    let running = false;
    let last = 0;
    let lastScrollY = window.scrollY;
    let spawnCooldown = 1.5;

    function targetCount() {
      return width < 640 ? 3 : width < 1024 ? 4 : 6;
    }

    function makePerchedBird(el: HTMLElement, ratio: number, idx: number): Bird {
      const pos = perchCoords(el, ratio);
      return {
        state: "perched",
        species: idx % LIGHT_SPECIES.length,
        size: 21 + Math.random() * 5,
        facing: Math.random() < 0.5 ? 1 : -1,
        perchEl: el,
        perchRatio: ratio,
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        depth: 1,
        alpha: 1,
        phase: Math.random() * Math.PI * 2,
        wingPhase: Math.random() * Math.PI * 2,
        headTilt: 0,
        targetHeadTilt: 0,
        idleTimer: 1.5 + Math.random() * 3.5,
        hopT: 0,
        hopFromRatio: ratio,
        hopToRatio: ratio,
        restlessTimer: 16 + Math.random() * 20,
        arriveT: 1,
        startX: pos.x,
        startY: pos.y,
        ctrlX: pos.x,
        ctrlY: pos.y,
        startleDelay: -1,
        startleFromX: 0,
        startleFromY: 0,
      };
    }

    function launchBird(b: Bird, awayFromX: number, awayFromY: number) {
      b.state = "flying-away";
      b.perchEl = null;
      b.startleDelay = -1;
      b.hopT = 0;
      const dx = b.x - awayFromX;
      // Fly away from pointer (or randomly left/right) and up toward the forest canopy
      const side = Math.abs(dx) > 12 ? Math.sign(dx) : Math.random() < 0.5 ? 1 : -1;
      b.facing = side >= 0 ? 1 : -1;
      b.vx = side * (2.4 + Math.random() * 1.9);
      b.vy = -(1.8 + Math.random() * 1.6) - (b.y > awayFromY ? 0.3 : 0);
      b.wingPhase = 0;
    }

    function spawnArrivingBird(perches: HTMLElement[], idx: number): Bird | null {
      const slot = pickPerchSlot(perches, birds);
      if (!slot) return null;
      const dest = perchCoords(slot.el, slot.ratio);
      const fromLeft = Math.random() < 0.5;
      const startX = fromLeft ? -30 : width + 30;
      const startY = Math.max(20, dest.y - 120 - Math.random() * 160);
      const ctrlX = (startX + dest.x) * 0.5 + (Math.random() - 0.5) * 140;
      const ctrlY = Math.min(startY, dest.y) - 60 - Math.random() * 70;
      return {
        state: "arriving",
        species: idx % LIGHT_SPECIES.length,
        size: 21 + Math.random() * 5,
        facing: fromLeft ? 1 : -1,
        perchEl: slot.el,
        perchRatio: slot.ratio,
        x: startX,
        y: startY,
        vx: fromLeft ? 2.5 : -2.5,
        vy: 0.2,
        depth: 0.34,
        alpha: 0,
        phase: Math.random() * Math.PI * 2,
        wingPhase: Math.random() * Math.PI * 2,
        headTilt: 0,
        targetHeadTilt: 0,
        idleTimer: 1.8 + Math.random() * 3,
        hopT: 0,
        hopFromRatio: slot.ratio,
        hopToRatio: slot.ratio,
        restlessTimer: 16 + Math.random() * 20,
        arriveT: 0,
        startX,
        startY,
        ctrlX,
        ctrlY,
        startleDelay: -1,
        startleFromX: 0,
        startleFromY: 0,
      };
    }

    function seedVisiblePerches() {
      if (window.scrollY <= height * 0.25) return;
      const perches = getVisiblePerches(height);
      if (perches.length === 0) return;
      const desired = Math.min(targetCount(), perches.length * 2);
      const activeCount = birds.filter(
        (b) => b.state === "perched" || b.state === "arriving"
      ).length;
      for (let i = activeCount; i < desired; i++) {
        const slot = pickPerchSlot(perches, birds);
        if (!slot) break;
        birds.push(makePerchedBird(slot.el, slot.ratio, i));
      }
    }

    function resize() {
      width = document.documentElement.clientWidth || window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const c of [bgCanvas!, fgCanvas!]) {
        c.width = Math.floor(width * dpr);
        c.height = Math.floor(height * dpr);
        c.style.width = `${width}px`;
        c.style.height = `${height}px`;
      }
    }

    function step(dt: number, dtSec: number) {
      const heroHidden = window.scrollY <= height * 0.22;
      const perches = heroHidden ? [] : getVisiblePerches(height);

      // Update each bird
      for (let i = birds.length - 1; i >= 0; i--) {
        const b = birds[i];

        if (b.state === "perched") {
          if (
            heroHidden ||
            !b.perchEl ||
            !document.body.contains(b.perchEl) ||
            !isPerchUsable(b.perchEl, height)
          ) {
            launchBird(b, b.x, b.y + 40);
            continue;
          }

          // Pending staggered startle
          if (b.startleDelay >= 0) {
            b.startleDelay -= dtSec;
            if (b.startleDelay <= 0) {
              launchBird(b, b.startleFromX, b.startleFromY);
              continue;
            }
          }

          // Follow card top edge smoothly (including hover lift / scroll)
          if (b.hopT > 0) {
            b.hopT = Math.min(1, b.hopT + dtSec * 3.1);
            const curRatio =
              b.hopFromRatio + (b.hopToRatio - b.hopFromRatio) * b.hopT;
            const pos = perchCoords(b.perchEl, curRatio);
            b.x = pos.x;
            b.y = pos.y;
            if (b.hopT >= 1) {
              b.perchRatio = b.hopToRatio;
              b.hopT = 0;
            }
          } else {
            const pos = perchCoords(b.perchEl, b.perchRatio);
            b.x = pos.x;
            b.y = pos.y;
          }

          // Cute idle head turns & occasional tiny hop
          b.headTilt += (b.targetHeadTilt - b.headTilt) * Math.min(1, dtSec * 9);
          b.idleTimer -= dtSec;
          if (b.idleTimer <= 0) {
            b.idleTimer = 1.4 + Math.random() * 3.2;
            const roll = Math.random();
            if (roll < 0.45) {
              b.targetHeadTilt = (Math.random() - 0.5) * 0.38;
            } else if (roll < 0.72) {
              b.facing = b.facing === 1 ? -1 : 1;
              b.targetHeadTilt = 0;
            } else if (b.hopT === 0) {
              const delta = (Math.random() < 0.5 ? -1 : 1) * (0.04 + Math.random() * 0.06);
              const nextRatio = Math.max(0.08, Math.min(0.92, b.perchRatio + delta));
              b.facing = nextRatio >= b.perchRatio ? 1 : -1;
              b.hopFromRatio = b.perchRatio;
              b.hopToRatio = nextRatio;
              b.hopT = 0.001;
            }
          }

          // Occasional spontaneous flight into the trees
          b.restlessTimer -= dtSec;
          if (b.restlessTimer <= 0) {
            launchBird(b, b.x, b.y + 40);
          }
        } else if (b.state === "flying-away") {
          // Accelerate gently upward/outward while receding into the forest background
          b.vy -= 0.018 * dt;
          b.vx += Math.sin(b.wingPhase * 0.25 + b.phase) * 0.02 * dt;
          b.x += b.vx * dt * (0.55 + b.depth * 0.55);
          b.y += b.vy * dt * (0.55 + b.depth * 0.55);
          b.wingPhase += 0.48 * dt;
          b.depth = Math.max(0.22, b.depth - 0.0072 * dt);
          // Fade gently into the background canopy as depth shrinks
          b.alpha = Math.max(0, Math.min(1, (b.depth - 0.24) / 0.42));

          if (
            b.alpha <= 0.01 ||
            b.x < -80 ||
            b.x > width + 80 ||
            b.y < -80 ||
            b.y > height + 80
          ) {
            birds.splice(i, 1);
          }
        } else if (b.state === "arriving") {
          if (heroHidden || !b.perchEl || !document.body.contains(b.perchEl)) {
            launchBird(b, b.x, b.y + 40);
            continue;
          }
          const dest = perchCoords(b.perchEl, b.perchRatio);
          if (dest.y < 36 || dest.y > height - 40) {
            launchBird(b, b.x, b.y + 40);
            continue;
          }

          b.arriveT = Math.min(1, b.arriveT + dtSec * 0.52);
          // Ease out as the bird brakes to land on the box edge
          const u = 1 - Math.pow(1 - b.arriveT, 2.2);
          const inv = 1 - u;
          const nx = inv * inv * b.startX + 2 * inv * u * b.ctrlX + u * u * dest.x;
          const ny = inv * inv * b.startY + 2 * inv * u * b.ctrlY + u * u * dest.y;
          b.vx = nx - b.x;
          b.vy = ny - b.y;
          b.x = nx;
          b.y = ny;
          b.facing = b.vx >= 0 ? 1 : -1;
          b.depth = 0.34 + 0.66 * u;
          b.alpha = Math.min(1, u * 2.2);
          b.wingPhase += (0.42 + (1 - u) * 0.12) * dt;

          if (b.arriveT >= 1) {
            b.state = "perched";
            b.depth = 1;
            b.alpha = 1;
            b.x = dest.x;
            b.y = dest.y;
            b.vx = 0;
            b.vy = 0;
          }
        }
      }

      // Periodically glide a new bird in from the forest to perch on a visible box
      if (!heroHidden && perches.length > 0) {
        const activeCount = birds.filter(
          (b) => b.state === "perched" || b.state === "arriving"
        ).length;
        const desired = Math.min(targetCount(), perches.length * 2);
        if (activeCount === 0) {
          // Immediately place perched birds when scrolling into a new section (e.g. Contact)
          seedVisiblePerches();
          spawnCooldown = 2.0;
        } else if (activeCount < desired) {
          spawnCooldown -= dtSec;
          if (spawnCooldown <= 0) {
            const incoming = spawnArrivingBird(
              perches,
              Math.floor(Math.random() * LIGHT_SPECIES.length)
            );
            if (incoming) birds.push(incoming);
            spawnCooldown = 2.4 + Math.random() * 2.8;
          }
        }
      }
    }

    function drawFrame(t: number) {
      const isDark = document.documentElement.classList.contains("dark");
      const speciesList = isDark ? DARK_SPECIES : LIGHT_SPECIES;

      bgCtx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgCtx!.clearRect(0, 0, width, height);
      fgCtx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      fgCtx!.clearRect(0, 0, width, height);

      if (window.scrollY <= 12) return;

      for (const b of birds) {
        const pal = speciesList[b.species];
        const ctx = b.depth < 0.72 ? bgCtx! : fgCtx!;
        if (b.state === "perched") {
          drawPerchedBird(ctx, b, pal, t);
        } else {
          drawFlyingBird(ctx, b, pal);
        }
      }
      bgCtx!.globalAlpha = 1;
      fgCtx!.globalAlpha = 1;
    }

    function render(now: number) {
      const dt = Math.min(3, (now - (last || now)) / 16.67);
      const dtSec = dt / 60;
      last = now;
      const t = now * 0.001;

      if (!reducedMotion) {
        step(dt, dtSec);
      } else {
        // Static perched birds on visible cards under reduced motion
        birds = [];
        seedVisiblePerches();
      }
      drawFrame(reducedMotion ? 0 : t);

      if (running && !reducedMotion && (window.scrollY > 12 || birds.length > 0)) {
        rafId = requestAnimationFrame(render);
      } else {
        running = false;
      }
    }

    function start() {
      if (running || document.hidden) return;
      if (window.scrollY <= 12 && birds.length === 0) return;
      running = true;
      last = 0;
      rafId = requestAnimationFrame(render);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(rafId);
    }

    function startleNear(px: number, py: number, radius: number) {
      if (reducedMotion) return;
      for (const b of birds) {
        if (b.state !== "perched" || b.startleDelay >= 0) continue;
        const d = Math.hypot(b.x - px, b.y - py);
        if (d < radius) {
          b.startleDelay = d < radius * 0.55 ? 0 : 0.08 + Math.random() * 0.14;
          b.startleFromX = px;
          b.startleFromY = py;
        }
      }
    }

    function onPointerMove(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      startleNear(e.clientX, e.clientY, 105);
    }

    function onPointerDown(e: PointerEvent) {
      startleNear(e.clientX, e.clientY, 190);
    }

    function onScroll() {
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;

      if (window.scrollY <= 12) {
        if (reducedMotion) {
          birds = [];
          drawFrame(0);
        }
        return;
      }

      if (reducedMotion) {
        requestAnimationFrame(render);
        return;
      }

      // Seed perched birds the first time user enters bento/contact
      if (birds.length === 0 && window.scrollY > height * 0.25) {
        seedVisiblePerches();
      } else if (dy > 55) {
        // Brisk scroll startles a perched bird whose box is moving past
        for (const b of birds) {
          if (b.state === "perched" && Math.random() < 0.35) {
            b.startleDelay = Math.random() * 0.12;
            b.startleFromX = b.x;
            b.startleFromY = b.y + 40;
          }
        }
      }
      start();
    }

    function onResize() {
      resize();
      if (reducedMotion) requestAnimationFrame(render);
    }

    function onVisibility() {
      if (document.hidden) stop();
      else start();
    }

    resize();
    if (window.scrollY > height * 0.25) {
      seedVisiblePerches();
      if (reducedMotion) requestAnimationFrame(render);
      else start();
    }

    const themeObserver = reducedMotion
      ? new MutationObserver(() => {
          requestAnimationFrame(render);
        })
      : null;
    themeObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      themeObserver?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      <canvas
        ref={bgCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[5]"
      />
      <canvas
        ref={fgCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20"
      />
    </>
  );
}
