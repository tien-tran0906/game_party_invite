"use client";

import React, { useState } from "react";
import { Star, ChevronDown } from "lucide-react";
import { PARTY_CONFIG, FoodItem } from "@/lib/partyConfig";
import { soundEngine } from "@/lib/soundEffects";
import Food3DScene from "./Food3DScene";

export default function FoodMenuStage() {
  const [selectedId, setSelectedId] = useState<FoodItem["id"]>("spring-rolls");
  const selectedItem =
    PARTY_CONFIG.foodMenu.find((f) => f.id === selectedId) ??
    PARTY_CONFIG.foodMenu[0];

  const handleSelect = (id: FoodItem["id"]) => {
    soundEngine.playGtaSelect();
    setSelectedId(id);
  };

  return (
    <section id="mission-menu" className="w-full max-w-4xl mx-auto px-4 min-h-[85vh] flex flex-col justify-center py-12 space-y-7">
      {/* GTA-style Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 text-[#f59e0b]">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-[#f59e0b]" />
          ))}
          <span className="ml-2 font-hud text-xs uppercase tracking-[0.28em] text-pink-300">
            LOS SANTOS × VICE KITCHEN
          </span>
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-wide text-white">
          TONIGHT&apos;S 3D FOOD MENU
        </h2>
        <p className="text-sm text-slate-400">
          Freshly made by Milind &amp; Tien — inspect each dish in 3D
        </p>
      </div>

      {/* Course Selector */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {PARTY_CONFIG.foodMenu.map((item) => {
          const active = item.id === selectedId;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`relative p-2.5 sm:p-4 rounded-xl text-left flex flex-col justify-between transition-all cursor-pointer border ${
                active
                  ? "bg-gradient-to-br from-[#ff2e93]/25 to-[#0ac8b9]/15 border-[#ff2e93] shadow-[0_0_22px_rgba(255,46,147,0.3)]"
                  : "bg-[#0c1022]/85 border-slate-800 hover:border-[#c8aa6e]/60"
              }`}
            >
              <div>
                <span className="font-hud text-[10px] sm:text-[11px] uppercase tracking-[0.15em] sm:tracking-[0.22em] text-slate-400">
                  COURSE {item.code}
                </span>
                <div className="font-display text-xs sm:text-base font-bold text-white mt-0.5 leading-snug break-words">
                  {item.name}
                </div>
              </div>
              <div
                className="h-1 w-10 rounded-full mt-2 transition-all"
                style={{
                  backgroundColor: active ? item.accentColor : "#334155",
                  width: active ? "100%" : "2rem",
                }}
              />
            </button>
          );
        })}
      </div>

      {/* Main 3D Showcase + GTA Stats Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7">
          <Food3DScene selectedId={selectedId} />
        </div>

        <div className="lg:col-span-5 gta-panel rounded-2xl p-6 space-y-5">
          <div>
            <p className="font-hud text-xs uppercase tracking-[0.25em] text-[#0ac8b9]">
              {selectedItem.subtitle}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#f0e6d2] mt-1">
              {selectedItem.gtaTitle}
            </h3>
            <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">
              {selectedItem.description}
            </p>
          </div>

          {/* GTA-style Stat Bars */}
          <div className="space-y-2.5 pt-1">
            {selectedItem.stats.map((stat) => (
              <div key={stat.label} className="space-y-1">
                <div className="flex justify-between font-hud text-xs tracking-[0.2em] text-slate-300">
                  <span>{stat.label}</span>
                  <span className="text-[#f0e6d2] font-bold">{stat.value}/100</span>
                </div>
                <div className="h-2 w-full bg-slate-800/90 rounded-sm overflow-hidden">
                  <div
                    className="h-full transition-all duration-500 rounded-sm"
                    style={{
                      width: `${stat.value}%`,
                      background: `linear-gradient(90deg, ${selectedItem.accentColor}, #0ac8b9)`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-[#c8aa6e]/30">
            <p className="font-hud text-[11px] uppercase tracking-[0.2em] text-[#c8aa6e]">
              Chef&apos;s Note
            </p>
            <p className="text-xs sm:text-sm text-slate-200 italic mt-0.5">
              &ldquo;{selectedItem.chefNote}&rdquo;
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center pt-4 text-slate-400">
        <span className="font-hud text-xs uppercase tracking-[0.25em]">
          Scroll down to Accept / Decline Invite
        </span>
        <ChevronDown className="w-5 h-5 mt-1 text-[#c8aa6e]" />
      </div>
    </section>
  );
}
