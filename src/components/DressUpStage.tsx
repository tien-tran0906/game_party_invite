"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { COSTUMES } from "@/lib/costumes";

const HOLD_MS = 3200; // time each character stays on the hologram
const TURN_MS = 320; // half of the turntable swap

/**
 * "Don't forget to dress up" screen: characters from different games take turns on a
 * hologram projector, turning edge-on to swap like a turntable.
 */
export default function DressUpStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const [index, setIndex] = useState(0);
  const [turning, setTurning] = useState(false);
  const [inView, setInView] = useState(false);

  // Only characters whose image actually loaded take part
  const available = useMemo(
    () => COSTUMES.filter((c) => loaded[c.id] && !failed[c.id]),
    [loaded, failed]
  );
  const current = available.length ? available[index % available.length] : null;

  // Preload every image once; mark which ones exist
  useEffect(() => {
    COSTUMES.forEach((c) => {
      const img = new Image();
      img.onload = () => setLoaded((prev) => ({ ...prev, [c.id]: true }));
      img.onerror = () => setFailed((prev) => ({ ...prev, [c.id]: true }));
      img.src = c.src;
    });
  }, []);

  // Rotate only while the screen is visible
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

  const turnTo = useCallback((next: number | ((i: number) => number)) => {
    setTurning(true);
    window.setTimeout(() => {
      setIndex(next);
      setTurning(false);
    }, TURN_MS);
  }, []);

  useEffect(() => {
    if (!inView || available.length < 2) return;
    const timer = window.setInterval(() => turnTo((i) => (i + 1) % available.length), HOLD_MS);
    return () => window.clearInterval(timer);
  }, [inView, available.length, turnTo]);

  return (
    <section
      id="mission-costume"
      ref={sectionRef}
      className="relative w-full max-w-4xl mx-auto px-4 min-h-[85vh] flex flex-col items-center justify-center py-12"
    >
      <div className="text-center space-y-2 relative z-10">
        <p className="font-hud font-bold text-xs uppercase tracking-[0.3em] text-[#ff2e93]">Dress code</p>
        <h2 className="font-display text-[26px] sm:text-5xl font-bold text-[#f0e6d2] tracking-wide">
          Don&apos;t forget to dress up
        </h2>
        <p className="text-sm sm:text-base text-slate-300 max-w-md mx-auto">
          Come as your favorite game character. Any game, any era. Best costume gets bragging rights.
        </p>
      </div>

      {/* Hologram projector */}
      <div className="relative mt-6 w-[320px] h-[440px] sm:w-[440px] sm:h-[540px] select-none">
        {/* Light beam rising from the projector */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 bottom-[44px] w-[300px] sm:w-[400px] h-[88%] pointer-events-none"
          style={{
            background:
              "linear-gradient(to top, rgba(126,249,255,0.5) 0%, rgba(126,249,255,0.16) 45%, rgba(126,249,255,0) 100%)",
            clipPath: "polygon(36% 100%, 64% 100%, 100% 0, 0 0)",
            filter: "blur(6px)",
            animation: "holoBeamFlicker 4s ease-in-out infinite",
          }}
        />

        {/* Character */}
        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-[58px] h-[80%] w-[90%] flex items-end justify-center"
          style={{ perspective: "900px" }}
        >
          {current ? (
            <div
              key={current.id}
              className="relative h-full w-full flex items-end justify-center"
              style={{
                animation: turning
                  ? `holoTurnOut ${TURN_MS}ms ease-in forwards`
                  : `holoTurnIn ${TURN_MS}ms ease-out both`,
              }}
            >
              <div className="relative h-full w-full" style={{ animation: "holoFloatY 3s ease-in-out infinite" }}>
                <HologramImage src={current.src} cutout={current.cutout} alt={`${current.name} from ${current.game}`} />
              </div>
            </div>
          ) : (
            <EmptyHologram />
          )}
        </div>

        {/* Projector base */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <div
            className="w-[260px] sm:w-[340px] h-[36px] rounded-[50%] -mb-[22px]"
            style={{
              background: "radial-gradient(ellipse, rgba(126,249,255,0.55) 0%, rgba(126,249,255,0.15) 45%, rgba(126,249,255,0) 72%)",
            }}
          />
          <div className="flex items-end gap-1 h-4 mb-1 relative">
            {[0, 0.14, 0.28, 0.08, 0.36, 0.2, 0.12, 0.32, 0.05, 0.24, 0.16, 0.4].map((delay, i) => (
              <span
                key={i}
                className="animate-eq-bar w-1.5 h-full rounded-t-sm bg-gradient-to-t from-[#0ac8b9] via-[#7ef9ff] to-[#ff2e93]"
                style={{ animationDelay: `${delay}s` }}
              />
            ))}
          </div>
          <div className="w-52 sm:w-72 h-1.5 rounded-full bg-gradient-to-r from-transparent via-[#7ef9ff] to-transparent shadow-[0_0_18px_4px_rgba(10,200,185,0.85)]" />
          <div className="w-60 sm:w-80 h-3 rounded-b-xl bg-gradient-to-b from-[#1e293b] to-[#090d1a] border border-[#c8aa6e]/40 shadow-[0_8px_20px_rgba(0,0,0,0.8)]" />
        </div>
      </div>

      {/* Name plate + picker */}
      <div className="mt-5 flex flex-col items-center gap-3 min-h-[76px]">
        {current && (
          <div key={current.id} className="text-center" style={{ animation: "holoLabelIn 0.4s ease-out both" }}>
            <p className="font-display text-2xl sm:text-3xl font-bold text-white tracking-wider [text-shadow:0_0_14px_rgba(126,249,255,0.6)]">
              {current.name}
            </p>
            <p className="font-hud text-[11px] sm:text-xs uppercase tracking-[0.3em]" style={{ color: current.accent }}>
              {current.game}
            </p>
          </div>
        )}
        {available.length > 1 && (
          <div className="flex items-center gap-2">
            {available.map((c, i) => {
              const active = current?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-label={`Show ${c.name}`}
                  onClick={() => !active && turnTo(i)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    active ? "w-6 bg-[#7ef9ff] shadow-[0_0_8px_#7ef9ff]" : "w-2 bg-slate-600 hover:bg-slate-400"
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

/** Character image with hologram tint, scan lines and a soft glow. */
function HologramImage({ src, cutout, alt }: { src: string; cutout: boolean; alt: string }) {
  // Cutouts: tint follows the character's shape. Photos: fade the rectangle edges away.
  const shapeMask = cutout
    ? { maskImage: `url("${src}")`, WebkitMaskImage: `url("${src}")` }
    : {
        maskImage: "radial-gradient(ellipse 48% 50% at 50% 48%, black 55%, transparent 100%)",
        WebkitMaskImage: "radial-gradient(ellipse 48% 50% at 50% 48%, black 55%, transparent 100%)",
      };
  const maskLayout: React.CSSProperties = {
    maskSize: "contain",
    WebkitMaskSize: "contain",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "center bottom",
    WebkitMaskPosition: "center bottom",
  };

  return (
    <div
      className="relative h-full w-full"
      style={{ animation: "holoGlitch 5s steps(1) infinite", ...(cutout ? {} : { ...shapeMask, ...maskLayout }) }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="absolute inset-0 h-full w-full object-contain object-bottom"
        style={{
          opacity: 0.92,
          filter: "saturate(0.85) brightness(1.08) drop-shadow(0 0 14px rgba(126,249,255,0.55))",
        }}
      />
      {/* Cyan tint + scan lines, limited to the character */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none mix-blend-screen"
        style={{
          background:
            "repeating-linear-gradient(to bottom, rgba(126,249,255,0.22) 0px, rgba(126,249,255,0.22) 1px, rgba(126,249,255,0) 2px, rgba(126,249,255,0) 4px), linear-gradient(to top, rgba(126,249,255,0.3), rgba(126,249,255,0.08))",
          animation: "holoScan 2.4s linear infinite",
          ...shapeMask,
          ...maskLayout,
        }}
      />
    </div>
  );
}

/** Shown only if no character images are available yet. */
function EmptyHologram() {
  return (
    <div className="h-full w-full flex items-center justify-center" style={{ animation: "holoFloatY 3s ease-in-out infinite" }}>
      <span className="font-display text-[140px] sm:text-[180px] font-bold text-[#7ef9ff]/70 [text-shadow:0_0_30px_rgba(126,249,255,0.8)]">
        ?
      </span>
    </div>
  );
}
