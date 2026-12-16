import React from "react";

// Gold hextech rune circle. Each ring is its own layer so it can spin on its own.
// drawIn: strokes draw themselves on mount.

const GOLD = "#c8aa6e";
const GOLD_DARK = "#785a28";

const hexPoints = (r: number, offset = 0) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + offset;
    return `${(100 + Math.cos(a) * r).toFixed(2)},${(100 + Math.sin(a) * r).toFixed(2)}`;
  }).join(" ");

const triPoints = (r: number, offset: number) =>
  Array.from({ length: 3 }, (_, i) => {
    const a = ((Math.PI * 2) / 3) * i + offset;
    return `${(100 + Math.cos(a) * r).toFixed(2)},${(100 + Math.sin(a) * r).toFixed(2)}`;
  }).join(" ");

export default function RuneCircle({ drawIn = false, className = "" }: { drawIn?: boolean; className?: string }) {
  const draw = (delay: number, dur = 700): React.SVGProps<SVGElement> =>
    drawIn
      ? ({
          pathLength: 1,
          strokeDasharray: 1,
          style: { animation: `summonDraw ${dur}ms ease-out ${delay}ms both` },
        } as React.SVGProps<SVGElement>)
      : {};

  const layer = "absolute inset-0 h-full w-full overflow-visible";

  return (
    <div className={`absolute inset-0 ${className}`}>
      {/* Outer ring with tick marks, slow clockwise spin */}
      <div className="absolute inset-0" style={{ animation: "summonSpin 40s linear infinite" }}>
        <svg viewBox="0 0 200 200" className={layer}>
          <circle cx="100" cy="100" r="97" fill="none" stroke={GOLD} strokeWidth="0.9" {...(draw(0, 800) as object)} />
          <circle cx="100" cy="100" r="92" fill="none" stroke={GOLD_DARK} strokeWidth="2.4" strokeDasharray="0.6 3.2" opacity="0.9" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (Math.PI / 6) * i;
            const x = 100 + Math.cos(a) * 97;
            const y = 100 + Math.sin(a) * 97;
            return (
              <rect
                key={i}
                x={x - 2}
                y={y - 2}
                width="4"
                height="4"
                fill={i % 3 === 0 ? "#f0e6d2" : GOLD}
                transform={`rotate(45 ${x} ${y})`}
                style={drawIn ? { animation: `summonPop 300ms ease-out ${300 + i * 30}ms both` } : undefined}
              />
            );
          })}
        </svg>
      </div>

      {/* Middle ring and hexagram, counter spin */}
      <div className="absolute inset-0" style={{ animation: "summonSpin 26s linear infinite reverse" }}>
        <svg viewBox="0 0 200 200" className={layer}>
          <circle cx="100" cy="100" r="78" fill="none" stroke={GOLD} strokeWidth="0.7" opacity="0.8" {...(draw(150) as object)} />
          <polygon points={triPoints(78, -Math.PI / 2)} fill="none" stroke={GOLD} strokeWidth="0.8" opacity="0.75" {...(draw(250) as object)} />
          <polygon points={triPoints(78, Math.PI / 2)} fill="none" stroke={GOLD} strokeWidth="0.8" opacity="0.75" {...(draw(330) as object)} />
        </svg>
      </div>

      {/* Inner hexagon and teal ring */}
      <div className="absolute inset-0" style={{ animation: "summonSpin 18s linear infinite" }}>
        <svg viewBox="0 0 200 200" className={layer}>
          <polygon points={hexPoints(44, Math.PI / 6)} fill="none" stroke={GOLD} strokeWidth="1" {...(draw(400) as object)} />
          <circle cx="100" cy="100" r="36" fill="none" stroke="#0ac8b9" strokeWidth="0.8" opacity="0.9" {...(draw(500) as object)} />
          <circle cx="100" cy="100" r="31" fill="none" stroke="#0ac8b9" strokeWidth="2" strokeDasharray="6 4" opacity="0.4" />
        </svg>
      </div>
    </div>
  );
}
