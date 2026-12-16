"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";

/**
 * Jason and Lucia standing behind the 3D map, poking out above its top edge to fill
 * the empty space between the title screen and the map. Absolutely positioned, so it
 * adds no height. Place inside the `relative` wrapper around the map: the image's
 * bottom tucks under the map box, and the parent's stacking context keeps it behind
 * the map and the heading text.
 */
export default function CrewStage() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Fade the sky's top and side edges into the page background
  const mask =
    "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 24%)";

  return (
    <>
    {/* Soft Vice City glow spreading past the poster so the sides are not empty */}
    <div
      aria-hidden="true"
      className="absolute left-1/2 -translate-x-1/2 bottom-[calc(100%-60px)] -z-20 w-[min(100vw,1100px)] h-[420px] sm:h-[520px] pointer-events-none transition-opacity duration-[1400ms]"
      style={{
        opacity: visible ? 1 : 0,
        background:
          "radial-gradient(ellipse 50% 55% at 50% 60%, rgba(157,78,221,0.32) 0%, rgba(255,46,147,0.14) 45%, rgba(6,8,18,0) 75%)",
      }}
    />
    <div
      ref={ref}
      aria-hidden="true"
      className="absolute left-1/2 bottom-[calc(100%-24px)] -z-10 w-[min(96vw,380px)] h-[360px] sm:w-[580px] sm:h-[440px] pointer-events-none transition-all duration-[1100ms] ease-out"
      style={{
        opacity: visible ? 1 : 0,
        // Rise up from behind the map
        transform: `translateX(-50%) translateY(${visible ? "0" : "70px"})`,
        maskImage: mask,
        WebkitMaskImage: mask,
        maskComposite: "intersect",
        WebkitMaskComposite: "source-in",
      }}
    >
      <Image
        src="/images/crew-poster.jpg"
        alt=""
        fill
        sizes="(max-width: 640px) 380px, 580px"
        // Wide box: crops some sky and the legs so both faces sit above the heading
        className="object-cover"
        style={{ objectPosition: "50% 30%" }}
      />
      {/* Darken the lower part so the map heading on top stays readable */}
      <div className="absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-[#060812] via-[#060812]/80 to-transparent" />
    </div>
    </>
  );
}
