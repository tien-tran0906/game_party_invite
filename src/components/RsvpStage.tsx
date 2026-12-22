"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Check, X, Copy, CalendarPlus, Download, Info } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { PARTY_CONFIG } from "@/lib/partyConfig";
import { soundEngine } from "@/lib/soundEffects";
import SummonIntro from "@/components/SummonIntro";
import RuneCircle from "@/components/RuneCircle";
import { googleCalendarUrl } from "@/lib/calendar";

// "Saturday, January 9th" -> "Sat, Jan 9"
const SHORT_DATE = PARTY_CONFIG.dateDisplay.replace(/^(\w{3})\w*,\s*(\w{3})\w*\s+(\d+).*/, "$1, $2 $3");
// "January 9th"
const LONG_DATE = PARTY_CONFIG.dateDisplay.split(", ")[1] ?? PARTY_CONFIG.dateDisplay;
const TIME = PARTY_CONFIG.timeDisplay.replace(/\s*PST$/, "");
const PLACE = PARTY_CONFIG.location.shortName.split("•").pop()?.trim() ?? "";

// Hex-ended button shape used across the League client look
const HEX_CLIP = "polygon(12px 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 12px 100%, 0 50%)";

export default function RsvpStage() {
  const [name, setName] = useState("");
  const [gamerTag, setGamerTag] = useState("");
  const [cosplay, setCosplay] = useState("");
  const [hasPlusOne, setHasPlusOne] = useState(false);
  const [plusOneName, setPlusOneName] = useState("");
  const [plusOneTag, setPlusOneTag] = useState("");
  const [plusOneCosplay, setPlusOneCosplay] = useState("");
  const [note, setNote] = useState("");
  const [selected, setSelected] = useState<"accepted" | "declined" | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    status: "accepted" | "declined";
    notifiedVia: string[];
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [phase, setPhase] = useState<"queue" | "intro" | "match">("queue");
  const [showIntro, setShowIntro] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  // Play the summons each time the RSVP section scrolls into view.
  // Once the section is fully off screen it resets, so scrolling back plays it again.
  // The name, note and RSVP result are kept.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let armed = true;
    let chargeTimer: number | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry.isIntersecting) {
          armed = true;
          window.clearTimeout(chargeTimer);
          setShowIntro(false);
          setPhase("queue");
          soundEngine.stopMatchFound();
          return;
        }
        if (!armed || entry.intersectionRatio < 0.5) return;
        armed = false;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setPhase("match");
          soundEngine.playMatchFound();
          return;
        }
        setPhase("intro");
        setShowIntro(true);
        chargeTimer = window.setTimeout(() => soundEngine.playMeteorWhoosh(1.1), 300);
      },
      { threshold: [0, 0.5] }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(chargeTimer);
      soundEngine.stopMatchFound();
    };
  }, []);

  const handleReveal = useCallback(() => {
    setPhase("match");
    soundEngine.playMatchFound();
  }, []);

  const handleIntroDone = useCallback(() => setShowIntro(false), []);

  const submitRsvp = async (status: "accepted" | "declined") => {
    if (!name.trim() || !gamerTag.trim()) {
      setError("Enter your name and gamer tag first!");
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
          gamerTag: gamerTag.trim(),
          cosplay: cosplay.trim(),
          hasPlusOne,
          plusOneName: plusOneName.trim(),
          plusOneTag: plusOneTag.trim(),
          plusOneCosplay: plusOneCosplay.trim(),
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
    const lines = [
      `New Year's House Party RSVP (${PARTY_CONFIG.dateDisplay} @ ${PARTY_CONFIG.timeDisplay})`,
      `Status: ${result?.status === "accepted" ? "ACCEPTED ✅" : "DECLINED ❌"}`,
      `Name: ${name}`,
      `Gamer Tag: ${gamerTag}`,
      `Character/Cosplay: ${cosplay || "Mystery Champion"}`,
    ];
    if (hasPlusOne && (plusOneName || plusOneTag)) {
      lines.push(
        `+1 Name: ${plusOneName || "Guest +1"}`,
        `+1 Gamer Tag: ${plusOneTag || "TBD"}`,
        `+1 Character: ${plusOneCosplay || "Mystery"}`
      );
    }
    if (note) lines.push(`Note: ${note}`);
    navigator.clipboard.writeText(lines.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Self-contained pass link — the guest's info travels in the URL itself, so
  // scanning the QR needs no server lookup or stored guest list.
  const passUrl =
    result?.status === "accepted" && typeof window !== "undefined"
      ? `${window.location.origin}/pass?${new URLSearchParams({
          name,
          gamerTag,
          cosplay: cosplay || "Mystery Champion",
        }).toString()}`
      : "";

  const downloadQr = () => {
    const canvas = qrCanvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${(gamerTag || name || "summoner-pass").replace(/[^a-z0-9]+/gi, "-")}-qr.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  // Staggered rise for the card's rows
  const rise = (i: number): React.CSSProperties => ({
    animation: `summonRise 450ms ease-out ${250 + i * 70}ms both`,
  });

  return (
    <section
      id="mission-rsvp"
      ref={sectionRef}
      className="relative w-full max-w-3xl mx-auto px-4 py-12 sm:py-16 flex flex-col items-center justify-center min-h-[max(90vh,720px)] [overflow-anchor:none]"
    >
      {phase === "queue" && (
        <p
          className="font-hud text-xs sm:text-sm uppercase tracking-[0.35em] text-[#c8aa6e]"
          style={{ animation: "queuePulse 1.6s ease-in-out infinite" }}
        >
          Searching for match...
        </p>
      )}

      {showIntro && <SummonIntro onReveal={handleReveal} onDone={handleIntroDone} />}

      {phase === "match" && (
        <div className="relative flex w-full flex-col items-center">
          {/* Faint rune circle turning slowly behind the card */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 opacity-25 sm:h-[720px] sm:w-[720px]"
            style={{ animation: "summonGhostIn 900ms ease-out both" }}
          >
            <RuneCircle />
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(10,200,185,0.18)_0%,rgba(10,200,185,0)_65%)]"
          />

          {/* The card */}
          <div
            className="relative w-full max-w-[350px] sm:max-w-[440px] mt-8"
            style={{ animation: "summonCardIn 550ms cubic-bezier(0.2, 0.8, 0.2, 1) both" }}
          >
            {/* Gold outer border with a thin inner line */}
            <div className="absolute inset-0 border border-[#785a28] bg-[linear-gradient(180deg,#0a1428_0%,#010a13_55%,#010a13_100%)] shadow-[0_20px_60px_rgba(0,0,0,0.75),0_0_40px_rgba(10,200,185,0.12)]" />
            <div className="pointer-events-none absolute inset-[5px] border border-[#c8aa6e]/25" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#f0e6d2] to-transparent opacity-70" />
            <CornerFiligree />

            {/* Crest sitting on the top edge */}
            <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
              <HextechCrest done={result?.status === "accepted"} declined={result?.status === "declined"} />
            </div>

            <div className="relative px-6 pb-7 pt-12 sm:px-10 sm:pb-9 sm:pt-14 text-center">
              {!result ? (
                <>
                  <p style={rise(0)} className="font-hud text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.42em] text-[#0ac8b9]">
                    New Year&apos;s party summons
                  </p>
                  <h2
                    style={rise(1)}
                    className="mt-2 whitespace-nowrap font-display text-[34px] sm:text-[44px] leading-none font-bold tracking-[0.06em] bg-gradient-to-b from-[#f0e6d2] via-[#c8aa6e] to-[#8a6a2c] bg-clip-text text-transparent [filter:drop-shadow(0_2px_10px_rgba(200,170,110,0.25))]"
                  >
                    ARE YOU IN?
                  </h2>
                  <Ornament style={rise(2)} />

                  {/* Match details */}
                  <div style={rise(3)} className="mt-4 grid grid-cols-3 border-y border-[#463714]/80 py-3">
                    {[
                      { label: "Date", value: SHORT_DATE },
                      { label: "Time · PST", value: TIME },
                      { label: "Map", value: PLACE },
                    ].map((d, i) => (
                      <div key={d.label} className={i > 0 ? "border-l border-[#463714]/80" : ""}>
                        <p className="font-hud text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-[#a09b8c]">{d.label}</p>
                        <p className="mt-0.5 font-display text-[13px] sm:text-base font-bold text-[#f0e6d2]">{d.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Name + Gamer Tag */}
                  <div style={rise(4)} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                    <div>
                      <label htmlFor="rsvp-name" className="flex h-4 items-center gap-1">
                        <span className="font-hud text-[10px] uppercase tracking-[0.25em] text-[#c8aa6e]">
                          Your name *
                        </span>
                      </label>
                      <input
                        id="rsvp-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="e.g., Alex Rivera"
                        className="mt-1 w-full border border-[#463714] bg-[#010a13] px-3 py-2.5 text-sm text-[#f0e6d2] placeholder:text-[#5b5a56] transition-colors focus:border-[#c8aa6e] focus:outline-none focus:shadow-[0_0_0_1px_rgba(10,200,185,0.35),0_0_18px_rgba(10,200,185,0.18)]"
                      />
                    </div>
                    <div>
                      <label htmlFor="rsvp-gamer-tag" className="flex h-4 items-center gap-1">
                        <span className="font-hud text-[10px] uppercase tracking-[0.25em] text-[#0ac8b9]">
                          Gamer tag *
                        </span>
                        <InfoTip text="This is your alias for the night — shown on your name tag and in the group chat." />
                      </label>
                      <input
                        id="rsvp-gamer-tag"
                        type="text"
                        value={gamerTag}
                        onChange={(e) => {
                          setGamerTag(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="e.g., ShadowFaker#NA1"
                        className="mt-1 w-full border border-[#0ac8b9]/40 bg-[#010a13] px-3 py-2.5 text-sm text-[#f0e6d2] placeholder:text-[#5b5a56] transition-colors focus:border-[#0ac8b9] focus:outline-none focus:shadow-[0_0_0_1px_rgba(10,200,185,0.35),0_0_18px_rgba(10,200,185,0.18)]"
                      />
                    </div>
                  </div>

                  {/* Cosplay */}
                  <div style={rise(5)} className="mt-3 text-left">
                    <label className="block">
                      <span className="font-hud text-[10px] uppercase tracking-[0.25em] text-[#c8aa6e]">
                        Character / cosplay you&apos;re dressing as
                      </span>
                      <input
                        type="text"
                        value={cosplay}
                        onChange={(e) => setCosplay(e.target.value)}
                        placeholder="e.g., Arcane Vi, Ahri, Franklin, or Surprise!"
                        className="mt-1 w-full border border-[#463714] bg-[#010a13] px-3 py-2.5 text-sm text-[#f0e6d2] placeholder:text-[#5b5a56] transition-colors focus:border-[#c8aa6e] focus:outline-none"
                      />
                    </label>
                  </div>

                  {/* Plus one */}
                  <div style={rise(6)} className="mt-4 pt-3 border-t border-[#463714]/60 text-left">
                    <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
                      <span className="min-w-0">
                        <span className="block font-hud text-xs font-bold text-[#f0e6d2]">
                          Bringing a Duo Partner (+1)?
                        </span>
                        <span className="block font-hud text-[10px] text-[#a09b8c] mt-0.5">
                          Add your +1&apos;s name, gamer tag &amp; character
                        </span>
                      </span>
                      <span className="relative h-6 w-11 shrink-0">
                        <input
                          type="checkbox"
                          checked={hasPlusOne}
                          onChange={(e) => setHasPlusOne(e.target.checked)}
                          className="peer sr-only"
                        />
                        <span className="absolute inset-0 rounded-full bg-[#1e2328] border border-[#463714] peer-checked:bg-[#0ac8b9]/70 peer-checked:border-[#0ac8b9] transition-colors" />
                        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-[#f0e6d2] shadow-md transition-transform peer-checked:translate-x-5" />
                      </span>
                    </label>

                    {hasPlusOne && (
                      <div className="mt-3 p-3 rounded-lg bg-[#010a13] border border-[#0ac8b9]/25 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="block">
                            <span className="font-hud text-[9px] uppercase tracking-[0.22em] text-[#c8aa6e]">
                              +1 name
                            </span>
                            <input
                              type="text"
                              value={plusOneName}
                              onChange={(e) => setPlusOneName(e.target.value)}
                              placeholder="Partner's name"
                              className="mt-1 w-full border border-[#463714] bg-[#06151f] px-2.5 py-2 text-xs text-[#f0e6d2] placeholder:text-[#5b5a56] transition-colors focus:border-[#c8aa6e] focus:outline-none"
                            />
                          </label>
                          <label className="block">
                            <span className="font-hud text-[9px] uppercase tracking-[0.22em] text-[#0ac8b9]">
                              +1 gamer tag
                            </span>
                            <input
                              type="text"
                              value={plusOneTag}
                              onChange={(e) => setPlusOneTag(e.target.value)}
                              placeholder="Partner's gamer tag"
                              className="mt-1 w-full border border-[#0ac8b9]/40 bg-[#06151f] px-2.5 py-2 text-xs text-[#f0e6d2] placeholder:text-[#5b5a56] transition-colors focus:border-[#0ac8b9] focus:outline-none"
                            />
                          </label>
                        </div>
                        <label className="block">
                          <span className="font-hud text-[9px] uppercase tracking-[0.22em] text-[#c8aa6e]">
                            +1 character / cosplay
                          </span>
                          <input
                            type="text"
                            value={plusOneCosplay}
                            onChange={(e) => setPlusOneCosplay(e.target.value)}
                            placeholder="e.g., Caitlyn, Jinx, Mario..."
                            className="mt-1 w-full border border-[#463714] bg-[#06151f] px-2.5 py-2 text-xs text-[#f0e6d2] placeholder:text-[#5b5a56] transition-colors focus:border-[#c8aa6e] focus:outline-none"
                          />
                        </label>
                      </div>
                    )}
                  </div>

                  {/* Notes */}
                  <div style={rise(6)} className="mt-3 text-left">
                    <label className="block">
                      <span className="font-hud text-[10px] uppercase tracking-[0.25em] text-[#c8aa6e]">
                        Dietary notes or song / trivia requests
                      </span>
                      <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Any allergies, drink preferences, or hype tracks?"
                        rows={2}
                        className="mt-1 w-full border border-[#1e2328] bg-[#010a13] px-3 py-2 text-xs text-[#a09b8c] placeholder:text-[#5b5a56] transition-colors focus:border-[#785a28] focus:outline-none resize-none"
                      />
                    </label>
                    {error && <p className="mt-2 text-xs font-semibold text-rose-300">{error}</p>}
                  </div>

                  {/* Glowing energy bar */}
                  <div style={rise(6)} className="mt-5">
                    <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-[#1e2328] shadow-[0_0_10px_rgba(10,200,185,0.55)]">
                      <div className="absolute inset-0 bg-gradient-to-r from-[#005a82] via-[#0ac8b9] to-[#cdfafa]" />
                      <span
                        aria-hidden
                        className="absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-white/80 to-transparent"
                        style={{ animation: "energyScan 2.4s ease-in-out infinite" }}
                      />
                    </div>
                  </div>

                  {/* Submit */}
                  <div style={rise(6)} className="mt-5 flex items-stretch gap-2">
                    <div className="flex-1 p-[2px] bg-gradient-to-b from-[#f0e6d2] via-[#c8aa6e] to-[#785a28]" style={{ clipPath: HEX_CLIP }}>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => {
                          setSelected("accepted");
                          submitRsvp("accepted");
                        }}
                        style={{ clipPath: HEX_CLIP }}
                        className="group relative flex h-full min-h-[48px] w-full items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#0b3c48_0%,#06222c_55%,#041820_100%)] px-4 py-3 sm:py-3.5 font-display text-[13px] sm:text-base font-bold uppercase tracking-[0.18em] sm:tracking-[0.25em] text-[#cdfafa] shadow-[inset_0_0_22px_rgba(10,200,185,0.45)] transition-all hover:brightness-125 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                      >
                        <span
                          aria-hidden
                          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                          style={{ animation: "summonShine 3.2s ease-in-out 1s infinite" }}
                        />
                        <span className="relative">
                          {submitting && selected === "accepted" ? "Accepting..." : "Accept Quest"}
                        </span>
                      </button>
                    </div>
                    <div
                      className={`flex-1 p-[2px] transition-colors ${
                        selected === "declined"
                          ? "bg-gradient-to-b from-rose-300 via-rose-500 to-rose-800"
                          : "bg-[#463714]/70"
                      }`}
                      style={{ clipPath: HEX_CLIP }}
                    >
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => {
                          setSelected("declined");
                          submitRsvp("declined");
                        }}
                        style={{ clipPath: HEX_CLIP }}
                        className={`relative flex h-full min-h-[48px] w-full items-center justify-center overflow-hidden px-4 py-3 sm:py-3.5 font-display text-[13px] sm:text-base font-bold uppercase tracking-[0.18em] sm:tracking-[0.25em] transition-all active:scale-[0.98] disabled:opacity-60 cursor-pointer ${
                          selected === "declined"
                            ? "bg-gradient-to-br from-rose-500/80 via-rose-600/70 to-rose-900/80 text-[#fff1f2] shadow-[inset_0_0_22px_rgba(244,63,94,0.45)]"
                            : "bg-[#010a13] text-[#a09b8c] hover:bg-rose-500/10 hover:text-rose-200"
                        }`}
                      >
                        <span className="relative">
                          {submitting && selected === "declined" ? "Submitting..." : "AFK / Can't Attend"}
                        </span>
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center">
                  <p style={rise(0)} className={`font-hud text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.42em] ${result.status === "accepted" ? "text-[#0ac8b9]" : "text-rose-300"}`}>
                    {result.status === "accepted" ? "Champion locked in" : "Queue dodged"}
                  </p>
                  <h3
                    style={rise(1)}
                    className="mt-2 font-display text-[28px] sm:text-[36px] leading-tight font-bold bg-gradient-to-b from-[#f0e6d2] via-[#c8aa6e] to-[#8a6a2c] bg-clip-text text-transparent"
                  >
                    {result.status === "accepted" ? `See you ${LONG_DATE}, ${name}!` : `Maybe next time, ${name}!`}
                  </h3>
                  <Ornament style={rise(2)} />
                  <p style={rise(3)} className="mt-3 max-w-[300px] text-xs sm:text-sm text-[#a09b8c]">
                    {result.notifiedVia.length > 0
                      ? `Milind & Tien have been notified (${result.notifiedVia.join(" + ")}).`
                      : "Your RSVP was recorded! Copy below to text Milind & Tien."}
                  </p>

                  {/* Summoner Pass details */}
                  <div
                    style={rise(4)}
                    className="mt-4 w-full rounded-lg border border-[#463714]/70 bg-[#010a13]/70 p-3.5 text-left space-y-1.5"
                  >
                    <Row label="Gamer Tag" value={gamerTag} accent />
                    <Row label="Character" value={cosplay || "Mystery Champion"} />
                    {hasPlusOne && (plusOneName || plusOneTag) && (
                      <>
                        <div className="!mt-2.5 pt-2 border-t border-[#463714]/50">
                          <span className="font-hud text-[9px] uppercase tracking-[0.22em] text-[#0ac8b9]">
                            Duo partner (+1)
                          </span>
                        </div>
                        <Row label="+1 Name" value={plusOneName || "Guest +1"} />
                        <Row label="+1 Gamer Tag" value={plusOneTag || "TBD"} accent />
                        <Row label="+1 Character" value={plusOneCosplay || "Mystery"} />
                      </>
                    )}
                    {note && <Row label="Note" value={note} />}
                  </div>

                  {result.status === "accepted" && passUrl && (
                    <div
                      style={rise(4)}
                      className="mt-5 flex w-full flex-col items-center gap-2 rounded-lg border border-[#0ac8b9]/30 bg-[#010a13]/70 p-4"
                    >
                      <span className="font-hud text-[9px] uppercase tracking-[0.22em] text-[#0ac8b9]">
                        Scan for your Summoner Pass
                      </span>
                      <div className="rounded-md bg-white p-2">
                        <QRCodeCanvas
                          ref={qrCanvasRef}
                          value={passUrl}
                          size={140}
                          bgColor="#ffffff"
                          fgColor="#010a13"
                          level="M"
                        />
                      </div>
                      <span className="font-hud text-[9px] text-[#a09b8c]">
                        Opens your Summoner Pass on whichever phone scans it
                      </span>
                      <button
                        type="button"
                        onClick={downloadQr}
                        className="mt-1 inline-flex items-center gap-1.5 font-hud text-[11px] uppercase tracking-[0.22em] text-[#0ac8b9] hover:text-[#cdfafa] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download QR Code
                      </button>
                    </div>
                  )}

                  {result.status === "accepted" && (
                    <div style={rise(4)} className="mt-5 grid w-full grid-cols-2 gap-2">
                      <a
                        href={googleCalendarUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ clipPath: HEX_CLIP }}
                        className="inline-flex items-center justify-center gap-1.5 bg-gradient-to-b from-[#f0e6d2] via-[#c8aa6e] to-[#8a6a2c] px-3 py-2.5 font-display text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#010a13] hover:brightness-110"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                        Google Cal
                      </a>
                      <a
                        href="/api/calendar"
                        download="new-years-party.ics"
                        style={{ clipPath: HEX_CLIP }}
                        className="inline-flex items-center justify-center gap-1.5 border border-[#c8aa6e] bg-[#0a1428] px-3 py-2.5 font-display text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#f0e6d2] hover:bg-[#0f1e38]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Apple / Outlook
                      </a>
                    </div>
                  )}

                  <div style={rise(5)} className="mt-4 flex items-center gap-5">
                    <button
                      onClick={copySummary}
                      className="inline-flex items-center gap-1.5 font-hud text-[11px] uppercase tracking-[0.22em] text-[#0ac8b9] hover:text-[#cdfafa] cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {copied ? "Copied!" : "Copy summary"}
                    </button>
                    <button
                      onClick={() => setResult(null)}
                      className="font-hud text-[11px] uppercase tracking-[0.22em] text-[#a09b8c] hover:text-[#f0e6d2] cursor-pointer"
                    >
                      Change
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/** Gold line with a diamond in the middle. */
function Ornament({ style }: { style?: React.CSSProperties }) {
  return (
    <div style={style} className="mx-auto mt-3 flex w-44 items-center gap-2" aria-hidden>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#c8aa6e]" />
      <span className="h-1.5 w-1.5 rotate-45 border border-[#c8aa6e]" />
      <span className="h-2 w-2 rotate-45 bg-[#c8aa6e]" />
      <span className="h-1.5 w-1.5 rotate-45 border border-[#c8aa6e]" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#c8aa6e]" />
    </div>
  );
}

/** Tap-to-reveal info bubble, for a short explanation next to a field label. */
function InfoTip({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-flex shrink-0">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        onBlur={() => setOpen(false)}
        aria-label="More info"
        aria-expanded={open}
        className="p-1 -m-1 text-[#a09b8c] hover:text-[#0ac8b9] transition-colors cursor-pointer"
      >
        <Info className="w-3 h-3" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-1/2 top-full z-20 mt-1.5 w-48 -translate-x-1/2 rounded-md border border-[#0ac8b9]/40 bg-[#0a1428] px-2.5 py-2 text-[10px] font-sans normal-case tracking-normal leading-snug text-[#d9d4c8] shadow-lg"
        >
          {text}
        </span>
      )}
    </span>
  );
}

/** A label/value row in the post-submit Summoner Pass summary. */
function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="shrink-0 font-hud text-[9px] uppercase tracking-[0.2em] text-[#a09b8c]">{label}</span>
      <span
        className={`truncate text-xs sm:text-sm font-semibold ${accent ? "text-[#0ac8b9]" : "text-[#f0e6d2]"}`}
      >
        {value}
      </span>
    </div>
  );
}

/** Angular gold corners on all four corners of the card. */
function CornerFiligree() {
  const corners = [
    "left-0 top-0",
    "right-0 top-0 -scale-x-100",
    "left-0 bottom-0 -scale-y-100",
    "right-0 bottom-0 -scale-x-100 -scale-y-100",
  ];
  return (
    <>
      {corners.map((pos) => (
        <svg
          key={pos}
          aria-hidden
          viewBox="0 0 40 40"
          className={`pointer-events-none absolute h-9 w-9 sm:h-10 sm:w-10 ${pos}`}
        >
          <path d="M1 22 V7 L7 1 H22" fill="none" stroke="#c8aa6e" strokeWidth="2" />
          <path d="M5 16 V9 L9 5 H16" fill="none" stroke="#785a28" strokeWidth="1" />
          <rect x="22" y="-1.5" width="3" height="3" fill="#f0e6d2" transform="rotate(45 23.5 0)" />
          <rect x="-1.5" y="22" width="3" height="3" fill="#f0e6d2" transform="rotate(45 0 23.5)" />
        </svg>
      ))}
    </>
  );
}

/** Diamond crest with a glowing hextech crystal. Shows a check or an X after the RSVP. */
function HextechCrest({ done, declined }: { done: boolean; declined: boolean }) {
  return (
    <div className="relative h-16 w-16 sm:h-[72px] sm:w-[72px]" style={{ animation: "summonPop 450ms ease-out 150ms both" }}>
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(10,200,185,0.45)_0%,rgba(10,200,185,0)_70%)] scale-150" />
      <div className="absolute inset-[8px] rotate-45 bg-gradient-to-br from-[#f0e6d2] via-[#c8aa6e] to-[#785a28] shadow-[0_4px_14px_rgba(0,0,0,0.7)]" />
      <div className="absolute inset-[12px] rotate-45 bg-[#010a13]" />
      <div className="absolute inset-[16px] rotate-45 border border-[#c8aa6e]/60" />
      <div
        className={`absolute inset-[21px] rotate-45 ${
          declined
            ? "bg-gradient-to-br from-rose-200 via-rose-400 to-rose-800"
            : "bg-gradient-to-br from-[#cdfafa] via-[#0ac8b9] to-[#005a82]"
        } shadow-[0_0_14px_rgba(10,200,185,0.8)]`}
        style={{ animation: "summonCrystal 2.4s ease-in-out infinite" }}
      />
      {(done || declined) && (
        <div className="absolute inset-0 flex items-center justify-center text-[#010a13]">
          {done ? <Check className="h-5 w-5" strokeWidth={3.5} /> : <X className="h-5 w-5" strokeWidth={3.5} />}
        </div>
      )}
    </div>
  );
}
