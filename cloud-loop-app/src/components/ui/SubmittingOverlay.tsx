"use client";

import { Loader2 } from "lucide-react";

interface SubmittingOverlayProps {
  isVisible: boolean;
  title?: string;
  subtitle?: string;
}

export function SubmittingOverlay({
  isVisible,
  title = "Submitting...",
  subtitle = "Please wait while we save your details.",
}: SubmittingOverlayProps) {
  if (!isVisible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#111111]/70 backdrop-blur-xs px-4"
    >
      <div className="w-full max-w-sm rounded-2xl border-2 border-[#111111] bg-[#FAF6ED] shadow-[8px_8px_0_#D9541E] p-7 text-center text-[#111111]">
        <div className="mx-auto mb-4 w-12 h-12 rounded-2xl border-2 border-[#111111] bg-[#EAE3D2] flex items-center justify-center">
          <Loader2 size={24} className="animate-spin text-[#D9541E]" />
        </div>
        <h3 className="font-display text-lg font-black text-[#111111]">{title}</h3>
        <p className="text-xs sm:text-sm text-[#4E463D] mt-1.5 leading-relaxed">{subtitle}</p>
      </div>
    </div>
  );
}
