"use client";

import React from "react";
import { Calendar, Clock, Users, Gamepad2, ChevronDown, ExternalLink } from "lucide-react";
import { PARTY_CONFIG } from "@/lib/partyConfig";
import Map3DScene from "./Map3DScene";
import CrewStage from "./CrewStage";

export default function EventDetailsStage() {
  return (
    <div className="relative isolate w-full max-w-4xl mx-auto px-4 space-y-24 sm:space-y-32">
      {/* SECTION 1: Hero & Event Info */}
      <section className="relative min-h-[82vh] flex flex-col justify-center py-10 space-y-8">
        <div className="text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#ff2e93]/15 border border-[#ff2e93]/45 text-pink-300 font-hud text-[11px] sm:text-xs tracking-[0.2em] uppercase">
            <Gamepad2 className="w-3.5 h-3.5 text-[#0ac8b9]" />
            {PARTY_CONFIG.subtitle}
          </div>

          {/* Shared SVG 3D Chiseled Gold Bevel Filter & Gradient */}
          <svg className="sr-only" aria-hidden="true" width="0" height="0">
            <defs>
              <linearGradient id="lol-gold-face" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#faf0d4" />
                <stop offset="28%" stopColor="#e2c78e" />
                <stop offset="55%" stopColor="#c8aa6e" />
                <stop offset="80%" stopColor="#dfc286" />
                <stop offset="100%" stopColor="#8d6f38" />
              </linearGradient>
              <filter id="lol-bevel" x="-15%" y="-15%" width="135%" height="145%">
                <feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="blur" />
                <feSpecularLighting
                  in="blur"
                  surfaceScale="6"
                  specularConstant="1.15"
                  specularExponent="20"
                  lightingColor="#fff7d1"
                  result="specOut"
                >
                  <fePointLight x="-160" y="-220" z="280" />
                </feSpecularLighting>
                <feComposite
                  in="specOut"
                  in2="SourceAlpha"
                  operator="in"
                  result="specClip"
                />
                <feComposite
                  in="SourceGraphic"
                  in2="specClip"
                  operator="arithmetic"
                  k1="0"
                  k2="1"
                  k3="0.7"
                  k4="0"
                  result="beveled"
                />
                <feDropShadow
                  dx="1.5"
                  dy="4"
                  stdDeviation="2.2"
                  floodColor="#140c02"
                  floodOpacity="0.92"
                />
              </filter>
            </defs>
          </svg>

          <div className="relative w-full py-4 sm:py-10 [perspective:650px] select-none">
            {/* Vice City Opaque Pink Palm Trees behind Left & Right of the Cross-Grid */}
            <svg
              aria-hidden="true"
              viewBox="0 0 180 240"
              className="animate-palm-sway pointer-events-none absolute left-0 sm:-left-6 -top-4 sm:-top-10 w-24 sm:w-44 h-auto z-0 drop-shadow-[0_14px_24px_rgba(255,46,147,0.45)] opacity-90"
            >
              <defs>
                <linearGradient id="vice-palm-l" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ff4da6" />
                  <stop offset="60%" stopColor="#d91b7a" />
                  <stop offset="100%" stopColor="#3b0726" />
                </linearGradient>
              </defs>
              {/* Curved Trunk */}
              <path
                d="M52 240 Q66 155 88 76 L98 78 Q80 156 70 240 Z"
                fill="url(#vice-palm-l)"
              />
              {/* Fronds */}
              <path d="M92 76 Q46 42 12 68 Q48 64 90 82 Z" fill="#ff2e93" />
              <path d="M92 74 Q54 22 24 28 Q60 44 91 78 Z" fill="#ff4da6" />
              <path d="M94 74 Q112 20 156 28 Q122 44 96 78 Z" fill="#ff4da6" />
              <path d="M96 78 Q144 48 172 78 Q138 70 95 84 Z" fill="#ff2e93" />
              <path d="M91 80 Q50 88 22 120 Q58 102 93 84 Z" fill="#c0166b" />
              <path d="M95 80 Q132 92 154 126 Q124 102 94 84 Z" fill="#c0166b" />
            </svg>

            <div className="pointer-events-none absolute right-0 sm:-right-6 -top-4 sm:-top-10 w-24 sm:w-44 z-0 scale-x-[-1]">
              <svg
                aria-hidden="true"
                viewBox="0 0 180 240"
                style={{ animationDelay: "-1.4s" }}
                className="animate-palm-sway w-full h-auto drop-shadow-[0_14px_24px_rgba(255,46,147,0.45)] opacity-90"
              >
                <defs>
                  <linearGradient id="vice-palm-r" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#ff4da6" />
                    <stop offset="60%" stopColor="#d91b7a" />
                    <stop offset="100%" stopColor="#3b0726" />
                  </linearGradient>
                </defs>
                <path
                  d="M52 240 Q66 155 88 76 L98 78 Q80 156 70 240 Z"
                  fill="url(#vice-palm-r)"
                />
                <path d="M92 76 Q46 42 12 68 Q48 64 90 82 Z" fill="#ff2e93" />
                <path d="M92 74 Q54 22 24 28 Q60 44 91 78 Z" fill="#ff4da6" />
                <path d="M94 74 Q112 20 156 28 Q122 44 96 78 Z" fill="#ff4da6" />
                <path d="M96 78 Q144 48 172 78 Q138 70 95 84 Z" fill="#ff2e93" />
                <path d="M91 80 Q50 88 22 120 Q58 102 93 84 Z" fill="#c0166b" />
                <path d="M95 80 Q132 92 154 126 Q124 102 94 84 Z" fill="#c0166b" />
              </svg>
            </div>

            <div className="relative z-10 w-full max-w-full px-3 sm:px-12 py-5 sm:py-8 [transform:rotateX(22deg)] sm:[transform:rotateX(30deg)] [transform-style:preserve-3d]">
              {/* Opaque 3D Cross-Grid Surface Plane around the party title */}
              <div
                aria-hidden="true"
                className="animate-beat-grid absolute inset-0 rounded-2xl bg-[#070b1a]/95 border border-[#c8aa6e]/40 overflow-hidden"
              >
                <div
                  className="absolute inset-0 opacity-60"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(10, 200, 185, 0.24) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 46, 147, 0.22) 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                  }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(ellipse at center, transparent 42%, rgba(7, 11, 26, 0.92) 100%)",
                  }}
                />
              </div>

              <h1
                aria-label={PARTY_CONFIG.title}
                className="relative z-10 font-display text-[clamp(2.5rem,11vw,5.25rem)] leading-none font-bold uppercase tracking-wider"
              >
                <span className="inline-flex flex-wrap items-center justify-center">
                  {/* Each word stays together, so a line never breaks inside a word */}
                  {PARTY_CONFIG.title.split(" ").map((word, w, words) => {
                    const offset = words.slice(0, w).join(" ").length + (w > 0 ? 1 : 0);
                    return (
                      <React.Fragment key={w}>
                        {w > 0 && <span className="w-full h-1 sm:w-6 sm:h-auto" />}
                        <span className="inline-flex whitespace-nowrap">
                          {word.split("").map((char, i) => {
                            const idx = offset + i;
                            return (
                          <span
                            key={idx}
                            className={`letter-3d ${char === "I" ? "-mx-[0.06em]" : "-mx-[0.035em]"}`}
                            style={{ animationDelay: `${idx * 110}ms` }}
                          >
                            <svg
                              viewBox={char === "I" ? "0 0 34 88" : "0 0 60 88"}
                              className={`h-[1.02em] overflow-visible ${
                                char === "I" ? "w-[0.34em]" : "w-[0.60em]"
                              }`}
                            >
                              <text
                                x={char === "I" ? 17 : 30}
                                y="70"
                                textAnchor="middle"
                                fill="url(#lol-gold-face)"
                                stroke="#6e5426"
                                strokeWidth="4.5"
                                strokeLinejoin="round"
                                paintOrder="stroke"
                                filter="url(#lol-bevel)"
                                fontSize="76"
                                fontWeight="700"
                                style={{ fontFamily: "inherit" }}
                              >
                                {char}
                              </text>
                            </svg>
                          </span>
                            );
                          })}
                        </span>
                      </React.Fragment>
                    );
                  })}
                </span>
              </h1>

              {/* Scratchboard Foil Reveal Tagline inside the grid */}
              <div className="relative z-10 w-fit max-w-full mx-auto mt-3 px-3 sm:px-4 py-1.5 rounded-lg bg-[#050814]/80 border border-[#c8aa6e]/30 overflow-hidden">
                <p className="animate-scratch-reveal relative z-10 text-xs sm:text-sm text-slate-200 md:whitespace-nowrap">
                  House party vibes, homemade food, and a night of{" "}
                  <span className="text-[#0ac8b9] font-semibold">League of Legends</span> &amp;{" "}
                  <span className="text-[#ff2e93] font-semibold">Grand Theft Auto</span>.
                </p>
                <span
                  aria-hidden="true"
                  className="animate-scratch-stylus absolute z-20 w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_4px_#ff2e93,0_0_24px_8px_#0ac8b9] pointer-events-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 3D Hologram Projection (Hosts + Date & Time) */}
        <div className="relative max-w-2xl mx-auto w-full pt-4 pb-2 flex flex-col items-center [perspective:800px]">
          {/* Upward Volumetric Light Cone from Projector Base */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 sm:inset-x-8 bottom-3 top-0 opacity-85"
            style={{
              clipPath: "polygon(22% 100%, 78% 100%, 100% 0%, 0% 0%)",
              background:
                "linear-gradient(to top, rgba(10, 200, 185, 0.34) 0%, rgba(10, 200, 185, 0.12) 45%, rgba(255, 46, 147, 0.05) 75%, transparent 100%)",
            }}
          />

          {/* Floating Holographic Content Plane */}
          <div
            className="animate-holo-float relative z-10 w-full px-5 sm:px-8 py-5 rounded-xl border-t border-b border-[#0ac8b9]/35 bg-[#071524]/30 backdrop-blur-[2px] grid grid-cols-1 sm:grid-cols-2 gap-6 shadow-[0_0_30px_rgba(10,200,185,0.16)] overflow-hidden"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to bottom, rgba(10, 200, 185, 0.07) 0px, rgba(10, 200, 185, 0.07) 1px, transparent 1px, transparent 5px)",
            }}
          >
            <div className="flex items-start gap-3 drop-shadow-[0_0_10px_rgba(10,200,185,0.4)]">
              <div className="p-2.5 rounded-xl bg-[#0ac8b9]/15 border border-[#0ac8b9]/50 text-[#0ac8b9] shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="font-hud text-xs uppercase tracking-[0.22em] text-[#0ac8b9]/85">
                  Hosted By
                </p>
                <p className="font-display text-2xl font-bold text-[#e6fcff]">
                  {PARTY_CONFIG.hosts}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 drop-shadow-[0_0_10px_rgba(10,200,185,0.4)]">
              <div className="p-2.5 rounded-xl bg-[#c8aa6e]/15 border border-[#c8aa6e]/50 text-[#f3cf6b] shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <p className="font-hud text-xs uppercase tracking-[0.22em] text-[#0ac8b9]/85">
                  Date &amp; Time
                </p>
                <p className="font-semibold text-lg text-[#e6fcff]">
                  {PARTY_CONFIG.dateDisplay}
                </p>
                <p className="text-sm text-[#0ac8b9] flex items-center gap-1.5 mt-0.5">
                  <Clock className="w-3.5 h-3.5" />
                  {PARTY_CONFIG.timeDisplay}
                </p>
              </div>
            </div>
          </div>

          {/* Glowing Bottom Hologram Projector Emitter Base + Beat Equalizer */}
          <div className="relative z-10 mt-3 flex flex-col items-center">
            <div className="flex items-end gap-1 h-4 mb-1">
              {[0, 0.14, 0.28, 0.08, 0.36, 0.2, 0.12, 0.32, 0.05, 0.24, 0.16, 0.4].map(
                (delay, i) => (
                  <span
                    key={i}
                    className="animate-eq-bar w-1.5 h-full rounded-t-sm bg-gradient-to-t from-[#0ac8b9] via-[#7ef9ff] to-[#ff2e93]"
                    style={{ animationDelay: `${delay}s` }}
                  />
                )
              )}
            </div>
            <div className="w-48 sm:w-64 h-1.5 rounded-full bg-gradient-to-r from-transparent via-[#7ef9ff] to-transparent shadow-[0_0_18px_4px_rgba(10,200,185,0.85)]" />
            <div className="w-56 sm:w-72 h-2.5 rounded-b-xl bg-gradient-to-b from-[#1e293b] to-[#090d1a] border border-[#c8aa6e]/40 shadow-[0_8px_20px_rgba(0,0,0,0.8)]" />
          </div>
        </div>

        <div className="flex flex-col items-center pt-2 text-slate-400 animate-bounce">
          <span className="font-hud text-xs uppercase tracking-[0.25em]">
            Scroll to See Location
          </span>
          <ChevronDown className="w-5 h-5 mt-1 text-[#0ac8b9]" />
        </div>
      </section>

      {/* SECTION 2: 3D Interactive Map */}
      <section id="mission-dropzone" className="relative min-h-[75vh] flex flex-col justify-center py-6 space-y-5">
        <div className="text-center space-y-2">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#f0e6d2] [text-shadow:0_2px_10px_#060812]">
            LOCATION
          </h2>
          <p className="text-sm text-slate-200 [text-shadow:0_1px_6px_#060812]">
            {PARTY_CONFIG.location.fullAddress}
          </p>
          <div>
            <a
              href={PARTY_CONFIG.location.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0ac8b9]/15 border border-[#0ac8b9]/50 text-xs font-hud uppercase tracking-wider text-[#0ac8b9] hover:bg-[#0ac8b9]/25 hover:text-white transition-colors"
            >
              Open in Google Maps
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="relative">
          {/* Jason and Lucia poke out above the map to fill the empty space */}
          <CrewStage />
          <Map3DScene />
        </div>

        <div className="flex flex-col items-center pt-4 text-slate-400">
          <span className="font-hud text-xs uppercase tracking-[0.25em]">
            Scroll for Tonight&apos;s GTA 3D Menu
          </span>
          <ChevronDown className="w-5 h-5 mt-1 text-[#ff2e93]" />
        </div>
      </section>
    </div>
  );
}
