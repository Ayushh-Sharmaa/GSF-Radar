"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Lock, Video, ExternalLink, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const UNLOCK_AT_MS = Date.parse("2026-12-13T15:00:00+05:30");

interface MeetStatusResponse {
  unlocked: boolean;
  unlockAt: string;
  serverNow: string;
  remainingMs: number;
  meetUrl?: string;
}

function formatCountdownParts(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    days,
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
  };
}

export function My2027MeetGate({
  variant = "banner",
  onJoinMeet,
  className,
}: {
  variant?: "banner" | "compact";
  onJoinMeet?: () => void;
  className?: string;
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [meetUrl, setMeetUrl] = useState<string | null>(null);
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    Math.max(0, UNLOCK_AT_MS - Date.now())
  );
  const [isChecking, setIsChecking] = useState(true);
  const serverOffsetRef = useRef(0);
  const fetchingRef = useRef(false);

  const fetchMeetStatus = useCallback(async () => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    try {
      const res = await fetch("/api/events/my-2027-meet", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as MeetStatusResponse;

      if (data.serverNow) {
        const serverMs = Date.parse(data.serverNow);
        if (Number.isFinite(serverMs)) {
          serverOffsetRef.current = serverMs - Date.now();
        }
      }

      if (data.unlocked && data.meetUrl) {
        setUnlocked(true);
        setMeetUrl(data.meetUrl);
        setRemainingMs(0);
      } else {
        setUnlocked(false);
        setMeetUrl(null);
        if (typeof data.remainingMs === "number") {
          setRemainingMs(Math.max(0, data.remainingMs));
        }
      }
    } catch {
      // Keep local countdown running and retry when timer hits 0
    } finally {
      fetchingRef.current = false;
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      void fetchMeetStatus();
    });
    return () => cancelAnimationFrame(id);
  }, [fetchMeetStatus]);

  useEffect(() => {
    if (unlocked) return;

    const interval = setInterval(() => {
      const syncedNow = Date.now() + serverOffsetRef.current;
      const nextRemaining = Math.max(0, UNLOCK_AT_MS - syncedNow);
      setRemainingMs(nextRemaining);

      if (nextRemaining === 0) {
        void fetchMeetStatus();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [unlocked, fetchMeetStatus]);

  const parts = formatCountdownParts(remainingMs);

  if (variant === "compact") {
    return (
      <div className={cn("flex flex-wrap items-center gap-2.5", className)}>
        {unlocked && meetUrl ? (
          <a
            href={meetUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onJoinMeet}
            className="btn-gradient px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2"
          >
            <Video size={14} />
            Join Google Meet Now
            <ExternalLink size={12} />
          </a>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-[#111111] bg-[#EAE3D2] font-mono text-xs font-bold text-[#111111]">
              <Clock size={13} className="text-[#D9541E]" />
              {parts.days > 0 ? `${parts.days}d ` : ""}
              {parts.hours}:{parts.minutes}:{parts.seconds}
            </span>
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="px-4 py-2 rounded-xl border-2 border-[#111111]/30 bg-[#EAE3D2]/70 text-xs font-bold text-[#4E463D] inline-flex items-center gap-1.5 cursor-not-allowed"
            >
              <Lock size={12} />
              Meet Unlocks at 3:00 PM
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-2xl border-2 border-[#111111] p-4 sm:p-5 mb-5 transition-colors",
        unlocked ? "bg-[#111111] text-[#F3EEE3]" : "bg-[#FAF6ED] text-[#111111]",
        className
      )}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {unlocked ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D9541E] text-[#111111] text-[10px] font-mono font-bold uppercase">
                <Video size={11} /> LIVE NOW
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#111111] text-[#F3EEE3] text-[10px] font-mono font-bold uppercase">
                <Lock size={11} className="text-[#D9541E]" /> MEET LINK LOCKED UNTIL 3:00 PM IST
              </span>
            )}
            <span
              className={cn(
                "text-[11px] font-mono",
                unlocked ? "text-[#F3EEE3]/75" : "text-[#4E463D]"
              )}
            >
              13 Dec 2026 (Sun) • 3:00 PM IST
            </span>
          </div>
          <h3 className="font-display font-black text-base sm:text-lg">
            {unlocked
              ? "Google Meet is Now Live — Click to Join!"
              : "Google Meet Countdown"}
          </h3>
          <p
            className={cn(
              "text-xs",
              unlocked ? "text-[#F3EEE3]/80" : "text-[#4E463D]"
            )}
          >
            {unlocked
              ? "The Meet link is now unlocked and clickable. Stay at least 2 minutes per email and pitch in 60 seconds."
              : "The Meet link is hidden until 3:00 PM IST and will unlock automatically when the countdown hits zero."}
          </p>
        </div>

        {unlocked && meetUrl ? (
          <a
            href={meetUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onJoinMeet}
            className="btn-gradient px-6 py-3.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 min-h-[46px]"
          >
            <Video size={16} />
            Join Google Meet
            <ExternalLink size={14} />
          </a>
        ) : (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div
              className="grid grid-flow-col gap-1.5 text-center"
              aria-label="Countdown to 3:00 PM IST Google Meet"
            >
              {parts.days > 0 && (
                <div className="px-2.5 py-1.5 rounded-xl border-2 border-[#111111] bg-[#EAE3D2] min-w-[48px]">
                  <p className="font-mono font-black text-base leading-none text-[#111111]">
                    {String(parts.days).padStart(2, "0")}
                  </p>
                  <p className="text-[9px] font-mono uppercase text-[#4E463D] mt-0.5">Days</p>
                </div>
              )}
              <div className="px-2.5 py-1.5 rounded-xl border-2 border-[#111111] bg-[#EAE3D2] min-w-[48px]">
                <p className="font-mono font-black text-base leading-none text-[#111111]">
                  {parts.hours}
                </p>
                <p className="text-[9px] font-mono uppercase text-[#4E463D] mt-0.5">Hrs</p>
              </div>
              <div className="px-2.5 py-1.5 rounded-xl border-2 border-[#111111] bg-[#EAE3D2] min-w-[48px]">
                <p className="font-mono font-black text-base leading-none text-[#111111]">
                  {parts.minutes}
                </p>
                <p className="text-[9px] font-mono uppercase text-[#4E463D] mt-0.5">Min</p>
              </div>
              <div className="px-2.5 py-1.5 rounded-xl border-2 border-[#111111] bg-[#EAE3D2] min-w-[48px]">
                <p className="font-mono font-black text-base leading-none text-[#D9541E]">
                  {parts.seconds}
                </p>
                <p className="text-[9px] font-mono uppercase text-[#4E463D] mt-0.5">Sec</p>
              </div>
            </div>

            <button
              type="button"
              disabled
              aria-disabled="true"
              className="px-4 py-3 rounded-xl border-2 border-[#111111]/30 bg-[#EAE3D2]/80 text-xs font-bold text-[#4E463D] inline-flex items-center justify-center gap-1.5 cursor-not-allowed min-h-[46px]"
            >
              <Lock size={14} />
              {isChecking ? "Checking..." : "Locked Until 3:00 PM"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
