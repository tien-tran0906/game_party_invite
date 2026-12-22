"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronDown, Sparkles, type LucideIcon } from "lucide-react";
import { COSTUMES, type Costume } from "@/lib/costumes";

const AUTO_ROTATE_MS = 3400;

/** Shortest signed distance from `index` to slot `i` on a ring of `count` slots. */
function ringOffset(i: number, index: number, count: number) {
  const half = count / 2;
  let offset = i - index;
  while (offset > half) offset -= count;
  while (offset <= -half) offset += count;
  return offset;
}

/**
 * Cyberpunk holographic carousel: League of Legends / GTA costumes ride a
 * rotating ring of light. The front slot is sharp and bright; the rest fall
 * away into the haze on either side. Click a side card, a dot, or an arrow to
 * spin the ring to it.
 *
 * Beyond the static seed list, this also calls /api/dressup on mount, which
 * scans public/images/dressup/ and returns one entry per real image file
 * found there — so dropping a real costume photo into that folder makes it
 * appear here automatically, no code change needed. Discovered entries carry
 * no `theme`/`icon`, so CostumeCard falls back to a neutral holo-badge look
 * for them instead of a themed one.
 */
export default function DressUpStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const [costumes, setCostumes] = useState<Costume[]>(COSTUMES);
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const count = costumes.length;

  useEffect(() => {
    let cancelled = false;
    fetch("/api/dressup")
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((data: { items?: Costume[] }) => {
        if (cancelled) return;
        const claimed = new Set(COSTUMES.map((c) => c.src).filter(Boolean));
        const discovered = (Array.isArray(data.items) ? data.items : []).filter(
          (item) => !claimed.has(item.src)
        );
        if (discovered.length) {
          setCostumes([...COSTUMES, ...discovered]);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries[0].isIntersecting),
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const goTo = useCallback(
    (next: number) => {
      setIndex(((next % count) + count) % count);
    },
    [count]
  );

  useEffect(() => {
    if (!inView || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, AUTO_ROTATE_MS);
    return () => window.clearInterval(timer);
    // Re-arm the timer whenever the visitor manually jumps slots, so the next
    // auto-advance is a full interval away instead of landing right after a click.
  }, [inView, index, count]);

  const safeIndex = count ? index % count : 0;
  const active = costumes[safeIndex];
  if (!active) return null;

  return (
    <section
      id="mission-costume"
      ref={sectionRef}
      className="relative w-full min-h-[78vh] sm:min-h-[85vh] flex flex-col items-center justify-center py-14 overflow-hidden"
    >
      {/* Cyber floor grid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 cyber-floor" />

      <div className="relative z-10 text-center space-y-2 px-4">
        <p className="font-hud font-bold text-xs uppercase tracking-[0.3em] text-[#ff2e93]">
          Dress code
        </p>
        <h2 className="font-display text-[26px] sm:text-5xl font-bold text-[#f0e6d2] tracking-wide">
          Choose Your Loadout
        </h2>
        <p className="text-sm sm:text-base text-slate-300 max-w-md mx-auto">
          Holographic fits, pulled straight from Runeterra and the Vice &amp; Los Santos
          sprawl. Any game works — these are just the squad&apos;s picks.
        </p>
      </div>

      {/* Carousel stage */}
      <div className="relative z-10 mt-8 sm:mt-12 w-full max-w-5xl h-[340px] sm:h-[420px] [perspective:1400px] select-none">
        {costumes.map((costume, i) => {
          const offset = ringOffset(i, safeIndex, count);
          const abs = Math.abs(offset);
          const isActive = offset === 0;
          const scale = Math.max(1 - abs * 0.22, 0.42);
          const translateX = offset * 48; // %
          const translateZ = -abs * 140; // px
          const rotateY = -offset * 36; // deg
          const opacity = abs > 2 ? 0 : Math.max(1 - abs * 0.36, 0.12);
          const blur = abs === 0 ? 0 : Math.min(abs * 1.6, 3.2);

          return (
            <button
              key={costume.id}
              type="button"
              aria-label={`Show ${costume.name} from ${costume.game}`}
              aria-current={isActive}
              onClick={() => !isActive && goTo(i)}
              className="absolute left-1/2 top-1/2 w-[200px] h-[300px] sm:w-[260px] sm:h-[380px] transition-[transform,opacity,filter] duration-700 ease-out"
              style={{
                transform: `translate(-50%, -50%) translateX(${translateX}%) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity,
                filter: `blur(${blur}px) brightness(${isActive ? 1.08 : 1 - abs * 0.12})`,
                zIndex: 50 - abs * 10,
                pointerEvents: abs > 2 ? "none" : "auto",
                cursor: isActive ? "default" : "pointer",
              }}
            >
              <CostumeCard costume={costume} isActive={isActive} />
            </button>
          );
        })}

        {/* Arrow nav */}
        <button
          type="button"
          aria-label="Previous costume"
          onClick={() => goTo(safeIndex - 1)}
          className="absolute left-0 sm:-left-4 top-1/2 -translate-y-1/2 z-50 p-2 rounded-full bg-[#060812]/80 border border-[#0ac8b9]/40 text-[#0ac8b9] hover:border-[#0ac8b9] hover:bg-[#0ac8b9]/15 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          aria-label="Next costume"
          onClick={() => goTo(safeIndex + 1)}
          className="absolute right-0 sm:-right-4 top-1/2 -translate-y-1/2 z-50 p-2 rounded-full bg-[#060812]/80 border border-[#0ac8b9]/40 text-[#0ac8b9] hover:border-[#0ac8b9] hover:bg-[#0ac8b9]/15 transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* HUD readout */}
      <div
        key={active.id}
        className="relative z-10 mt-2 sm:mt-4 font-hud text-[11px] sm:text-xs tracking-[0.22em] uppercase text-center px-4"
        style={{ animation: "holoLabelIn 0.4s ease-out both" }}
      >
        <span className="text-slate-500">► Active Loadout:</span>{" "}
        <span className="font-bold" style={{ color: active.accent }}>
          {active.name}
        </span>{" "}
        <span className="text-slate-500">{"//"}</span> <span className="text-slate-300">{active.game}</span>
      </div>

      {/* Dot indicators */}
      <div className="relative z-10 mt-4 flex items-center gap-2">
        {costumes.map((costume, i) => {
          const isActive = i === safeIndex;
          return (
            <button
              key={costume.id}
              type="button"
              aria-label={`Jump to ${costume.name}`}
              onClick={() => goTo(i)}
              className="h-2 rounded-full transition-all cursor-pointer"
              style={{
                width: isActive ? 24 : 8,
                background: isActive ? costume.accent : "#475569",
                boxShadow: isActive ? `0 0 8px ${costume.accent}` : "none",
              }}
            />
          );
        })}
      </div>

      {/* Emitter base */}
      <div className="relative z-10 mt-5 flex flex-col items-center">
        <div className="flex items-end gap-1 h-4 mb-1">
          {[0, 0.14, 0.28, 0.08, 0.36, 0.2, 0.12, 0.32, 0.05, 0.24, 0.16, 0.4].map((delay, i) => (
            <span
              key={i}
              className="animate-eq-bar w-1.5 h-full rounded-t-sm bg-gradient-to-t from-[#0ac8b9] via-[#7ef9ff] to-[#ff2e93]"
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
        </div>
        <div className="w-56 sm:w-80 h-1.5 rounded-full bg-gradient-to-r from-transparent via-[#7ef9ff] to-transparent shadow-[0_0_18px_4px_rgba(10,200,185,0.85)]" />
        <div className="w-64 sm:w-96 h-3 rounded-b-xl bg-gradient-to-b from-[#1e293b] to-[#090d1a] border border-[#c8aa6e]/40 shadow-[0_8px_20px_rgba(0,0,0,0.8)]" />
      </div>

      <div className="relative z-10 flex flex-col items-center pt-8 text-slate-400">
        <span className="font-hud text-xs uppercase tracking-[0.25em]">
          Scroll down to Accept / Decline Invite
        </span>
        <ChevronDown className="w-5 h-5 mt-1 text-[#c8aa6e]" />
      </div>
    </section>
  );
}

function CostumeCard({ costume, isActive }: { costume: Costume; isActive: boolean }) {
  const [imgOk, setImgOk] = useState(false);

  useEffect(() => {
    if (!costume.src) return;
    const img = new window.Image();
    img.onload = () => setImgOk(true);
    img.onerror = () => setImgOk(false);
    img.src = costume.src;
  }, [costume.src]);

  const Icon = costume.icon ?? Sparkles;

  return (
    <div
      className="relative w-full h-full rounded-2xl overflow-hidden border-2 flex flex-col"
      style={{
        borderColor: `${costume.accent}66`,
        background: "linear-gradient(160deg, rgba(10,14,26,0.94), rgba(5,8,16,0.98))",
        boxShadow: isActive
          ? `0 0 50px ${costume.accent}55, inset 0 0 36px ${costume.accent}1a`
          : `0 0 16px ${costume.accent}22`,
      }}
    >
      {/* Top tag */}
      <div
        className="shrink-0 px-3 py-1.5 border-b flex items-center justify-between"
        style={{ borderColor: `${costume.accent}33` }}
      >
        <span className="font-hud text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-slate-400 truncate">
          {costume.game}
        </span>
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0 ml-1"
          style={{ background: costume.accent, boxShadow: `0 0 6px ${costume.accent}` }}
        />
      </div>

      {/* Visual */}
      <div
        className="relative flex-1 min-h-0"
        style={{ animation: isActive ? "holoGlitch 5s steps(1) infinite" : undefined }}
      >
        {imgOk && costume.src ? (
          <HologramPhoto src={costume.src} cutout={!!costume.cutout} accent={costume.accent} alt={costume.name} />
        ) : costume.theme === "lol" ? (
          <HextechCrest icon={Icon} accent={costume.accent} />
        ) : (
          <SignalBadge icon={Icon} accent={costume.accent} />
        )}
        {/* Scanlines over the whole visual */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none mix-blend-screen"
          style={{
            background:
              "repeating-linear-gradient(to bottom, rgba(126,249,255,0.14) 0px, rgba(126,249,255,0.14) 1px, rgba(126,249,255,0) 2px, rgba(126,249,255,0) 4px)",
            animation: "holoScan 2.4s linear infinite",
          }}
        />
      </div>

      {/* Name plate */}
      <div className="shrink-0 px-3 py-2.5 text-center border-t" style={{ borderColor: `${costume.accent}33` }}>
        <p className="font-display text-base sm:text-lg font-bold text-white tracking-wide [text-shadow:0_0_10px_rgba(126,249,255,0.5)] truncate">
          {costume.name}
        </p>
        <p className="font-hud text-[9px] sm:text-[10px] uppercase tracking-[0.22em] truncate" style={{ color: costume.accent }}>
          {costume.tagline}
        </p>
      </div>
    </div>
  );
}

/** Real cutout/photo, tinted and masked like a hologram projection. */
function HologramPhoto({
  src,
  cutout,
  accent,
  alt,
}: {
  src: string;
  cutout: boolean;
  accent: string;
  alt: string;
}) {
  const shapeMask = cutout
    ? { maskImage: `url("${src}")`, WebkitMaskImage: `url("${src}")` }
    : {
        maskImage: "radial-gradient(ellipse 60% 60% at 50% 45%, black 55%, transparent 100%)",
        WebkitMaskImage: "radial-gradient(ellipse 60% 60% at 50% 45%, black 55%, transparent 100%)",
      };
  const maskLayout: React.CSSProperties = {
    maskSize: "contain",
    WebkitMaskSize: "contain",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskPosition: "center",
  };

  return (
    <div className="relative h-full w-full">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="absolute inset-0 h-full w-full object-cover"
        style={{
          opacity: 0.94,
          // These photos are tall character splash art; a centered crop
          // against this near-square card cuts off the head, so anchor
          // the crop near the top instead of dead center.
          objectPosition: "50% 12%",
          filter: "saturate(0.9) brightness(1.08) drop-shadow(0 0 14px rgba(126,249,255,0.5))",
          ...shapeMask,
          ...maskLayout,
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none mix-blend-screen"
        style={{ background: `linear-gradient(to top, ${accent}4d, transparent 60%)`, ...shapeMask, ...maskLayout }}
      />
    </div>
  );
}

const HEX_OUTER = "50,8 86,29 86,71 50,92 14,71 14,29";
const HEX_INNER = "50,20 76,35 76,65 50,80 24,65 24,35";
const HEX_VERTICES: [number, number][] = [
  [50, 8],
  [86, 29],
  [86, 71],
  [50, 92],
  [14, 71],
  [14, 29],
];

/**
 * Original hextech-style rune crest for the League of Legends costumes:
 * two counter-rotating hex rings around a glowing core, no official art.
 */
function HextechCrest({ icon: Icon, accent }: { icon: LucideIcon; accent: string }) {
  const gradId = React.useId().replace(/:/g, "");
  return (
    <div className="h-full w-full flex items-center justify-center" style={{ animation: "holoFloatY 3s ease-in-out infinite" }}>
      <div className="relative w-28 h-28 sm:w-36 sm:h-36">
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full overflow-visible">
          <defs>
            <radialGradient id={`hexGlow-${gradId}`} cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.4" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="48" fill={`url(#hexGlow-${gradId})`} />
          <g style={{ transformOrigin: "50px 50px", animation: "crestSpin 24s linear infinite" }}>
            <polygon points={HEX_OUTER} fill="none" stroke={accent} strokeWidth="1.5" opacity="0.9" />
            {HEX_VERTICES.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="2.2" fill={accent} />
            ))}
          </g>
          <g style={{ transformOrigin: "50px 50px", animation: "crestSpinReverse 17s linear infinite" }}>
            <polygon points={HEX_INNER} fill="none" stroke={accent} strokeWidth="1" opacity="0.55" strokeDasharray="4 3" />
          </g>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <Icon className="w-9 h-9 sm:w-11 sm:h-11" style={{ color: accent, filter: `drop-shadow(0 0 10px ${accent})` }} />
        </div>
      </div>
    </div>
  );
}

const SKYLINE: Array<[number, number, number]> = [
  [20, 50, 24],
  [31, 38, 36],
  [42, 46, 28],
  [53, 34, 40],
  [64, 44, 30],
  [75, 52, 22],
];

/**
 * Original signal-badge for the GTA costumes: a diamond frame over a
 * silhouette skyline with a rotating radar sweep, no official art.
 */
function SignalBadge({ icon: Icon, accent }: { icon: LucideIcon; accent: string }) {
  const clipId = React.useId().replace(/:/g, "");
  return (
    <div className="h-full w-full flex items-center justify-center" style={{ animation: "holoFloatY 3s ease-in-out infinite" }}>
      <div className="relative w-28 h-28 sm:w-36 sm:h-36">
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full overflow-visible">
          <defs>
            <radialGradient id={`badgeGlow-${clipId}`} cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.38" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </radialGradient>
            <clipPath id={`diamondClip-${clipId}`}>
              <polygon points="50,4 96,50 50,96 4,50" />
            </clipPath>
          </defs>
          <circle cx="50" cy="50" r="48" fill={`url(#badgeGlow-${clipId})`} />
          <g clipPath={`url(#diamondClip-${clipId})`}>
            <line x1="4" y1="74" x2="96" y2="74" stroke={accent} strokeWidth="0.75" opacity="0.4" />
            {SKYLINE.map(([x, y, h], i) => (
              <rect key={i} x={x} y={y} width="9" height={h} fill={accent} opacity="0.22" />
            ))}
            {/* Radar sweep with a short fading tail */}
            <g style={{ transformOrigin: "50px 50px", animation: "crestSpin 3.6s linear infinite" }}>
              <line x1="50" y1="50" x2="50" y2="4" stroke={accent} strokeWidth="1.5" opacity="0.8" />
              <line x1="50" y1="50" x2="56" y2="6" stroke={accent} strokeWidth="1" opacity="0.4" />
              <line x1="50" y1="50" x2="62" y2="9" stroke={accent} strokeWidth="0.75" opacity="0.2" />
            </g>
          </g>
          <polygon points="50,4 96,50 50,96 4,50" fill="none" stroke={accent} strokeWidth="1.5" opacity="0.9" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <Icon className="w-9 h-9 sm:w-11 sm:h-11" style={{ color: accent, filter: `drop-shadow(0 0 10px ${accent})` }} />
        </div>
      </div>
    </div>
  );
}
