"use client";

import { useEffect, useRef } from "react";

interface Patch {
  seg: number;
  side: number;
  radius: number;
  color: string;
}

interface Koi {
  x: number;
  y: number;
  angle: number;
  wander: number;
  speed: number;
  boost: number;
  size: number;
  phase: number;
  base: string;
  patches: Patch[];
  spine: { x: number; y: number }[];
}

interface Ripple {
  x: number;
  y: number;
  age: number;
}

const SEGMENTS = 11;
const PROFILE = [0.5, 0.82, 1, 0.98, 0.88, 0.74, 0.58, 0.42, 0.28, 0.17, 0.09];

const VARIETIES = [
  { base: "#f7f0e0", marks: ["#c9683a", "#c9683a", "#2f2823"] },
  { base: "#f7f0e0", marks: ["#d98a4e"] },
  { base: "#cf7440", marks: ["#f7f0e0"] },
  { base: "#e2b98a", marks: ["#f7f0e0", "#a8552c"] },
  { base: "#7e9b7d", marks: ["#eef0e2"] },
  { base: "#35302b", marks: ["#d98a4e", "#f7f0e0"] },
];

function angleDiff(a: number, b: number) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function makeKoi(width: number, height: number, i: number): Koi {
  const variety = VARIETIES[i % VARIETIES.length];
  const size = 54 + Math.random() * 44;
  const x = Math.random() * width;
  const y = Math.random() * height;
  const angle = Math.random() * Math.PI * 2;
  const spacing = size / SEGMENTS;
  const patches: Patch[] = Array.from(
    { length: 2 + Math.floor(Math.random() * 3) },
    () => ({
      seg: 1 + Math.floor(Math.random() * 7),
      side: (Math.random() - 0.5) * 0.9,
      radius: 0.07 + Math.random() * 0.09,
      color: variety.marks[Math.floor(Math.random() * variety.marks.length)],
    })
  );
  return {
    x,
    y,
    angle,
    wander: 0,
    speed: 0.45 + Math.random() * 0.4,
    boost: 0,
    size,
    phase: Math.random() * Math.PI * 2,
    base: variety.base,
    patches,
    spine: Array.from({ length: SEGMENTS }, (_, s) => ({
      x: x - Math.cos(angle) * spacing * s,
      y: y - Math.sin(angle) * spacing * s,
    })),
  };
}

function fin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.55, -width, length, 0);
  ctx.quadraticCurveTo(length * 0.55, width, 0, 0);
  ctx.fill();
  ctx.restore();
}

