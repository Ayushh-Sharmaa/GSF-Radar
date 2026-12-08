"use client";

import Image from "next/image";
import { useState } from "react";

interface ProviderLogoProps {
  src?: string;
  alt: string;
  fallback: string;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: { container: "w-8 h-8 rounded-lg", px: 20, text: "text-xs" },
  md: { container: "w-10 h-10 rounded-xl", px: 24, text: "text-sm" },
  lg: { container: "w-16 h-16 rounded-2xl", px: 40, text: "text-2xl" },
};

export function ProviderLogo({ src, alt, fallback, size = "md" }: ProviderLogoProps) {
  const [errored, setErrored] = useState(false);
  const s = sizeMap[size];

  return (
    <div
      className={`${s.container} bg-[#F3EEE3] flex items-center justify-center overflow-hidden shrink-0 border-2 border-[#111111]/20`}
    >
      {src && !errored ? (
        <Image
          src={src}
          alt={alt}
          width={s.px}
          height={s.px}
          className="w-full h-full object-contain p-1"
          onError={() => setErrored(true)}
          unoptimized={src.startsWith("http")}
        />
      ) : (
        <span className={`font-bold ${s.text} text-[#D9541E]`}>
          {fallback
            ?.split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((w) => w[0]?.toUpperCase())
            .join("") || "C"}
        </span>
      )}
    </div>
  );
}
