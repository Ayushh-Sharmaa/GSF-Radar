"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  X,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowRight,
  Trophy,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/common/Toast";

const EVENT_ID = "google-gemini-side-quest-irl";
const APPLIED_KEY = "gsf_sidequest_irl_applied";
const SNOOZED_SESSION_KEY = "gsf_sidequest_irl_snoozed";

export function My2027EventPopup() {
  const { showToast } = useToast();
  const { isSignedIn, isLoaded, getIdToken } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const syncAppliedToAccount = useCallback(async () => {
    if (!isSignedIn) return;
    try {
      const token = await getIdToken();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      await fetch("/api/opportunities/status", {
        method: "POST",
        headers,
        body: JSON.stringify({
          opportunityId: EVENT_ID,
          status: "Applied",
          bookmarked: true,
        }),
      });
    } catch {
      // local cache already saved
    }
  }, [isSignedIn, getIdToken]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let cancelled = false;

    const checkAccountStatus = async () => {
      try {
        const token = await getIdToken();
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;
        const res = await fetch("/api/opportunities/status", { headers, cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        const items = json?.data as Array<{ opportunity_id: string; status: string; bookmarked?: boolean }> | undefined;
        if (!items || cancelled) return;

        let changed = false;
        for (const item of items) {
          if (item.status) {
            localStorage.setItem(`status_${item.opportunity_id}`, item.status);
            localStorage.setItem(`applied_${item.opportunity_id}`, item.status === "Applied" ? "true" : "false");
            changed = true;
          }
          if (typeof item.bookmarked === "boolean") {
            localStorage.setItem(`bookmarked_${item.opportunity_id}`, item.bookmarked ? "true" : "false");
            changed = true;
          }
          if (item.opportunity_id === EVENT_ID && item.status === "Applied") {
            localStorage.setItem(APPLIED_KEY, "true");
            setIsOpen(false);
          }
        }
        if (changed) {
          window.dispatchEvent(new Event("status-changed"));
        }
      } catch {
        // ignore network errors
      }
    };

    void checkAccountStatus();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, getIdToken]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const permanentlyApplied =
      localStorage.getItem(APPLIED_KEY) === "true" ||
      localStorage.getItem(`status_${EVENT_ID}`) === "Applied";
    const snoozed = sessionStorage.getItem(SNOOZED_SESSION_KEY) === "true";
    if (permanentlyApplied || snoozed) return;

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 700);

    return () => clearTimeout(timer);
  }, []);

  const handleCloseCross = () => {
    setIsOpen(false);
    try {
      sessionStorage.setItem(SNOOZED_SESSION_KEY, "true");
    } catch {
      // ignore
    }
  };

  const handleRemindLater = () => {
    setIsOpen(false);
    try {
      sessionStorage.setItem(SNOOZED_SESSION_KEY, "true");
    } catch {
      // ignore
    }
    showToast("We'll remind you later about Google Gemini Side Quest IRL.", "success");
  };

  const handleAlreadyApplied = () => {
    setIsOpen(false);
    try {
      localStorage.setItem(APPLIED_KEY, "true");
      localStorage.setItem(`status_${EVENT_ID}`, "Applied");
      localStorage.setItem(`applied_${EVENT_ID}`, "true");
      window.dispatchEvent(new Event("status-changed"));
    } catch {
      // ignore
    }
    void syncAppliedToAccount();
    showToast("Marked as Applied! Synced to your account & cache.", "success");
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sidequest-popup-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/70 backdrop-blur-xs p-4"
    >
      <div className="relative w-full max-w-md rounded-2xl border-2 border-[#111111] bg-[#FAF6ED] shadow-[8px_8px_0_#D9541E] p-6 sm:p-7 text-[#111111]">
        {/* Close (Cross) Button */}
        <button
          type="button"
          onClick={handleCloseCross}
          aria-label="Close event popup"
          className="absolute top-4 right-4 p-2 rounded-xl border border-[#111111]/20 bg-[#EAE3D2] hover:bg-[#D9541E] hover:text-[#111111] transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>

        {/* Top Badges */}
        <div className="flex flex-wrap items-center gap-2 pr-10 mb-3">
          <span className="style-graffiti text-[10px] font-mono px-2.5 py-0.5 uppercase inline-flex items-center gap-1">
            <Sparkles size={11} /> GOOGLE EVENT
          </span>
          <span className="style-pixel px-2.5 py-0.5 text-[10px] font-bold">
            DEADLINE: 15 DEC 2026
          </span>
        </div>

        <h2 id="sidequest-popup-title" className="font-display text-2xl sm:text-3xl font-black text-[#111111] leading-tight mb-2">
          Google Gemini Side Quest IRL
        </h2>
        <p className="text-sm text-[#4E463D] leading-relaxed mb-5">
          Solve just 5 quick questions with Gemini and submit your entry for a chance to win a <strong className="text-[#111111]">Google Pixel 11, Pixel Watch, Pixel Buds</strong>, and a <strong className="text-[#D9541E]">fully sponsored trip to IIT Bombay</strong>!
        </p>

        {/* Explore & Register CTA */}
        <Link
          href="/events/google-gemini-side-quest-irl"
          onClick={handleCloseCross}
          className="btn-gradient w-full py-3.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 mb-4"
        >
          <Trophy size={16} />
          <span>Explore &amp; Participate Now</span>
          <ArrowRight size={15} />
        </Link>

        {/* Bottom Actions */}
        <div className="pt-3 border-t border-[#111111]/15 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleRemindLater}
            className="flex-1 px-3 py-2 rounded-lg border border-[#111111]/25 bg-[#EAE3D2] hover:border-[#111111] text-xs font-semibold text-[#111111] inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Clock size={12} /> Remind Me Later
          </button>
          <button
            type="button"
            onClick={handleAlreadyApplied}
            className="flex-1 px-3 py-2 rounded-lg border-2 border-[#111111] bg-[#111111] text-[#F3EEE3] hover:bg-[#D9541E] hover:text-[#111111] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <CheckCircle2 size={12} /> I&apos;ve Applied
          </button>
        </div>
      </div>
    </div>
  );
}
