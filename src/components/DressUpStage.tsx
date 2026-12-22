"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import { COSTUMES, type Costume } from "@/lib/costumes";

const AUTO_ROTATE_MS = 3400;
const COUNT = COSTUMES.length;

/** Shortest signed distance from `index` to slot `i` on a ring of `COUNT` slots. */
function ringOffset(i: number, index: number) {
  const half = COUNT / 2;
  let offset = i - index;
  while (offset > half) offset -= COUNT;
  while (offset <= -half) offset += COUNT;
  return offset;
}

/**
 * Cyberpunk holographic carousel: five League of Legends / GTA costumes ride a
 * rotating ring of light. The front slot is sharp and bright; the rest fall
 * away into the haze on either side. Click a side card, a dot, or an arrow to
 * spin the ring to it.
 */
export default function DressUpStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(false);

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

  const goTo = useCallback((next: number) => {
    setIndex(((next % COUNT) + COUNT) % COUNT);
  }, []);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % COUNT);
    }, AUTO_ROTATE_MS);
    return () => window.clearInterval(timer);
    // Re-arm the timer whenever the visitor manually jumps slots, so the next
    // auto-advance is a full interval away instead of landing right after a click.
  }, [inView, index]);

  const active = COSTUMES[index];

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
          Five holographic fits, pulled straight from Runeterra and the Vice &amp; Los Santos
          sprawl. Any game works — these are just the squad&apos;s picks.
        </p>
      </div>

      {/* Carousel stage */}
      <div className="relative z-10 mt-8 sm:mt-12 w-full max-w-5xl h-[340px] sm:h-[420px] [perspective:1400px] select-none">
        {COSTUMES.map((costume, i) => {
          const offset = ringOffset(i, index);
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
          onClick={() => goTo(index - 1)}
          className="absolute left-0 sm:-left-4 top-1/2 -translate-y-1/2 z-50 p-2 rounded-full bg-[#060812]/80 border border-[#0ac8b9]/40 text-[#0ac8b9] hover:border-[#0ac8b9] hover:bg-[#0ac8b9]/15 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          aria-label="Next costume"
          onClick={() => goTo(index + 1)}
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
        {COSTUMES.map((costume, i) => {
          const isActive = i === index;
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

  const Icon = costume.icon;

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
        ) : (
          <HoloEmblem icon={Icon} accent={costume.accent} />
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

/** Placeholder holo-ID shown until a real cutout image is dropped in. */
function HoloEmblem({ icon: Icon, accent }: { icon: LucideIcon; accent: string }) {
  return (
    <div className="h-full w-full flex items-center justify-center" style={{ animation: "holoFloatY 3s ease-in-out infinite" }}>
      <div className="relative">
        <div
          className="absolute inset-0 rounded-full blur-xl"
          style={{ background: accent, opacity: 0.35 }}
          aria-hidden="true"
        />
        <div
          className="relative w-20 h-20 sm:w-24 sm:h-24 rotate-45 rounded-2xl border-2 flex items-center justify-center"
          style={{ borderColor: accent, background: `${accent}1a`, boxShadow: `0 0 30px ${accent}66` }}
        >
          <Icon className="w-9 h-9 sm:w-10 sm:h-10 -rotate-45" style={{ color: accent }} />
        </div>
      </div>
    </div>
  );
}
