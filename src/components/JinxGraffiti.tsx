"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";

// Jinx graffiti tags that sit in the gap between two screens.
// The parent must be `relative`; this fills the space just above it,
// so it adds no extra height to the page.

interface Tag {
  src: string;
  w: number; // native pixel size of the cut-out
  h: number;
  left: string; // center point, % of the strip
  top: string;
  size: number; // display width in px on desktop
  rotate: number;
  glow: string;
  hideOnPhone?: boolean;
}

const T = (name: string, w: number, h: number) => ({ src: `/images/jinx/${name}.png`, w, h });

const LAYOUTS: Tag[][] = [
  [
    { ...T("get-jinxed", 172, 108), left: "50%", top: "50%", size: 150, rotate: -6, glow: "#5ad8f0" },
    { ...T("smiley", 98, 110), left: "18%", top: "40%", size: 58, rotate: -14, glow: "#5ad8f0" },
    { ...T("heart", 74, 72), left: "32%", top: "78%", size: 34, rotate: 10, glow: "#b5f05a", hideOnPhone: true },
    { ...T("bullet", 68, 44), left: "68%", top: "80%", size: 38, rotate: -22, glow: "#ff4fa8", hideOnPhone: true },
    { ...T("star", 146, 156), left: "82%", top: "38%", size: 70, rotate: 12, glow: "#5ad8f0" },
  ],
  [
    { ...T("grin", 106, 115), left: "20%", top: "45%", size: 70, rotate: -10, glow: "#ff4fa8" },
    { ...T("x", 92, 138), left: "36%", top: "62%", size: 30, rotate: 14, glow: "#2ab0f5", hideOnPhone: true },
    { ...T("was-here", 284, 306), left: "52%", top: "48%", size: 118, rotate: 5, glow: "#ff4fa8" },
    { ...T("wing", 245, 186), left: "80%", top: "52%", size: 110, rotate: -8, glow: "#b5f05a" },
  ],
  [
    { ...T("skull", 192, 186), left: "22%", top: "48%", size: 84, rotate: 8, glow: "#d77ae8" },
    { ...T("heart", 74, 72), left: "40%", top: "28%", size: 30, rotate: -16, glow: "#b5f05a", hideOnPhone: true },
    { ...T("pow", 186, 88), left: "56%", top: "56%", size: 130, rotate: -7, glow: "#ff4fa8" },
    { ...T("bear", 118, 120), left: "82%", top: "42%", size: 62, rotate: 15, glow: "#5ad8f0" },
  ],
  [
    { ...T("bullet", 68, 44), left: "22%", top: "42%", size: 46, rotate: 18, glow: "#ff4fa8", hideOnPhone: true },
    { ...T("star", 146, 156), left: "50%", top: "54%", size: 108, rotate: -10, glow: "#5ad8f0" },
    { ...T("wing", 245, 186), left: "78%", top: "40%", size: 92, rotate: 9, glow: "#b5f05a" },
    { ...T("smiley", 98, 110), left: "14%", top: "72%", size: 48, rotate: -8, glow: "#2ab0f5", hideOnPhone: true },
  ],
];

export default function JinxGraffiti({ variant }: { variant: 0 | 1 | 2 | 3 }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          obs.disconnect();
        }
      },
      { threshold: 0.6 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-full z-10 mx-auto h-20 max-w-4xl [--tag-scale:0.72] sm:h-28 sm:[--tag-scale:1]"
    >
      {LAYOUTS[variant].map((tag, i) => (
        <div
          key={`${tag.src}-${i}`}
          className={`absolute ${tag.hideOnPhone ? "hidden sm:block" : ""}`}
          style={{
            left: tag.left,
            top: tag.top,
            width: `calc(${tag.size}px * var(--tag-scale))`,
            transform: `translate(-50%, -50%) rotate(${tag.rotate}deg)`,
          }}
        >
          <div
            className={shown ? "jinx-tag-spray" : "opacity-0"}
            style={{
              animationDelay: `${i * 120}ms`,
              filter: `drop-shadow(0 0 6px ${tag.glow}aa) drop-shadow(0 0 16px ${tag.glow}55)`,
            }}
          >
            <Image
              src={tag.src}
              alt=""
              width={tag.w}
              height={tag.h}
              className="jinx-tag-wobble h-auto w-full"
              style={{ animationDelay: `${i * 0.7}s` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
