"use client";

import React, { useEffect } from "react";
import RuneCircle from "@/components/RuneCircle";

// Hextech summons: a gold rune circle draws itself, blue energy charges into
// the center, then it bursts and hands over to the match found card.
const CHARGE_AT = 900;
const BURST_AT = 1400;
const DONE_AT = 2100;

const MOTES = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 + (i % 2) * 0.2;
  const d = 230 + (i % 3) * 50;
  return {
    sx: `${Math.cos(a) * d}px`,
    sy: `${Math.sin(a) * d}px`,
    delay: 150 + (i % 5) * 110,
    size: 3 + (i % 3) * 2,
  };
});

export default function SummonIntro({
  onReveal,
  onDone,
}: {
  onReveal: () => void;
  onDone: () => void;
}) {
  useEffect(() => {
    const t1 = window.setTimeout(onReveal, BURST_AT + 60);
    const t2 = window.setTimeout(onDone, DONE_AT);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onReveal, onDone]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
      {/* Dim the page around the summons */}
      <div
        className="absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(1,10,19,0.8)_0%,rgba(1,10,19,0.6)_55%,rgba(1,10,19,0)_100%)]"
        style={{ animation: `summonFade ${DONE_AT}ms ease-out both` }}
      />

      {/* Rune circle: draws in, charges, then blows outward */}
      <div
        className="relative h-[300px] w-[300px] sm:h-[420px] sm:w-[420px]"
        style={{ animation: `summonCircleOut 500ms ease-in ${BURST_AT}ms both` }}
      >
        <RuneCircle drawIn />

        {/* Energy core in the middle */}
        <div
          className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#ffffff_0%,#cdfafa_18%,#0ac8b9_42%,rgba(10,200,185,0)_70%)]"
          style={{ animation: `summonCharge ${BURST_AT - CHARGE_AT + 200}ms ease-in ${CHARGE_AT - 200}ms both` }}
        />

        {/* Blue motes rushing into the core */}
        {MOTES.map((m, i) => (
          <span
            key={i}
            className="absolute left-1/2 top-1/2 rounded-full bg-[#cdfafa] shadow-[0_0_10px_3px_rgba(10,200,185,0.8)]"
            style={
              {
                width: m.size,
                height: m.size,
                marginLeft: -m.size / 2,
                marginTop: -m.size / 2,
                "--sx": m.sx,
                "--sy": m.sy,
                animation: `summonConverge 750ms cubic-bezier(0.55, 0, 0.9, 0.4) ${m.delay}ms both`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Burst: shockwave rings and a flash */}
      {[0, 120].map((d) => (
        <div
          key={d}
          className="absolute left-1/2 top-1/2 h-[300px] w-[300px] rounded-full border-2 border-[#cdfafa] shadow-[0_0_40px_rgba(10,200,185,0.8),inset_0_0_40px_rgba(10,200,185,0.6)] sm:h-[420px] sm:w-[420px]"
          style={{ animation: `summonShock 700ms ease-out ${BURST_AT + d}ms both` }}
        />
      ))}
      <div
        className="absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,#ffffff_0%,rgba(205,250,250,0.85)_30%,rgba(10,200,185,0)_100%)]"
        style={{ animation: `summonFlash 600ms ease-out ${BURST_AT}ms both` }}
      />
    </div>
  );
}
