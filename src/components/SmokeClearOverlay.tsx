"use client";

import React, { useEffect, useRef } from "react";
import { getOverlaySmokeImages } from "@/lib/smokeParticles";

// Timeline (seconds from the rocket impact). Compressed from 1.2/2.6/4.4 —
// the full cover-to-clear cycle felt sluggish, so the whole thing now runs
// noticeably faster end to end.
const BUILD_END = 0.9; // smoke fully covers the screen
const CLEAR_START = 2.0; // page has swapped underneath (swap happens at 1.7s)
const CLEAR_END = 3.1;

interface Puff {
  dirX: number;
  dirY: number;
  reach: number;
  drift: number;
  size0: number;
  size1: number;
  rot: number;
  spin: number;
  alpha: number;
  img: HTMLCanvasElement;
}

const smoothstep = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/**
 * Full-screen smoke screen that starts at the rocket impact, covers the page
 * swap, then thins out over the new content. It stays mounted the whole time,
 * so the smoke never cuts out and comes back.
 */
export default function SmokeClearOverlay({ onDone }: { onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isMobile =
      window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;

    let w = 0;
    let h = 0;
    const resize = () => {
      // Soft smoke doesn't need >1x resolution; keeping dpr=1 cuts fillrate up to 4x
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const images = getOverlaySmokeImages();

    const big = Math.max(w, h);
    // Lighter than before (20/30) — fewer puffs to draw every frame, for a
    // smoother clear now that it also has less time to run in.
    const puffCount = isMobile ? 14 : 22;
    const puffs: Puff[] = Array.from({ length: puffCount }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const size1 = big * (0.45 + Math.random() * 0.35);
      return {
        dirX: Math.cos(angle),
        dirY: Math.sin(angle),
        // sqrt spreads puffs evenly over the screen instead of bunching in the middle
        reach: Math.sqrt(Math.random()) * 0.75,
        drift: 60 + Math.random() * 110,
        size0: size1 * 0.12,
        size1,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.5,
        alpha: 0.8 + Math.random() * 0.2,
        img: images[i % images.length],
      };
    });

    const start = performance.now();
    let frame = 0;

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      if (t >= CLEAR_END) {
        onDoneRef.current();
        return;
      }

      const cx = w / 2;
      const cy = h * 0.45;
      const build = smoothstep(t / BUILD_END);
      const clear = smoothstep((t - CLEAR_START) / (CLEAR_END - CLEAR_START));
      // Billow out fast, then slow down, like the 3D smoke under it
      const spread = 1 - Math.exp(-t * 2.4);
      const grow = 1 - Math.exp(-t * 2.8);

      ctx.clearRect(0, 0, w, h);

      // Flat haze fills any gaps between puffs while the page swaps
      const haze = 0.88 * smoothstep((t - 0.25) / 1.0) * (1 - clear);
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(66, 69, 76, ${haze})`;
      ctx.fillRect(0, 0, w, h);

      const fade = build * Math.pow(1 - clear, 1.3);
      for (const p of puffs) {
        const extra = Math.max(0, t - CLEAR_START) * p.drift;
        const dist = p.reach * spread;
        const x = cx + p.dirX * (dist * w + extra);
        const y = cy + p.dirY * (dist * h + extra * 0.7) - extra * 0.25;
        const size = p.size0 + (p.size1 - p.size0) * grow + extra * 0.6;
        ctx.globalAlpha = p.alpha * fade;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(p.rot + p.spin * t);
        ctx.drawImage(p.img, -size / 2, -size / 2, size, size);
        ctx.restore();
      }

      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-50 w-full h-full pointer-events-none"
    />
  );
}
