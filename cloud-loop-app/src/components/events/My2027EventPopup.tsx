"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  X,
  Sparkles,
  Users,
  CheckCircle2,
  Clock,
  ArrowRight,
  Trophy,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/common/Toast";

const APPLIED_KEY = "gsf_my2027_applied";
const SNOOZED_SESSION_KEY = "gsf_my2027_snoozed";

export function My2027EventPopup() {
  const { showToast } = useToast();
  const { isSignedIn, isLoaded, getIdToken } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [registeredCount, setRegisteredCount] = useState(0);
  const [totalSlots] = useState(500);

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
          opportunityId: "my-2027-make-it-happen-night",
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
          if (item.opportunity_id === "my-2027-make-it-happen-night" && item.status === "Applied") {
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
      localStorage.getItem("status_my-2027-make-it-happen-night") === "Applied";
    const snoozed = sessionStorage.getItem(SNOOZED_SESSION_KEY) === "true";
    if (permanentlyApplied || snoozed) return;

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 700);

    fetch("/api/events/my-2027-register", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (typeof data?.registeredCount === "number") {
          setRegisteredCount(data.registeredCount);
        }
      })
      .catch(() => {});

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
    showToast("We'll remind you later about My 2027: Make It Happen Night.", "success");
  };

  const handleAlreadyApplied = () => {
    setIsOpen(false);
    try {
      localStorage.setItem(APPLIED_KEY, "true");
      localStorage.setItem("status_my-2027-make-it-happen-night", "Applied");
      localStorage.setItem("applied_my-2027-make-it-happen-night", "true");
      window.dispatchEvent(new Event("status-changed"));
    } catch {
      // ignore
    }
    void syncAppliedToAccount();
    showToast("Marked as Applied! Synced to your account & cache.", "success");
  };

  if (!isOpen) return null;

  const remainingSlots = Math.max(0, totalSlots - registeredCount);
  const progressPct = Math.min(100, Math.round((registeredCount / totalSlots) * 100));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="my2027-popup-title"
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
            13 DEC (SUN) • 3:00 PM
          </span>
        </div>

        <h2 id="my2027-popup-title" className="font-display text-2xl sm:text-3xl font-black text-[#111111] leading-tight mb-2">
          My 2027: Make It Happen Night
        </h2>
        <p className="text-sm text-[#4E463D] leading-relaxed mb-4">
          Google is organizing this live 2027 planning event — participate with Gemini for a chance to win a <strong className="text-[#111111]">Google Pixel 11</strong> and earn an official <strong className="text-[#D9541E]">Google Participation Certificate</strong>!
        </p>

        {/* Live 500-Slot Counter */}
        <div className="p-3.5 rounded-xl border-2 border-[#111111] bg-[#EAE3D2] mb-5">
          <div className="flex items-center justify-between text-xs font-mono font-bold mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[#111111]">
              <Users size={13} className="text-[#D9541E]" />
              {registeredCount} / {totalSlots} Applied
            </span>
            <span className="text-[#9B2F0C]">{remainingSlots} Slots Left</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[#FAF6ED] border border-[#111111]/30 overflow-hidden">
            <div
              className="h-full bg-[#D9541E] transition-all duration-500"
              style={{ width: `${Math.max(4, progressPct)}%` }}
            />
          </div>
        </div>

        {/* Explore & Register CTA */}
        <Link
          href="/events/my-2027-make-it-happen-night"
          onClick={handleCloseCross}
          className="btn-gradient w-full py-3.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 mb-4"
        >
          <Trophy size={16} />
          <span>Explore &amp; Register Here</span>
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
