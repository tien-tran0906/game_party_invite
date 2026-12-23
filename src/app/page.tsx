"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Volume2, VolumeX, Mail, Music } from "lucide-react";
import EnvelopeScene from "@/components/EnvelopeScene";
import JinxGraffiti from "@/components/JinxGraffiti";
import { soundEngine, MusicTrack } from "@/lib/soundEffects";
import { PARTY_CONFIG } from "@/lib/partyConfig";

/**
 * Everything below the envelope (including the Three.js-heavy map and food
 * scenes) is code-split out of the initial bundle, since none of it is
 * needed until the envelope finishes opening. The loader functions are
 * called manually once the envelope animation starts (see handleStart), so
 * the chunks download in the background during that multi-second animation
 * instead of competing with it, or with the "Tap for Sound" screen, for
 * bandwidth and main-thread time.
 */
const loadEventDetails = () => import("@/components/EventDetailsStage");
const loadQuestTimeline = () => import("@/components/QuestTimelineStage");
const loadFoodMenu = () => import("@/components/FoodMenuStage");
const loadDressUp = () => import("@/components/DressUpStage");
const loadRsvp = () => import("@/components/RsvpStage");
const loadSmokeClear = () => import("@/components/SmokeClearOverlay");

const EventDetailsStage = dynamic(loadEventDetails, { ssr: false });
const QuestTimelineStage = dynamic(loadQuestTimeline, { ssr: false });
const FoodMenuStage = dynamic(loadFoodMenu, {
  ssr: false,
  loading: () => <div className="min-h-[60vh]" />,
});
const DressUpStage = dynamic(loadDressUp, {
  ssr: false,
  loading: () => <div className="min-h-[60vh]" />,
});
const RsvpStage = dynamic(loadRsvp, {
  ssr: false,
  loading: () => <div className="min-h-[60vh]" />,
});
const SmokeClearOverlay = dynamic(loadSmokeClear, { ssr: false });

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateTimeLeft(): TimeLeft {
  const target = new Date(PARTY_CONFIG.isoDateTime).getTime();
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function HomePage() {
  const [started, setStarted] = useState(false);
  const [opened, setOpened] = useState(false);
  const [smokeActive, setSmokeActive] = useState(false);
  const [muted, setMuted] = useState(false);
  const [activeTrack, setActiveTrack] = useState<MusicTrack>("lol");
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const rsvpRef = useRef<HTMLDivElement>(null);

  const handleStart = () => {
    soundEngine.primeAllAudio();
    setStarted(true);
    setActiveTrack("lol");
    if (!soundEngine.muted) {
      soundEngine.setBackgroundTrack("lol");
    }

    // Warm the chunks for everything past the envelope while its animation
    // plays, so they're already cached by the time it finishes.
    const idle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback
        : (cb: () => void) => window.setTimeout(cb, 300);
    idle(() => {
      loadSmokeClear();
      loadEventDetails();
      loadQuestTimeline();
      loadFoodMenu();
      loadDressUp();
      loadRsvp();
    });
  };

  useEffect(() => {
    if (!opened) return;
    const initial = setTimeout(() => setTimeLeft(calculateTimeLeft()), 0);
    const timer = setInterval(() => setTimeLeft(calculateTimeLeft()), 1000);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, [opened]);

  const pad = (n: number) => String(n).padStart(2, "0");

  useEffect(() => {
    if (!started) return;

    if (!opened) {
      soundEngine.setBackgroundTrack("lol");
      return;
    }

    // Switch to GTA theme once user enters the main page
    soundEngine.setBackgroundTrack("gta");

    const el = rsvpRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          soundEngine.setBackgroundTrack("kda");
          setActiveTrack("kda");
        } else {
          soundEngine.setBackgroundTrack("gta");
          setActiveTrack("gta");
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [started, opened]);

  const toggleMute = () => {
    const next = !muted;
    soundEngine.muted = next;
    setMuted(next);
  };

  const displayTrack: MusicTrack = opened ? activeTrack : "none";
  const trackLabel =
    displayTrack === "gta"
      ? "GTA San Andreas Theme"
      : displayTrack === "kda"
      ? "Legends Never Die"
      : displayTrack === "lol"
      ? "Locke, the Ashen Exorcist"
      : null;

  return (
    <main className="min-h-[100dvh] w-full overflow-x-clip flex flex-col relative">
      {/* Sound Toggle on the Envelope Screen */}
      {started && !opened && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
          <button
            onClick={toggleMute}
            aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
            className="p-2.5 rounded-full bg-[#0b1021]/85 border border-[#c8aa6e]/50 text-[#f0e6d2] hover:border-[#0ac8b9] transition-colors backdrop-blur-md cursor-pointer"
            title={muted ? "Sound Muted" : "Sound On"}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-slate-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#0ac8b9]" />
            )}
          </button>
        </div>
      )}

      {/* Minimal Top Bar (no tabs — pure linear scroll, compact centered countdown) */}
      {opened && (
        <header className="sticky top-0 z-40 w-full bg-[#060812]/85 backdrop-blur-md border-b border-[#c8aa6e]/25">
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
            {/* Left: Title */}
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-display font-bold text-xs sm:text-sm text-[#f0e6d2] tracking-wider truncate">
                {PARTY_CONFIG.title}
              </span>
              <span className="hidden xl:inline text-[11px] font-hud uppercase tracking-[0.18em] text-[#ff2e93] truncate">
                • {PARTY_CONFIG.hosts}
              </span>
            </div>

            {/* Center: Compact Countdown */}
            <div className="flex items-center justify-center shrink-0">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-[#0b1021] border border-[#0ac8b9]/40 shadow-[0_0_15px_rgba(10,200,185,0.15)]">
                {[
                  { label: "D", value: timeLeft ? timeLeft.days : "--" },
                  { label: "H", value: timeLeft ? pad(timeLeft.hours) : "--" },
                  { label: "M", value: timeLeft ? pad(timeLeft.minutes) : "--" },
                  { label: "S", value: timeLeft ? pad(timeLeft.seconds) : "--" },
                ].map((unit, idx) => (
                  <React.Fragment key={unit.label}>
                    <div className="flex items-baseline gap-0.5 tabular-nums">
                      <span className="font-hud text-xs sm:text-sm font-bold text-[#f0e6d2]">
                        {unit.value}
                      </span>
                      <span className="font-hud text-[10px] text-[#0ac8b9]">
                        {unit.label}
                      </span>
                    </div>
                    {idx < 3 && (
                      <span className="text-slate-600 text-xs font-bold">:</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Right: Replay + Now Playing + Mute */}
            <div className="flex items-center justify-end gap-2 shrink-0">
              <button
                onClick={() => {
                  soundEngine.stopBackgroundMusic();
                  setOpened(false);
                  setActiveTrack("lol");
                }}
                className="px-2.5 py-1.5 rounded-lg font-hud text-xs uppercase tracking-wider text-slate-300 hover:text-white hover:bg-slate-800/70 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                title="Replay 3D Envelope"
              >
                <Mail className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Replay</span>
              </button>

              {trackLabel && !muted && (
                <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0b1021]/90 border border-[#c8aa6e]/35 text-[10px] font-hud uppercase tracking-wider text-slate-300 max-w-[200px]">
                  <Music className="w-3 h-3 text-[#ff2e93] animate-pulse shrink-0" />
                  <span className="truncate">{trackLabel}</span>
                </div>
              )}

              <button
                onClick={toggleMute}
                aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
                className="p-2 rounded-full bg-[#0b1021]/90 border border-[#c8aa6e]/50 text-[#f0e6d2] hover:border-[#0ac8b9] transition-colors cursor-pointer"
                title={muted ? "Sound Muted" : "Sound On"}
              >
                {muted ? (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#0ac8b9]" />
                )}
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Content */}
      {!started ? (
        <div className="flex-1 min-h-[100dvh] flex flex-col items-center justify-center px-6 text-center">
          <button
            onClick={handleStart}
            className="group relative px-7 py-4 sm:px-9 sm:py-5 rounded-full bg-[#0b1021]/90 border-2 border-[#c8aa6e] text-[#f0e6d2] font-hud font-bold text-sm sm:text-base uppercase tracking-[0.18em] shadow-[0_0_35px_rgba(10,200,185,0.35)] hover:border-[#0ac8b9] hover:shadow-[0_0_45px_rgba(255,46,147,0.5)] active:scale-95 transition-all inline-flex items-center gap-3 cursor-pointer animate-pulse-glow"
          >
            <Volume2 className="w-5 h-5 text-[#0ac8b9] group-hover:scale-110 transition-transform" />
            <span>Tap for Sound &amp; Get Started</span>
          </button>
        </div>
      ) : !opened ? (
        <EnvelopeScene
          onImpact={() => setSmokeActive(true)}
          onOpened={() => {
            setOpened(true);
            setActiveTrack("gta");
          }}
        />
      ) : (
        <div className="flex-1 flex flex-col space-y-20 sm:space-y-28 pb-16 overflow-clip">
          <EventDetailsStage />
          <div className="relative">
            <JinxGraffiti variant={0} />
            <QuestTimelineStage />
          </div>
          <div className="relative">
            <JinxGraffiti variant={1} />
            <FoodMenuStage />
          </div>
          <div className="relative">
            <JinxGraffiti variant={2} />
            <DressUpStage />
          </div>
          <div ref={rsvpRef} className="relative">
            <JinxGraffiti variant={3} />
            <RsvpStage />
          </div>
        </div>
      )}

      {/* One smoke layer that lives across the page swap, so there is no gap */}
      {smokeActive && <SmokeClearOverlay onDone={() => setSmokeActive(false)} />}
    </main>
  );
}
