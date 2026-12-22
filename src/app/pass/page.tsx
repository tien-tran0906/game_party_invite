"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PARTY_CONFIG } from "@/lib/partyConfig";

const SHORT_DATE = PARTY_CONFIG.dateDisplay.replace(/^(\w{3})\w*,\s*(\w{3})\w*\s+(\d+).*/, "$1, $2 $3");
const TIME = PARTY_CONFIG.timeDisplay.replace(/\s*PST$/, "");
const PLACE = PARTY_CONFIG.location.shortName.split("•").pop()?.trim() ?? "";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="shrink-0 font-hud text-[10px] uppercase tracking-[0.2em] text-[#a09b8c]">{label}</span>
      <span className="truncate text-right text-sm font-semibold text-[#f0e6d2] sm:text-base">{value}</span>
    </div>
  );
}

function PassContent() {
  const params = useSearchParams();
  const name = params.get("name")?.trim() || "Guest";
  const gamerTag = params.get("gamerTag")?.trim() || "—";
  const cosplay = params.get("cosplay")?.trim() || "Mystery Champion";

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#060812] px-4 py-12">
      <div className="relative w-full max-w-sm">
        <div className="absolute inset-0 border border-[#785a28] bg-[linear-gradient(180deg,#0a1428_0%,#010a13_55%,#010a13_100%)] shadow-[0_20px_60px_rgba(0,0,0,0.75),0_0_40px_rgba(10,200,185,0.12)]" />
        <div className="pointer-events-none absolute inset-[5px] border border-[#c8aa6e]/25" />

        <div className="relative px-6 py-8 text-center sm:px-8">
          <p className="font-hud text-[10px] font-semibold uppercase tracking-[0.42em] text-[#0ac8b9]">
            Summoner Pass
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-wide text-[#f0e6d2] sm:text-3xl">
            {PARTY_CONFIG.title}
          </h1>

          <div className="mt-4 grid grid-cols-3 border-y border-[#463714]/80 py-3">
            {[
              { label: "Date", value: SHORT_DATE },
              { label: "Time · PST", value: TIME },
              { label: "Map", value: PLACE },
            ].map((d, i) => (
              <div key={d.label} className={i > 0 ? "border-l border-[#463714]/80" : ""}>
                <p className="font-hud text-[9px] uppercase tracking-[0.2em] text-[#a09b8c]">{d.label}</p>
                <p className="mt-0.5 font-display text-sm font-bold text-[#f0e6d2]">{d.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-2.5 rounded-lg border border-[#463714]/70 bg-[#010a13]/70 p-4 text-left">
            <Row label="Guest" value={name} />
            <Row label="Gamer Tag" value={gamerTag} />
            <Row label="Character" value={cosplay} />
          </div>

          <p className="mt-5 font-hud text-[10px] uppercase tracking-[0.2em] text-[#0ac8b9]">
            Champion locked in
          </p>
        </div>
      </div>
    </main>
  );
}

export default function PassPage() {
  return (
    <Suspense fallback={null}>
      <PassContent />
    </Suspense>
  );
}
