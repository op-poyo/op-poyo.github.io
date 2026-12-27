"use client";

import { useEffect, useRef } from "react";

interface Bird {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  cruise: number;
  body: number;
}

const LIGHT_BODIES = ["#5d4e40", "#8d6d52", "#4f7350", "#3e342c"];
const DARK_BODIES = ["#d9cdb9", "#b69374", "#9bc09a", "#efe9de"];

export function BirdFlock() {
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
    let birds: Bird[] = [];
    const pointer = { x: 0, y: 0, active: false };
    let startle: { x: number; y: number; life: number } | null = null;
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
      const count = Math.max(14, Math.min(40, Math.round(width / 36)));
      const heading = Math.random() * Math.PI * 2;
      birds = Array.from({ length: count }, (_, i) => {
        const a = heading + (Math.random() - 0.5) * 1.2;
        const cruise = 1.25 + Math.random() * 0.7;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(a) * cruise,
          vy: Math.sin(a) * cruise,
          size: 10 + Math.random() * 6,
          phase: Math.random() * Math.PI * 2,
          cruise,
          body: i % LIGHT_BODIES.length,
        };
      });
    }

    function step(b: Bird, dt: number) {
      let sepX = 0;
      let sepY = 0;
      let aliX = 0;
      let aliY = 0;
      let cohX = 0;
      let cohY = 0;
      let neighbours = 0;

      for (const o of birds) {
        if (o === b) continue;
        const dx = o.x - b.x;
        const dy = o.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > 120 * 120 || d2 === 0) continue;
        const d = Math.sqrt(d2);
        neighbours++;
        aliX += o.vx;
        aliY += o.vy;
        cohX += dx;
        cohY += dy;
        if (d < 34) {
          sepX -= (dx / d) * (34 - d);
          sepY -= (dy / d) * (34 - d);
        }
      }

      let ax = sepX * 0.004;
      let ay = sepY * 0.004;
      if (neighbours > 0) {
        ax += (aliX / neighbours - b.vx) * 0.03 + (cohX / neighbours) * 0.00035;
        ay += (aliY / neighbours - b.vy) * 0.03 + (cohY / neighbours) * 0.00035;
      }

      // Gentle wandering so the flock keeps reshaping
      ax += (Math.random() - 0.5) * 0.05;
      ay += (Math.random() - 0.5) * 0.05;

      if (pointer.active) {
        const dx = pointer.x - b.x;
        const dy = pointer.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d > 60 && d < 380) {
          ax += (dx / d) * 0.035;
          ay += (dy / d) * 0.035;
        }
      }

      if (startle) {
        const dx = b.x - startle.x;
        const dy = b.y - startle.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 260) {
          const force = (1 - d / 260) * 0.9 * startle.life;
          ax += (dx / d) * force;
          ay += (dy / d) * force;
        }
      }

      b.vx += ax * dt;
      b.vy += ay * dt;

      // Ease speed back toward each bird's cruising pace
      const speed = Math.hypot(b.vx, b.vy) || 0.001;
      const target = speed + (b.cruise - speed) * 0.04 * dt;
      const clamped = Math.min(target, 5.5);
      b.vx = (b.vx / speed) * clamped;
      b.vy = (b.vy / speed) * clamped;

      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.phase += (0.2 + clamped * 0.07) * dt;

      const pad = 24;
      if (b.x < -pad) b.x = width + pad;
      else if (b.x > width + pad) b.x = -pad;
      if (b.y < -pad) b.y = height + pad;
      else if (b.y > height + pad) b.y = -pad;
    }

    function drawBird(b: Bird, alpha: number, isDark: boolean) {
      const s = b.size;
      // Flap in bursts, glide in between
      const gliding = Math.sin(b.phase * 0.11 + b.size) > 0.55;
      const flap = gliding ? 0.92 : 0.25 + 0.75 * Math.abs(Math.cos(b.phase));
      const span = s * 1.15 * flap;
      const color = (isDark ? DARK_BODIES : LIGHT_BODIES)[b.body];

      ctx!.save();
      ctx!.translate(b.x, b.y);
      ctx!.rotate(Math.atan2(b.vy, b.vx));
      ctx!.fillStyle = color;

      // Wings
      ctx!.globalAlpha = alpha * 0.72;
      for (const side of [-1, 1]) {
        ctx!.beginPath();
        ctx!.moveTo(s * 0.3, 0);
        ctx!.quadraticCurveTo(s * 0.25, side * span * 0.7, -s * 0.35, side * span);
        ctx!.quadraticCurveTo(-s * 0.2, side * span * 0.35, -s * 0.3, 0);
        ctx!.closePath();
        ctx!.fill();
      }

      // Tail, body and head
      ctx!.globalAlpha = alpha;
      ctx!.beginPath();
      ctx!.moveTo(-s * 0.4, 0);
      ctx!.lineTo(-s * 0.95, -s * 0.2);
      ctx!.lineTo(-s * 0.95, s * 0.2);
      ctx!.closePath();
      ctx!.fill();
      ctx!.beginPath();
      ctx!.ellipse(0, 0, s * 0.55, s * 0.2, 0, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.beginPath();
      ctx!.arc(s * 0.52, 0, s * 0.17, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.restore();
    }

    function render(now: number) {
      const dt = Math.min(3, (now - (last || now)) / 16.67);
      last = now;
      const isDark = document.documentElement.classList.contains("dark");

      // Fade the flock in as the contact screen settles into view (instant under reduced motion)
      const rect = canvas!.getBoundingClientRect();
      const alpha = reducedMotion
        ? 1
        : Math.max(
            0,
            Math.min(1, 1.25 - Math.abs(rect.top) / (window.innerHeight * 0.5))
          );

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, width, height);

      if (startle) {
        startle.life -= 0.03 * dt;
        if (startle.life <= 0) startle = null;
      }

      for (const b of birds) {
        if (!reducedMotion) step(b, dt);
        drawBird(b, alpha, isDark);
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
      startle = { ...toLocal(e), life: 1 };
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

    const themeObserver = reducedMotion
      ? new MutationObserver(() => {
          if (inView) requestAnimationFrame(render);
        })
      : null;
    themeObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    section.addEventListener("pointermove", onPointerMove);
    section.addEventListener("pointerleave", onPointerLeave);
    section.addEventListener("pointerdown", onPointerDown);

    return () => {
      stop();
      observer.disconnect();
      themeObserver?.disconnect();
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
