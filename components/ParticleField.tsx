"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

type Particle = { x: number; y: number; vx: number; vy: number; r: number; hot: boolean };
type Streak = { x: number; y: number; len: number; speed: number; alpha: number };

const LINK_DISTANCE = 150;
const MOUSE_DISTANCE = 190;
const STREAK_ANGLE = (-32 * Math.PI) / 180; // slanted, like the angled cuts in the artwork

/**
 * Full-screen canvas: drifting particles joined by thin lines, a few slow diagonal
 * streaks, and a pull toward the cursor. Sits behind the content, ignores pointer events.
 */
export default function ParticleField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let particles: Particle[] = [];
    let streaks: Streak[] = [];
    const mouse = { x: -9999, y: -9999 };

    const spawnStreak = (anywhere: boolean): Streak => ({
      x: anywhere ? Math.random() * w : -200,
      y: anywhere ? Math.random() * h : Math.random() * h * 1.4,
      len: 180 + Math.random() * 260,
      speed: 0.35 + Math.random() * 0.55,
      alpha: 0.14 + Math.random() * 0.2,
    });

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(110, Math.round((w * h) / 15000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: 1 + Math.random() * 1.6,
        hot: Math.random() < 0.35,
      }));
      streaks = Array.from({ length: w < 640 ? 3 : 6 }, () => spawnStreak(true));
    };

    const draw = (dt: number, step: boolean) => {
      ctx.clearRect(0, 0, w, h);

      // streaks
      const dx = Math.cos(STREAK_ANGLE);
      const dy = Math.sin(STREAK_ANGLE);
      for (let i = 0; i < streaks.length; i++) {
        const s = streaks[i];
        if (step) {
          s.x += dx * s.speed * 60 * (dt / 60);
          s.y += dy * s.speed * 60 * (dt / 60);
          if (s.x - s.len > w + 100 || s.y + s.len < -100) streaks[i] = spawnStreak(false);
        }
        const g = ctx.createLinearGradient(s.x - dx * s.len, s.y - dy * s.len, s.x, s.y);
        g.addColorStop(0, "rgba(255,70,84,0)");
        g.addColorStop(1, `rgba(255,70,84,${s.alpha})`);
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(s.x - dx * s.len, s.y - dy * s.len);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }

      // move
      if (step) {
        for (const p of particles) {
          const mdx = p.x - mouse.x;
          const mdy = p.y - mouse.y;
          const md = Math.hypot(mdx, mdy);
          if (md < 110 && md > 0) {
            p.vx += (mdx / md) * 0.02 * dt;
            p.vy += (mdy / md) * 0.02 * dt;
          }
          p.vx *= 0.995;
          p.vy *= 0.995;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.x < -10) p.x = w + 10;
          else if (p.x > w + 10) p.x = -10;
          if (p.y < -10) p.y = h + 10;
          else if (p.y > h + 10) p.y = -10;
        }
      }

      // links between particles
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK_DISTANCE) {
            ctx.strokeStyle = `rgba(255,255,255,${(1 - d / LINK_DISTANCE) * 0.22})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        // links to the cursor, in accent red
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < MOUSE_DISTANCE) {
          ctx.strokeStyle = `rgba(255,70,84,${(1 - md / MOUSE_DISTANCE) * 0.6})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      // dots
      for (const p of particles) {
        ctx.fillStyle = p.hot ? "rgba(255,70,84,0.9)" : "rgba(255,255,255,0.65)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / (1000 / 60), 3); // 1 = one 60fps frame
      last = now;
      draw(dt, true);
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    const onResize = () => {
      setup();
      if (reduced) draw(0, false);
    };

    setup();
    if (reduced) {
      draw(0, false); // one still frame, no loop
    } else {
      raf = requestAnimationFrame(frame);
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
    };
  }, [reduced]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
