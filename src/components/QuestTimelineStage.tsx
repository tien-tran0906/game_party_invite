"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { QUEST_TIMELINE } from "@/lib/timeline";

/**
 * "The Quest Timeline": a full chronicle of the evening's phases.
 * Reveal-on-scroll pattern adapted from the fresco invitation prototype.
 */
export default function QuestTimelineStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="quest-timeline"
      ref={sectionRef}
      className="relative w-full max-w-3xl mx-auto px-4 py-10"
    >
      <div className="text-center space-y-2 mb-10">
        <p className="font-hud font-bold text-xs uppercase tracking-[0.3em] text-[#0ac8b9]">
          Chronicle of the evening
        </p>
        <h2 className="font-display text-[26px] sm:text-5xl font-bold text-[#f0e6d2] tracking-wide">
          The Quest Timeline
        </h2>
      </div>

      <div className="relative pl-8 sm:pl-12 border-l-2 border-[#c8aa6e]/40 space-y-6">
        {QUEST_TIMELINE.map((quest, i) => (
          <div
            key={quest.phase}
            className={`reveal-section ${visible ? "is-visible" : ""} relative rounded-2xl p-5 sm:p-6 ${
              quest.theme === "lol" ? "hextech-panel" : "gta-panel"
            }`}
            style={{ transitionDelay: `${i * 120}ms` }}
          >
            <span
              aria-hidden="true"
              className="absolute -left-[42px] sm:-left-[58px] top-6 w-4 h-4 rotate-45 border-2 border-[#060812]"
              style={{ background: quest.accent, boxShadow: `0 0 12px ${quest.accent}` }}
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-[#060812] text-[#f0e6d2] font-hud text-xs font-bold tracking-wider border border-[#c8aa6e]/30">
                {quest.timeRange}
              </span>
              <span
                className="font-hud text-[11px] uppercase tracking-[0.2em] font-semibold"
                style={{ color: quest.accent }}
              >
                {quest.phase}
              </span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#f0e6d2] mt-3">
              {quest.title}
            </h3>
            <p className="text-sm sm:text-base text-slate-300 mt-1.5 leading-relaxed">
              {quest.description}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center pt-8 text-slate-400">
        <span className="font-hud text-xs uppercase tracking-[0.25em]">
          Scroll for Tonight&apos;s GTA 3D Menu
        </span>
        <ChevronDown className="w-5 h-5 mt-1 text-[#0ac8b9]" />
      </div>
    </section>
  );
}
