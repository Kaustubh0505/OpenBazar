"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { selectList, useStoreResource } from "./useStoreResource";

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(callback) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function motionIsReduced() {
  return window.matchMedia(motionQuery).matches;
}

function reduceOnServer() {
  return true;
}

export function HeroSlider() {
  const { data: banners = [] } = useStoreResource("/api/banners", selectList);
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeToMotion, motionIsReduced, reduceOnServer);
  const count = banners.length;
  const activeSlide = Math.min(slide, count - 1);
  const rotating = count > 1 && playing && !hovered && !reducedMotion;

  useEffect(() => {
    if (!rotating) return;
    const interval = window.setInterval(() => {
      if (!document.hidden) setSlide((current) => (current + 1) % count);
    }, 6000);
    return () => window.clearInterval(interval);
  }, [count, rotating]);

  if (!count) return null;

  function showSlide(next) {
    setSlide((next + count) % count);
    setPlaying(false);
  }

  const arrow = "absolute top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#2f2a24]/85 text-white hover:bg-[#2f2a24]";

  return (
    <section
      aria-label="Store promotions"
      aria-roledescription="carousel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget) && !event.target.closest("[data-rotation]")) {
          setPlaying(false);
        }
      }}
      className="relative h-[clamp(11rem,30vw,25rem)] overflow-hidden bg-[#e6e1d8]"
    >
      {count > 1 && !reducedMotion && (
        <button data-rotation type="button" aria-label={playing ? "Pause slideshow" : "Play slideshow"} onClick={() => setPlaying(!playing)} className="absolute right-3 top-3 z-10 flex size-11 items-center justify-center rounded-full bg-[#2f2a24]/85 text-white hover:bg-[#2f2a24]">
          {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
        </button>
      )}

      <div aria-live={rotating ? "off" : "polite"} className="flex h-full motion-safe:transition-transform motion-safe:duration-300" style={{ transform: "translateX(-" + activeSlide * 100 + "%)" }}>
        {banners.map((banner, index) => (
          <div key={banner._id} role="group" aria-roledescription="slide" aria-label={(index + 1) + " of " + count} aria-hidden={index !== activeSlide} className="h-full w-full shrink-0">
            {/* Banners can be hosted on seller-configured image origins. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={banner.image_url} alt={banner.title?.trim() || "OpenBazar promotion"} className="h-full w-full object-cover" />
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          <button type="button" aria-label="Previous promotion" onClick={() => showSlide(activeSlide - 1)} className={arrow + " left-3"}><ChevronLeft aria-hidden="true" /></button>
          <button type="button" aria-label="Next promotion" onClick={() => showSlide(activeSlide + 1)} className={arrow + " right-3"}><ChevronRight aria-hidden="true" /></button>
          <div className="absolute inset-x-14 bottom-2 flex items-center justify-center">
            <span className="rounded-full bg-[#2f2a24]/85 px-2.5 py-1 text-xs tabular-nums text-white">{activeSlide + 1} / {count}</span>
          </div>
        </>
      )}
    </section>
  );
}
