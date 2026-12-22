"use client";

import React, { useState } from "react";
import { Sparkles, Swords, UtensilsCrossed, Flame, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { soundEngine } from "@/lib/soundEffects";

interface QuestPhase {
  id: string;
  time: string;
  phaseLabel: string;
  shortLabel: string;
  title: string;
  description: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
}

const QUEST_PHASES: QuestPhase[] = [
  {
    id: "spawn",
    time: "5:00 PM – 7:00 PM",
    phaseLabel: "Phase I • Spawn & Buffs",
    shortLabel: "Spawn",
    title: "Gathering, Welcome Drinks & Appetizers",
    description:
      "Arrive in character, claim your Summoner name badge, sip signature Hextech elixirs & potions, and enjoy tavern appetizers while mingling with the squad.",
    accent: "#0ac8b9",
    icon: Sparkles,
  },
  {
    id: "arena",
    time: "7:00 PM – 8:00 PM",
    phaseLabel: "Phase II • Ranked Arena",
    shortLabel: "Arena",
    title: "Video Game Trivia & Mystery Party Games",
    description:
      "Test your knowledge of League lore, iconic soundtracks, and classic gaming history in team trivia, followed by surprise mini-games for bragging rights.",
    accent: "#ff2e93",
    icon: Swords,
  },
  {
    id: "feast",
    time: "8:00 PM – 9:00 PM",
    phaseLabel: "Phase III • Baron Feast",
    shortLabel: "Feast",
    title: "The Grand Summoner’s Dinner",
    description:
      "Refill your health and mana bars with a hearty banquet feast served fresh for all champions at the table.",
    accent: "#c8aa6e",
    icon: UtensilsCrossed,
  },
  {
    id: "overtime",
    time: "9:00 PM – 10:00 PM+",
    phaseLabel: "Phase IV • Overtime",
    shortLabel: "Overtime",
    title: "Relax & Chill — Or Nexus Afterparty",
    description:
      "Wind down by the hearth with chill beats and conversations—or stay locked in as the night evolves into an afterparty.",
    accent: "#c77dff",
    icon: Flame,
  },
];

export default function QuestTimelineStage() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = QUEST_PHASES[selectedIdx];
  const progressPct = (selectedIdx / (QUEST_PHASES.length - 1)) * 100;

  const selectPhase = (idx: number) => {
    const next = ((idx % QUEST_PHASES.length) + QUEST_PHASES.length) % QUEST_PHASES.length;
    if (next !== selectedIdx) {
      soundEngine.playGtaSelect();
      setSelectedIdx(next);
    }
  };

  return (
    <section
      id="mission-timeline"
      className="relative w-full max-w-4xl mx-auto px-4 py-8 sm:py-12 flex flex-col items-center"
    >
      {/* Header */}
      <div className="text-center space-y-2 mb-8">
        <p className="font-hud font-bold text-xs uppercase tracking-[0.3em] text-[#0ac8b9]">
          Chronicle of the Evening
        </p>
        <h2 className="font-display text-[26px] sm:text-5xl font-bold text-[#f0e6d2] tracking-wide">
          The Quest Timeline
        </h2>
        <p className="text-xs sm:text-sm text-slate-400">
          Tap a checkpoint on the map to inspect each quest phase.
        </p>
      </div>

      {/* Horizontal Interactive Quest Map */}
      <div className="w-full hextech-panel rounded-2xl p-4 sm:p-7 relative overflow-hidden">
        {/* Subtle tactical map grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(200,170,110,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(10,200,185,0.18) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />

        {/* Map Route + 4 Clickable Location Nodes */}
        <div className="relative z-10 py-3 sm:py-4">
          {/* Connecting route line behind nodes */}
          <div
            aria-hidden="true"
            className="absolute left-[12%] right-[12%] top-[34px] sm:top-[42px] h-[3px] bg-[#1e293b] rounded-full"
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progressPct}%`,
                background: "linear-gradient(90deg, #0ac8b9 0%, #ff2e93 50%, #c8aa6e 100%)",
                boxShadow: "0 0 12px rgba(10, 200, 185, 0.65)",
              }}
            />
          </div>

          <div className="relative grid grid-cols-4 gap-1 sm:gap-3">
            {QUEST_PHASES.map((phase, idx) => {
              const Icon = phase.icon;
              const active = idx === selectedIdx;
              const passed = idx <= selectedIdx;
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => selectPhase(idx)}
                  aria-pressed={active}
                  className="group flex flex-col items-center text-center cursor-pointer focus:outline-none"
                >
                  {/* Node marker */}
                  <div
                    className={`relative w-11 h-11 sm:w-14 sm:h-14 rounded-full flex items-center justify-center border-2 transition-all ${
                      active
                        ? "scale-110 bg-[#0b1021]"
                        : passed
                        ? "bg-[#0b1021]/95 hover:scale-105"
                        : "bg-[#060812]/90 border-[#463714] hover:border-[#c8aa6e]"
                    }`}
                    style={{
                      borderColor: active ? phase.accent : passed ? "#c8aa6e" : undefined,
                      boxShadow: active
                        ? `0 0 22px ${phase.accent}88, inset 0 0 12px ${phase.accent}44`
                        : undefined,
                    }}
                  >
                    <span style={{ color: active ? phase.accent : passed ? "#f0e6d2" : "#94a3b8" }}>
                      <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute -inset-1.5 rounded-full border opacity-55 animate-ping"
                        style={{ borderColor: phase.accent, animationDuration: "2.2s" }}
                      />
                    )}
                  </div>

                  {/* Location label + time */}
                  <span
                    className={`mt-2.5 font-display text-[11px] sm:text-sm font-bold tracking-wide transition-colors ${
                      active ? "text-[#f0e6d2]" : "text-slate-400 group-hover:text-slate-200"
                    }`}
                  >
                    {phase.shortLabel}
                  </span>
                  <span
                    className="font-hud text-[9px] sm:text-[11px] uppercase tracking-wider mt-0.5"
                    style={{ color: active ? phase.accent : "#64748b" }}
                  >
                    {phase.time.split("–")[0].trim()}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Quest Phase Detail Card */}
        <div className="relative z-10 mt-5 sm:mt-7 rounded-xl border border-[#c8aa6e]/35 bg-[#060914]/90 p-5 sm:p-6 shadow-[inset_0_0_24px_rgba(0,0,0,0.6)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2">
              <span style={{ color: current.accent }}>
                <MapPin className="w-4 h-4 shrink-0" />
              </span>
              <span
                className="font-hud text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em]"
                style={{ color: current.accent }}
              >
                {current.phaseLabel}
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#0b1021] border border-[#c8aa6e]/35 font-hud text-[11px] sm:text-xs text-[#f0e6d2] tabular-nums">
              {current.time}
            </span>
          </div>

          <h3 className="mt-3 font-display text-xl sm:text-2xl font-bold text-[#f0e6d2] tracking-wide">
            {current.title}
          </h3>
          <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
            {current.description}
          </p>

          {/* Quick step controls */}
          <div className="mt-5 pt-3 border-t border-[#463714]/60 flex items-center justify-between">
            <button
              type="button"
              onClick={() => selectPhase(selectedIdx - 1)}
              className="inline-flex items-center gap-1 font-hud text-xs uppercase tracking-wider text-slate-400 hover:text-[#f0e6d2] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>
            <span className="font-hud text-[11px] uppercase tracking-[0.2em] text-slate-500">
              {selectedIdx + 1} / {QUEST_PHASES.length}
            </span>
            <button
              type="button"
              onClick={() => selectPhase(selectedIdx + 1)}
              className="inline-flex items-center gap-1 font-hud text-xs uppercase tracking-wider text-slate-400 hover:text-[#f0e6d2] transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