export function KoiPond() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !section || !ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let koi: Koi[] = [];
    const ripples: Ripple[] = [];
    const pointer = { x: 0, y: 0, active: false };
    let rafId = 0;
    let running = false;
    let inView = false;
    let last = 0;

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.floor(width * dpr);
      canvas!.height = Math.floor(height * dpr);
      const count = Math.max(3, Math.min(9, Math.round(width / 190)));
      koi = Array.from({ length: count }, (_, i) => makeKoi(width, height, i));
    }

    function bodyPath(k: Koi, dx: number, dy: number) {
      const left: { x: number; y: number }[] = [];
      const right: { x: number; y: number }[] = [];
      for (let i = 0; i < SEGMENTS; i++) {
        const a = k.spine[Math.max(0, i - 1)];
        const b = k.spine[Math.min(SEGMENTS - 1, i + 1)];
        const len = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        const nx = -(a.y - b.y) / len;
        const ny = (a.x - b.x) / len;
        const w = k.size * 0.15 * PROFILE[i];
        left.push({ x: k.spine[i].x + nx * w + dx, y: k.spine[i].y + ny * w + dy });
        right.push({ x: k.spine[i].x - nx * w + dx, y: k.spine[i].y - ny * w + dy });
      }
      const nose = {
        x: k.spine[0].x + Math.cos(k.angle) * k.size * 0.08 + dx,
        y: k.spine[0].y + Math.sin(k.angle) * k.size * 0.08 + dy,
      };
      const outline = [nose, ...left, ...right.reverse()];
      ctx!.beginPath();
      const n = outline.length;
      ctx!.moveTo(
        (outline[n - 1].x + outline[0].x) / 2,
        (outline[n - 1].y + outline[0].y) / 2
      );
      for (let i = 0; i < n; i++) {
        const next = outline[(i + 1) % n];
        ctx!.quadraticCurveTo(
          outline[i].x,
          outline[i].y,
          (outline[i].x + next.x) / 2,
          (outline[i].y + next.y) / 2
        );
      }
      ctx!.closePath();
    }

    function drawKoi(k: Koi, t: number, alpha: number, isDark: boolean) {
      const tail = k.spine[SEGMENTS - 1];
      const beforeTail = k.spine[SEGMENTS - 2];
      const tailAngle = Math.atan2(tail.y - beforeTail.y, tail.x - beforeTail.x);
      const flick = Math.sin(t * 3.2 + k.phase) * 0.32;
      const shoulder = k.spine[2];
      const bodyAngle = Math.atan2(
        k.spine[1].y - k.spine[3].y,
        k.spine[1].x - k.spine[3].x
      );
      const finSway = Math.sin(t * 2 + k.phase) * 0.18;

      // Soft shadow on the pond floor
      ctx!.globalAlpha = alpha * (isDark ? 0.3 : 0.1);
      ctx!.fillStyle = isDark ? "#000000" : "#2a221d";
      bodyPath(k, k.size * 0.1, k.size * 0.14);
      ctx!.fill();

      // Translucent fins and tail
      ctx!.globalAlpha = alpha * 0.5;
      ctx!.fillStyle = k.base;
      fin(ctx!, tail.x, tail.y, tailAngle + 0.42 + flick, k.size * 0.36, k.size * 0.1);
      fin(ctx!, tail.x, tail.y, tailAngle - 0.42 + flick, k.size * 0.36, k.size * 0.1);
      fin(ctx!, shoulder.x, shoulder.y, bodyAngle + Math.PI - 0.95 - finSway, k.size * 0.26, k.size * 0.08);
      fin(ctx!, shoulder.x, shoulder.y, bodyAngle + Math.PI + 0.95 + finSway, k.size * 0.26, k.size * 0.08);

      // Body with clipped markings
      ctx!.save();
      ctx!.globalAlpha = alpha * (isDark ? 0.8 : 0.9);
      bodyPath(k, 0, 0);
      ctx!.fillStyle = k.base;
      ctx!.fill();
      ctx!.clip();
      for (const p of k.patches) {
        const s = k.spine[p.seg];
        const a = k.spine[p.seg - 1];
        const len = Math.hypot(a.x - s.x, a.y - s.y) || 1;
        const nx = -(a.y - s.y) / len;
        const ny = (a.x - s.x) / len;
        ctx!.fillStyle = p.color;
        ctx!.beginPath();
        ctx!.arc(
          s.x + nx * p.side * k.size * 0.14,
          s.y + ny * p.side * k.size * 0.14,
          k.size * p.radius,
          0,
          Math.PI * 2
        );
        ctx!.fill();
      }
      ctx!.restore();
    }

    function step(k: Koi, dt: number, t: number) {
      k.wander += (Math.random() - 0.5) * 0.09 * dt;
      k.wander *= 0.985;
      let target = k.angle + k.wander;

      const margin = Math.min(110, width * 0.14);
      if (
        k.x < margin ||
        k.x > width - margin ||
        k.y < margin ||
        k.y > height - margin
      ) {
        target = Math.atan2(height / 2 - k.y, width / 2 - k.x);
      }

      if (pointer.active) {
        const dx = pointer.x - k.x;
        const dy = pointer.y - k.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 300 && dist > 46) {
          target = Math.atan2(dy, dx);
        } else if (dist <= 46) {
          target = Math.atan2(dy, dx) + Math.PI / 2;
        }
      }

      for (const r of ripples) {
        if (r.age > 0.5) continue;
        const dx = k.x - r.x;
        const dy = k.y - r.y;
        if (Math.hypot(dx, dy) < 190) {
          target = Math.atan2(dy, dx);
          k.boost = 2.6;
        }
      }

      const turn = angleDiff(k.angle, target);
      const maxTurn = (0.022 + k.boost * 0.03) * dt;
      k.angle += Math.max(-maxTurn, Math.min(maxTurn, turn));
      k.boost *= Math.pow(0.965, dt);

      const heading = k.angle + Math.sin(t * 3.2 + k.phase) * 0.2;
      const v = (k.speed + k.boost) * dt;
      k.x += Math.cos(heading) * v;
      k.y += Math.sin(heading) * v;

      const spacing = k.size / SEGMENTS;
      k.spine[0].x = k.x;
      k.spine[0].y = k.y;
      for (let i = 1; i < SEGMENTS; i++) {
        const prev = k.spine[i - 1];
        const cur = k.spine[i];
        const a = Math.atan2(cur.y - prev.y, cur.x - prev.x);
        cur.x = prev.x + Math.cos(a) * spacing;
        cur.y = prev.y + Math.sin(a) * spacing;
      }
    }

    function render(now: number) {
      const dt = Math.min(3, (now - (last || now)) / 16.67);
      last = now;
      const t = now * 0.001;
      const isDark = document.documentElement.classList.contains("dark");

      // Fade the pond in as the contact screen settles into view
      const rect = canvas!.getBoundingClientRect();
      const alpha = Math.max(
        0,
        Math.min(1, 1.25 - Math.abs(rect.top) / (window.innerHeight * 0.5))
      );

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, width, height);

      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.age += 0.012 * dt;
        if (r.age >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        ctx!.strokeStyle = isDark ? "#9bc09a" : "#4f7350";
        ctx!.lineWidth = 1.4;
        for (let ring = 0; ring < 3; ring++) {
          const p = r.age - ring * 0.14;
          if (p <= 0) continue;
          ctx!.globalAlpha = alpha * 0.4 * (1 - p) * (1 - r.age);
          ctx!.beginPath();
          ctx!.arc(r.x, r.y, 8 + p * 150, 0, Math.PI * 2);
          ctx!.stroke();
        }
      }

      for (const k of koi) {
        if (!reducedMotion) step(k, dt, t);
        drawKoi(k, reducedMotion ? 0 : t, alpha, isDark);
      }
      ctx!.globalAlpha = 1;

      if (running && !reducedMotion) {
        rafId = requestAnimationFrame(render);
      } else {
        running = false;
      }
    }

    function start() {
      if (running || !inView || document.hidden) return;
      running = true;
      last = 0;
      rafId = requestAnimationFrame(render);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(rafId);
    }

    function toLocal(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function onPointerMove(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const p = toLocal(e);
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.active = true;
    }

    function onPointerLeave() {
      pointer.active = false;
    }

    function onPointerDown(e: PointerEvent) {
      if ((e.target as HTMLElement).closest("a, button")) return;
      const p = toLocal(e);
      ripples.push({ x: p.x, y: p.y, age: 0 });
      if (ripples.length > 6) ripples.shift();
    }

    function onResize() {
      resize();
      if (reducedMotion && inView) requestAnimationFrame(render);
    }

    function onVisibility() {
      if (document.hidden) stop();
      else start();
    }

    resize();

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) start();
        else stop();
      },
      { threshold: 0.05 }
    );
    observer.observe(section);

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    section.addEventListener("pointermove", onPointerMove);
    section.addEventListener("pointerleave", onPointerLeave);
    section.addEventListener("pointerdown", onPointerDown);

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
      section.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-1/2 h-full w-screen -translate-x-1/2"
    />
  );
}
