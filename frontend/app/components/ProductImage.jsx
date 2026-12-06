"use client";

import { ImageOff } from "lucide-react";
import { useState } from "react";

export function ProductImage({ src, alt, eager = false }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex aspect-square w-full items-center justify-center overflow-hidden bg-[#eee9e1] text-market-muted">
      {src && !failed ? (
        // Product photos use seller-configured remote image origins.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <ImageOff size={24} role="img" aria-label="Image unavailable" />
      )}
    </div>
  );
}
