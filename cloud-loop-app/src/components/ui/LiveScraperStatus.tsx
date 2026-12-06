"use client";

import React, { useState } from "react";
import { RefreshCw, CheckCircle2 } from "lucide-react";
import { useOpportunities } from "@/components/providers/OpportunitiesProvider";
import { cn } from "@/lib/utils";

export function LiveScraperStatus({ className }: { className?: string }) {
  const { isSyncing, lastSynced, totalOpportunitiesCount, triggerSync } = useOpportunities();
  const [justSynced, setJustSynced] = useState(false);

  const handleSync = async () => {
    if (isSyncing) return;
    await triggerSync();
    setJustSynced(true);
    setTimeout(() => setJustSynced(false), 2500);
  };

  const timeLabel = lastSynced
    ? `Synced ${lastSynced.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
    : "Verified Catalog";

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#111111]/20 bg-[#FAF6ED] text-xs text-[#111111] shadow-xs",
        className
      )}
    >
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D9541E] opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D9541E]" />
      </span>

      <span className="font-bold text-[#111111]">
        {totalOpportunitiesCount}+ Live
      </span>

      <span className="hidden sm:inline-block text-[#111111]/25">•</span>

      <span className="hidden sm:inline-block text-[11px] font-mono text-[#4E463D]">
        {timeLabel}
      </span>

      <button
        type="button"
        onClick={handleSync}
        disabled={isSyncing}
        aria-label="Refresh opportunities catalog"
        title="Refresh opportunities"
        className="ml-0.5 p-1 rounded-full text-[#111111] hover:text-[#D9541E] hover:bg-[#D9541E]/10 transition-colors cursor-pointer disabled:opacity-50"
      >
        {justSynced ? (
          <CheckCircle2 size={13} className="text-[#D9541E]" />
        ) : (
          <RefreshCw size={13} className={cn(isSyncing && "animate-spin text-[#D9541E]")} />
        )}
      </button>
    </div>
  );
}
