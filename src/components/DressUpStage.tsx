"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { COSTUMES, Costume } from "@/lib/costumes";
import { soundEngine } from "@/lib/soundEffects";

const HOLD_MS = 4000; // time each costume stays selected before auto-advancing

/**
 * "Don't forget to dress up" screen styled after the League of Legends skin select UI:
 * circular Hextech portrait with radial tick marks, dot indicator, and thumbnail carousel.
 */
export default function DressUpStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const [costumes, setCostumes] = useState<Costume[]>(() => COSTUMES.slice(0, 1));
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(false);

  // Discover all images in public/images/dressup/ and append after Jason & Lucia
  useEffect(() => {
    let cancelled = false;
    fetch("/api/dressup")
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((data: { items?: Costume[] }) => {
        if (cancelled) return;
        const dynamicItems = Array.isArray(data.items) ? data.items : [];
        setCostumes([...COSTUMES.slice(0, 1), ...dynamicItems]);
      })
      .catch(() => {
        if (!cancelled) setCostumes(COSTUMES);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Only characters whose image actually loaded take part
  const available = useMemo(
    () => costumes.filter((c) => loaded[c.id] && !failed[c.id]),
    [costumes, loaded, failed]
  );
  const safeIndex = available.length ? index % available.length : 0;
  const current = available.length ? available[safeIndex] : null;

  // Preload every image; mark which ones exist
  useEffect(() => {
    costumes.forEach((c) => {
      if (loaded[c.id] || failed[c.id]) return;
      const img = new Image();
      img.onload = () => setLoaded((prev) => ({ ...prev, [c.id]: true }));
      img.onerror = () => setFailed((prev) => ({ ...prev, [c.id]: true }));
      img.src = c.src;
    });
  }, [costumes, loaded, failed]);

  // Auto-advance only while the screen is visible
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

  const selectIndex = useCallback(
    (next: number, playSound = true) => {
      if (!available.length) return;
      const normalized = ((next % available.length) + available.length) % available.length;
      if (normalized !== safeIndex && playSound) {
        soundEngine.playGtaSelect();
      }
      setIndex(normalized);
    },
    [available.length, safeIndex]
  );

  useEffect(() => {
    if (!inView || available.length < 2) return;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % available.length);
    }, HOLD_MS);
    return () => window.clearInterval(timer);
  }, [inView, available.length, safeIndex]);

  // Always keep the active costume centered in the carousel
  const visibleThumbs = useMemo(() => {
    if (!available.length) return [];
    if (available.length === 1) {
      return [{ item: available[0], idx: 0, isCenter: true, key: `${available[0].id}-0` }];
    }
    const offsets = available.length >= 5 ? [-2, -1, 0, 1, 2] : [-1, 0, 1];
    return offsets.map((offset) => {
      const idx = ((safeIndex + offset) % available.length + available.length) % available.length;
      return {
        item: available[idx],
        idx,
        isCenter: offset === 0,
        key: `${available[idx].id}-${offset}`,
      };
    });
  }, [available, safeIndex]);

  return (
    <section
      id="mission-costume"
      ref={sectionRef}
      className="relative w-full max-w-4xl mx-auto px-4 min-h-[85vh] flex flex-col items-center justify-center py-12"
    >
      {/* Top Hextech skin-select header */}
      <div className="w-full max-w-xl text-center relative z-10">
        <p className="font-hud font-bold text-xs uppercase tracking-[0.3em] text-[#ff2e93]">
          Dress code
        </p>
        <h2 className="mt-1 font-display text-[26px] sm:text-5xl font-bold text-[#f0e6d2] tracking-wide uppercase">
          Don&apos;t forget to dress up
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-md mx-auto">
          Come as your favorite game character. Any game, any era. Best costume gets bragging rights.
        </p>

        {/* LoL-style gold top divider with cyan center accent */}
        <div aria-hidden="true" className="mt-5 flex items-center justify-center gap-2">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#785a28] to-[#c8aa6e]" />
          <div className="h-1.5 w-16 rounded-full bg-gradient-to-r from-[#005a82] via-[#0ac8b9] to-[#005a82] shadow-[0_0_12px_rgba(10,200,185,0.7)]" />
          <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#785a28] to-[#c8aa6e]" />
        </div>
      </div>

      {/* Circular Hextech Skin Select Frame */}
      <div className="relative mt-6 w-[280px] h-[280px] sm:w-[360px] sm:h-[360px] select-none flex items-center justify-center">
        {/* Subtle ambient cyan/gold glow behind the ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(10,200,185,0.18)_0%,rgba(1,10,19,0)_70%)]"
        />

        {/* SVG outer gold ring + radial tick marks */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 400"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {/* Outer thin gold ring */}
          <circle
            cx="200"
            cy="200"
            r="194"
            fill="none"
            stroke="#c8aa6e"
            strokeWidth="1.75"
            strokeOpacity="0.85"
          />
          {/* Inner gold ring */}
          <circle
            cx="200"
            cy="200"
            r="184"
            fill="none"
            stroke="#785a28"
            strokeWidth="1.25"
            strokeOpacity="0.85"
          />
          {/* Radial tick marks around the inside of the ring */}
          <circle
            cx="200"
            cy="200"
            r="175"
            fill="none"
            stroke="#c8aa6e"
            strokeWidth="9"
            strokeDasharray="1.5 6.5"
            strokeOpacity="0.45"
          />
        </svg>

        {/* Inner circular viewport */}
        <div className="relative w-[244px] h-[244px] sm:w-[314px] sm:h-[314px] rounded-full overflow-hidden border border-[#c8aa6e]/50 bg-[radial-gradient(circle_at_50%_35%,#13273d_0%,#08111e_65%,#010a13_100%)] shadow-[inset_0_0_40px_rgba(0,0,0,0.85)]">
          {current ? (
            <div key={current.id} className="relative h-full w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.src}
                alt={`${current.name} from ${current.game}`}
                className={`h-full w-full transition-opacity duration-300 ${
                  current.cutout
                    ? "object-contain object-bottom pt-3 px-4"
                    : "object-cover object-center"
                }`}
              />
              {/* Bottom vignette so the skin name reads cleanly */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#010a13] via-[#010a13]/75 to-transparent"
              />
              {/* Skin / character name inside the bottom of the circle */}
              <div className="absolute inset-x-4 bottom-4 text-center">
                <p className="font-display italic text-lg sm:text-2xl font-bold text-[#f0e6d2] tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                  {current.name}
                </p>
                {current.game && (
                  <p
                    className="font-hud text-[10px] sm:text-[11px] uppercase tracking-[0.26em] drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]"
                    style={{ color: current.accent }}
                  >
                    {current.game}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <EmptyPortrait />
          )}
        </div>
      </div>

      {/* Dot indicators + gold underline bar */}
      {available.length > 1 && (
        <div className="mt-4 flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            {available.map((c, i) => {
              const active = i === safeIndex;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-label={`Select ${c.name}`}
                  onClick={() => selectIndex(i)}
                  className={`h-2 w-2 rounded-full border transition-all cursor-pointer ${
                    active
                      ? "border-[#f0e6d2] bg-[#c8aa6e] scale-125 shadow-[0_0_8px_rgba(200,170,110,0.9)]"
                      : "border-[#785a28] bg-[#010a13] hover:border-[#c8aa6e]"
                  }`}
                />
              );
            })}
          </div>
          <div aria-hidden="true" className="h-px w-48 sm:w-64 bg-gradient-to-r from-transparent via-[#785a28] to-transparent" />
        </div>
      )}

      {/* Thumbnail Carousel (< [thumb] [ACTIVE] [thumb] >) */}
      {available.length > 0 && (
        <div className="mt-4 flex items-center justify-center gap-2 sm:gap-3 w-full max-w-xl">
          <button
            type="button"
            aria-label="Previous costume"
            disabled={available.length < 2}
            onClick={() => selectIndex(safeIndex - 1)}
            className="p-1.5 sm:p-2 text-[#c8aa6e] hover:text-[#f0e6d2] disabled:opacity-30 transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          <div className="flex items-center justify-center gap-2 sm:gap-2.5 overflow-hidden py-1">
            {visibleThumbs.map(({ item, idx, isCenter, key }) => (
              <button
                key={key}
                type="button"
                aria-label={`Preview ${item.name}`}
                onClick={() => selectIndex(idx)}
                className={`relative overflow-hidden transition-all cursor-pointer shrink-0 bg-[#07101f] ${
                  isCenter
                    ? "w-20 h-14 sm:w-28 sm:h-18 border-2 border-[#c8aa6e] shadow-[0_0_16px_rgba(200,170,110,0.45)] opacity-100 scale-105 z-10"
                    : "w-14 h-10 sm:w-20 sm:h-14 border border-[#463714] opacity-55 hover:opacity-90 hover:border-[#785a28]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt={item.name}
                  className={`h-full w-full ${
                    item.cutout ? "object-contain object-top pt-0.5" : "object-cover object-center"
                  }`}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-label="Next costume"
            disabled={available.length < 2}
            onClick={() => selectIndex(safeIndex + 1)}
            className="p-1.5 sm:p-2 text-[#c8aa6e] hover:text-[#f0e6d2] transition-colors disabled:opacity-30 cursor-pointer shrink-0"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>
      )}
    </section>
  );
}

/** Shown only if no character images are available yet. */
function EmptyPortrait() {
  return (
    <div className="h-full w-full flex items-center justify-center">
      <span className="font-display text-[110px] sm:text-[140px] font-bold text-[#c8aa6e]/70 [text-shadow:0_0_24px_rgba(200,170,110,0.5)]">
        ?
      </span>
    </div>
  );
}
