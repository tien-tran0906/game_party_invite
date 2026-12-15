"use client";

import React, { useState } from "react";
import { CheckCircle2, X, Copy } from "lucide-react";
import { PARTY_CONFIG } from "@/lib/partyConfig";
import { soundEngine } from "@/lib/soundEffects";

export default function RsvpStage() {
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    status: "accepted" | "declined";
    notifiedVia: string[];
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const submitRsvp = async (status: "accepted" | "declined") => {
    if (!name.trim()) {
      setError("Enter your name / Summoner tag first!");
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          status,
          note: note.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not submit RSVP");
      }

      if (status === "accepted") {
        soundEngine.playAcceptLockIn();
      } else {
        soundEngine.playGtaSelect();
      }

      setResult({
        status,
        notifiedVia: data.notifiedVia || [],
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const copySummary = () => {
    const text = `Gaming Night RSVP (${PARTY_CONFIG.dateDisplay} @ ${PARTY_CONFIG.timeDisplay}): ${name} ${
      result?.status === "accepted" ? "ACCEPTED ✅" : "DECLINED ❌"
    }${note ? ` — Note: ${note}` : ""}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section className="w-full max-w-3xl mx-auto px-4 py-12 sm:py-16 flex flex-col items-center justify-center min-h-[90vh]">
      {/* Outer Concentric Gold Hextech Ring */}
      <div className="relative flex flex-col items-center justify-center p-4 sm:p-8 rounded-full border border-[#c8aa6e]/35 shadow-[0_0_60px_rgba(10,200,185,0.12)]">
        {/* Main Circular Match Found Portal */}
        <div
          className="relative w-[335px] h-[335px] sm:w-[440px] sm:h-[440px] rounded-full flex flex-col items-center justify-center px-6 sm:px-10 text-center shadow-[0_0_45px_rgba(25,227,255,0.28),inset_0_0_50px_rgba(10,200,185,0.22)]"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, #183446 0%, #0b1824 58%, #050a12 100%)",
          }}
        >
          {/* Glowing Cyan + Gold Outer Ring SVG */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <defs>
              <linearGradient id="lol-cyan-ring" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8ef7ff" />
                <stop offset="50%" stopColor="#0ac8b9" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
              <filter id="cyan-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="1.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <circle
              cx="50"
              cy="50"
              r="49"
              fill="none"
              stroke="#c8aa6e"
              strokeWidth="0.55"
              opacity="0.8"
            />
            {/* Base glowing cyan ring */}
            <circle
              cx="50"
              cy="50"
              r="47.2"
              fill="none"
              stroke="url(#lol-cyan-ring)"
              strokeWidth="1.4"
              opacity="0.45"
            />
            {/* Circulating bright cyan energy arc */}
            <circle
              cx="50"
              cy="50"
              r="47.2"
              fill="none"
              stroke="url(#lol-cyan-ring)"
              strokeWidth="2.5"
              filter="url(#cyan-glow)"
              strokeDasharray="95 205"
              strokeLinecap="round"
              className="origin-center animate-[spin_2.8s_linear_infinite]"
            />
            {/* Secondary counter-glint arc */}
            <circle
              cx="50"
              cy="50"
              r="47.2"
              fill="none"
              stroke="#e0fcff"
              strokeWidth="1.8"
              filter="url(#cyan-glow)"
              strokeDasharray="28 272"
              strokeLinecap="round"
              className="origin-center animate-[spin_2.8s_linear_infinite]"
            />
          </svg>

          {!result ? (
            <div className="relative z-10 w-full flex flex-col items-center space-y-2.5 sm:space-y-3.5 -mt-3">
              {/* Iconic LoL Gold & Navy Diagonal-Slash Crest */}
              <svg
                viewBox="0 0 64 64"
                className="w-11 h-11 sm:w-14 sm:h-14 drop-shadow-[0_2px_10px_rgba(200,170,110,0.45)]"
                fill="none"
              >
                <path
                  d="M16 12 H44 L52 20 V48 L44 52 H16 L12 44 V16 Z"
                  fill="#07101f"
                  stroke="#c8aa6e"
                  strokeWidth="3"
                />
                <path
                  d="M21 17 H41 L47 23 V43 L41 47 H21 L17 41 V21 Z"
                  stroke="#9c7b38"
                  strokeWidth="1.5"
                />
                <path
                  d="M19 45 L45 19"
                  stroke="#c8aa6e"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>

              <div>
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-[0.14em] text-[#f0e6d2] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                  MATCH FOUND
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-300/90 tracking-wide mt-0.5">
                  Gaming Night • {PARTY_CONFIG.dateDisplay} • {PARTY_CONFIG.timeDisplay}
                </p>
              </div>

              {/* Compact Hextech Inputs inside the Circle */}
              <div className="w-full max-w-[245px] sm:max-w-[290px] space-y-2 pt-0.5">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name / Summoner Tag *"
                  className="w-full px-3 py-2 rounded bg-[#050b14]/85 border border-[#c8aa6e]/55 focus:border-[#0ac8b9] focus:outline-none text-white placeholder:text-slate-400 text-xs sm:text-sm text-center"
                />
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional note (allergies, bringing snacks)"
                  className="w-full px-3 py-1.5 rounded bg-[#050b14]/75 border border-slate-700/80 focus:border-[#c8aa6e] focus:outline-none text-slate-200 placeholder:text-slate-500 text-[11px] sm:text-xs text-center"
                />
              </div>

              {error && (
                <p className="text-[11px] sm:text-xs text-rose-400 font-semibold">
                  {error}
                </p>
              )}
            </div>
          ) : (
            <div className="relative z-10 flex flex-col items-center space-y-3 px-2">
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center border-2 ${
                  result.status === "accepted"
                    ? "bg-[#0ac8b9]/20 border-[#0ac8b9] text-[#0ac8b9]"
                    : "bg-rose-500/20 border-rose-400 text-rose-300"
                }`}
              >
                {result.status === "accepted" ? (
                  <CheckCircle2 className="w-8 h-8" />
                ) : (
                  <X className="w-8 h-8" />
                )}
              </div>

              <div>
                <p className="font-hud text-[11px] uppercase tracking-[0.25em] text-[#c8aa6e]">
                  {result.status === "accepted" ? "CHAMPION LOCKED IN" : "QUEUE DODGED"}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
                  {result.status === "accepted"
                    ? `See you Jan 9th, ${name}!`
                    : `Maybe next time, ${name}!`}
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-300 mt-1 max-w-[260px]">
                  {result.notifiedVia.length > 0
                    ? `Milind & Tien have been notified (${result.notifiedVia.join(" + ")}).`
                    : "Your RSVP was recorded! Copy below to text Milind & Tien."}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  onClick={copySummary}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#0ac8b9]/20 border border-[#0ac8b9] text-[#0ac8b9] font-hud text-xs uppercase tracking-wider hover:bg-[#0ac8b9]/30 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copied ? "Copied!" : "Copy Summary"}
                </button>
                <button
                  onClick={() => setResult(null)}
                  className="px-3 py-1.5 rounded bg-slate-800/80 text-slate-300 font-hud text-xs uppercase tracking-wider hover:bg-slate-700 cursor-pointer"
                >
                  Change
                </button>
              </div>
            </div>
          )}

          {/* Signature Bottom-Edge ACCEPT! Button (notched into the cyan ring) */}
          {!result && (
            <div className="absolute -bottom-5 sm:-bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
              <button
                disabled={submitting}
                onClick={() => submitRsvp("accepted")}
                style={{
                  clipPath:
                    "polygon(10% 0%, 90% 0%, 100% 50%, 90% 100%, 10% 100%, 0% 50%)",
                }}
                className="relative px-10 sm:px-14 py-2.5 sm:py-3 bg-gradient-to-b from-[#134e63] via-[#0c2e3d] to-[#081f2b] border-2 border-[#38bdf8] text-[#f0f9ff] font-display font-bold text-sm sm:text-base tracking-[0.22em] uppercase shadow-[0_0_25px_rgba(10,200,185,0.7)] hover:brightness-125 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                {submitting ? "LOCKING..." : "ACCEPT!"}
              </button>
            </div>
          )}
        </div>

        {/* DECLINE Button directly below ACCEPT! */}
        {!result && (
          <div className="mt-8 sm:mt-10 z-20">
            <button
              disabled={submitting}
              onClick={() => submitRsvp("declined")}
              className="px-6 py-1.5 bg-[#0a101a] border border-[#c8aa6e]/70 text-[#c8aa6e] font-display font-bold text-xs tracking-[0.24em] uppercase hover:bg-rose-950/60 hover:border-rose-400 hover:text-rose-300 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              DECLINE
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
