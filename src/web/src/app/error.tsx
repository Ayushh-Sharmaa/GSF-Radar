"use client";

import { useEffect } from "react";
import { RefreshCw, Home } from "lucide-react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[GlobalError]", error);
  }, [error]);

  return (
    <div className="min-h-[100dvh] bg-[#F3EEE3] text-[#111111] flex items-center justify-center px-4 py-20">
      <div className="max-w-md w-full ds-editorial bg-[#FAF6ED] border-2 border-[#111111] p-8 rounded-2xl text-center shadow-[6px_6px_0_#D9541E]">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-widest bg-[#D9541E]/15 text-[#D9541E] border border-[#D9541E]/30 mb-4">
          Runtime Recovery
        </span>
        <h1 className="text-3xl font-bold text-[#111111] mb-3">
          Something went wrong
        </h1>
        <p className="text-sm text-[#4E463D] mb-7 leading-relaxed">
          An unexpected error occurred while loading this page. Try reloading the view or return to the homepage.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={reset}
            className="btn-burnt px-6 py-3 rounded-full text-sm inline-flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
          >
            <RefreshCw size={15} /> Try Again
          </button>
          <Link
            href="/"
            className="px-6 py-3 rounded-full border-2 border-[#111111] bg-[#FAF6ED] text-[#111111] font-bold text-sm hover:bg-[#111111] hover:text-[#F3EEE3] transition-colors inline-flex items-center justify-center gap-2 min-h-[44px]"
          >
            <Home size={15} /> Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
