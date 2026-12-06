"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useState } from "react";

const photos = [
  { src: "/category-women.png", alt: "Camel overcoat and tailored trousers" },
  { src: "/category-men.png", alt: "Cream knit sweater with olive trousers" },
  { src: "/hero-fashion.png", alt: "Beige blazer and wide-leg trousers", crop: true },
  { src: "/promo-banner.png", alt: "Lightweight cardigan and a neutral layered outfit", crop: true },
];

export function MarketPhotoSlider() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="market-slider" role="group" aria-label="Fashion photos">
      <div className="market-slider-track" data-paused={paused}>
        {[false, true].map((copy) => (
          <div key={String(copy)} className="market-slider-set" aria-hidden={copy || undefined}>
            {photos.map(({ src, alt, crop }, index) => (
              <div key={src} className="market-photo" data-portrait-crop={crop || undefined}>
                <Image
                  src={src}
                  alt={copy ? "" : alt}
                  fill
                  sizes="(max-width: 650px) 50vw, 30vw"
                  loading={!copy && index < 2 ? "eager" : undefined}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
      <button
        type="button"
        className="market-slider-toggle"
        aria-label={paused ? "Play photo slider" : "Pause photo slider"}
        onClick={() => setPaused((previous) => !previous)}
      >
        {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
      </button>
    </div>
  );
}
