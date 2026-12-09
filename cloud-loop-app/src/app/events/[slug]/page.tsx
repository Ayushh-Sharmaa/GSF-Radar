"use client";

import { notFound } from "next/navigation";
import Link from "next/link";
import { useState, useEffect, use, useCallback } from "react";
import {
  ExternalLink, MapPin, Calendar, Bookmark, ArrowLeft, Users,
  CheckCircle2, Copy, Check, Video, Trophy, Sparkles, Clock, AlertCircle, ArrowRight
} from "lucide-react";
import {
  COUNTRY_PHONE_RULES,
  findCountryPhoneRule,
  validatePhoneForCountry,
} from "@/config/phoneCountries";
import { events } from "@/features/events";
import { EventCard } from "@/features/events/components/EventCard";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { StatusSelector, useAutoUnderReview } from "@/components/ui/StatusSelector";
import { SubmittingOverlay } from "@/components/ui/SubmittingOverlay";
import { RevealOnScroll } from "@/components/ui/MotionPrimitives";
import { useToast } from "@/components/common/Toast";
import { useAuth, useUser } from "@/components/providers/AuthProvider";
import { useOpportunities } from "@/components/providers/OpportunitiesProvider";
import { cn, formatDate } from "@/lib/utils";
import type { Event } from "@/features/events/types/Event";

function EventActionBar({
  event,
  onRegisterClick,
}: {
  event: Event;
  onRegisterClick?: () => void;
}) {
  const { isSignedIn } = useAuth();
  const { showToast } = useToast();
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setIsBookmarked(localStorage.getItem(`bookmarked_${event.id}`) === "true");
    });
    return () => cancelAnimationFrame(id);
  }, [event.id]);

  const handleBookmark = async () => {
    const next = !isBookmarked;
    localStorage.setItem(`bookmarked_${event.id}`, next ? "true" : "false");
    setIsBookmarked(next);
    window.dispatchEvent(new Event("status-changed"));
    showToast(next ? `Bookmarked ${event.title}` : "Removed from bookmarks", "success");

    if (isSignedIn) {
      try {
        await fetch("/api/opportunities/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ opportunityId: event.id, bookmarked: next }),
        });
      } catch {
        // local persistence saved
      }
    }
  };

  return (
    <div className="flex flex-wrap gap-3 items-center">
      {onRegisterClick ? (
        <button
          type="button"
          onClick={onRegisterClick}
          className="btn-gradient px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px] cursor-pointer"
        >
          Participate / Register <ArrowRight size={15} />
        </button>
      ) : (
        <a
          href={event.applyUrl || "#"}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gradient px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
        >
          Participate / Register <ExternalLink size={15} />
        </a>
      )}
      <button
        type="button"
        onClick={handleBookmark}
        className={cn(
          "px-5 py-3 rounded-full border-2 transition-all cursor-pointer min-h-[44px] inline-flex items-center gap-2 text-sm font-bold",
          isBookmarked
            ? "bg-[#D9541E]/15 border-[#D9541E] text-[#111111]"
            : "border-[#111111] bg-[#FAF6ED] text-[#111111] hover:border-[#D9541E]"
        )}
        aria-label={isBookmarked ? "Remove event bookmark" : "Bookmark this event"}
      >
        <Bookmark size={15} className={isBookmarked ? "fill-[#D9541E] text-[#D9541E]" : ""} />
        <span>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
      </button>
      <StatusSelector id={event.id} />
    </div>
  );
}

// ─────────────────────────────────────────
// 0. My 2027: Make It Happen Night Page
// ─────────────────────────────────────────

function My2027MakeItHappenPage({ event }: { event: Event }) {
  const { showToast } = useToast();
  const { user, isSignedIn } = useUser();
  const { getIdToken } = useAuth();
  const [slotStats, setSlotStats] = useState({ registeredCount: 0, totalSlots: 500, remainingSlots: 500 });
  const [isEventRegistered, setIsEventRegistered] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [countryIso, setCountryIso] = useState("IN");
  const [regPhone, setRegPhone] = useState("");
  const [regStatus, setRegStatus] = useState<"idle" | "loading" | "error">("idle");
  const [regError, setRegError] = useState("");
  const [checklist, setChecklist] = useState<{ preSurvey: boolean; postSurvey: boolean; meetJoined: boolean }>({
    preSurvey: false,
    postSurvey: false,
    meetJoined: false,
  });

  const selectedCountry = findCountryPhoneRule(countryIso);
  const isOtherCountry = selectedCountry.iso === "OTHER";

  const ambassadorFields = [
    { label: "Ambassador Name", value: "Ayush Sharma" },
    { label: "Ambassador Email", value: "ayushsharma27127@gmail.com" },
    { label: "Ambassador GID", value: "436" },
  ];

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(label);
      showToast(`Copied "${value}"`, "success");
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      showToast("Clipboard blocked. Copy manually.", "error");
    }
  };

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
    if (!isSignedIn || !user) return;
    const id = requestAnimationFrame(() => {
      if (user.fullName) setRegName((prev) => prev || user.fullName || "");
      if (user.email) setRegEmail((prev) => prev || user.email || "");
    });
    return () => cancelAnimationFrame(id);
  }, [isSignedIn, user]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const syncLocal = () => {
      const localReg =
        localStorage.getItem("gsf_my2027_applied") === "true" ||
        localStorage.getItem("status_my-2027-make-it-happen-night") === "Applied";
      if (localReg) {
        setIsEventRegistered(true);
        setWizardStep((prev) => (prev === 1 ? 2 : prev));
      }

      try {
        const savedList = localStorage.getItem("gsf_my2027_checklist");
        if (savedList) {
          const parsed = JSON.parse(savedList) as Partial<typeof checklist>;
          const next = {
            preSurvey: Boolean(parsed.preSurvey),
            postSurvey: Boolean(parsed.postSurvey),
            meetJoined: Boolean(parsed.meetJoined),
          };
          setChecklist(next);
          if (localReg) {
            if (next.postSurvey) setWizardStep(4);
            else if (next.preSurvey) setWizardStep(3);
          }
        }
      } catch {
        // ignore storage errors
      }
    };

    const id = requestAnimationFrame(syncLocal);
    window.addEventListener("status-changed", syncLocal);

    const emailQuery = isSignedIn && user?.email ? `?email=${encodeURIComponent(user.email)}` : "";
    fetch(`/api/events/my-2027-register${emailQuery}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (typeof data?.registeredCount === "number") {
          setSlotStats({
            registeredCount: data.registeredCount,
            totalSlots: data.totalSlots || 500,
            remainingSlots: data.remainingSlots ?? Math.max(0, 500 - data.registeredCount),
          });
        }
        if (data?.isRegistered) {
          setIsEventRegistered(true);
          localStorage.setItem("gsf_my2027_applied", "true");
          setWizardStep((prev) => (prev === 1 ? 2 : prev));
        }
      })
      .catch(() => {});

    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("status-changed", syncLocal);
    };
  }, [isSignedIn, user?.email]);

  const toggleChecklistItem = (key: keyof typeof checklist, forceValue?: boolean) => {
    setChecklist((prev) => {
      const next = { ...prev, [key]: forceValue !== undefined ? forceValue : !prev[key] };
      try {
        localStorage.setItem("gsf_my2027_checklist", JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleWizardRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = regName.trim();
    const trimmedEmail = regEmail.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setRegStatus("error");
      setRegError("Please enter your full name.");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setRegStatus("error");
      setRegError("Please enter a valid email address.");
      return;
    }
    const phoneCheck = validatePhoneForCountry(regPhone, countryIso);
    if (!phoneCheck.valid) {
      setRegStatus("error");
      setRegError(phoneCheck.error || "Please enter a valid contact number.");
      return;
    }

    setRegStatus("loading");
    setRegError("");
    try {
      const res = await fetch("/api/events/my-2027-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          contact: phoneCheck.formatted,
          countryIso,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRegStatus("error");
        setRegError(data?.error || "Could not register.");
        showToast(data?.error || "Registration error", "error");
        return;
      }

      if (typeof data?.registeredCount === "number") {
        setSlotStats({
          registeredCount: data.registeredCount,
          totalSlots: data.totalSlots || 500,
          remainingSlots: data.remainingSlots ?? Math.max(0, 500 - data.registeredCount),
        });
      }

      localStorage.setItem("gsf_my2027_applied", "true");
      localStorage.setItem("status_my-2027-make-it-happen-night", "Applied");
      localStorage.setItem("applied_my-2027-make-it-happen-night", "true");
      window.dispatchEvent(new Event("status-changed"));
      void syncAppliedToAccount();

      setIsEventRegistered(true);
      setRegStatus("idle");
      setWizardStep(2);
      showToast("Registered! Now fill the Pre-Survey Form.", "success");
    } catch (err: unknown) {
      setRegStatus("error");
      setRegError(err instanceof Error ? err.message : "Registration failed. Please try again.");
    }
  };

  const steps = [
    {
      num: "01",
      title: "Reserve 1 of 500 Slots (Name, Email & Contact)",
      desc: "Register your Name, Email, and Contact via the event popup so your slot (out of 500) is saved before proceeding.",
    },
    {
      num: "02",
      title: "Step 1: Fill the Pre-Survey Form (Before Meet)",
      desc: "Complete the official Pre-Survey Form using your Google account before building.",
      linkLabel: "Open Pre-Survey Form",
      linkUrl: "https://producttrialsurvey.geministudentambassador.com/",
    },
    {
      num: "03",
      title: "Build Your 2027 Vision Board & 3–6 Hook Track in Gemini",
      desc: "Pick your 2027 focus (Study, Skill, Health, Travel, etc.) in Google Gemini, create a Google Doc (Title, Style, Color Palette, One-Line Motto), generate your Vision Board image, and create a motivation track with 3 to 6 hooks.",
      linkLabel: "Open Participant Guide (Covers Everything You Need)",
      linkUrl: "https://drive.google.com/file/d/1u1rZo3y2NFFi5TRFpA4e1Quxw70BPCkH/view?usp=sharing",
    },
    {
      num: "04",
      title: "Step 2: Fill the Post-Survey Feedback Form (Before Meet)",
      desc: "Complete the Post-Survey Feedback Form BEFORE joining the Meet — make sure you use the SAME Google account.",
      linkLabel: "Open Post-Survey Feedback Form",
      linkUrl: "https://producttrialfeedback.geministudentambassador.com/",
    },
    {
      num: "05",
      title: "Join Google Meet at 3:00 PM (13 Dec, Sunday)",
      desc: "All forms above must be filled BEFORE the Meet. Venue: Online (Google Meet) — the link will be shared via email & WhatsApp. Join for at least 2 min per email and pitch in 60 seconds.",
      linkLabel: "Join WhatsApp Group for Meet Link",
      linkUrl: "https://chat.whatsapp.com/JQ71qL7v3fz54ICBhJqJ16",
    },
  ];

  const openRegistrationForm = () => {
    setWizardStep(1);
    const el = document.getElementById("my2027-registration-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <SubmittingOverlay
        isVisible={regStatus === "loading"}
        title="Submitting Registration..."
        subtitle="Saving your details & reserving 1 of 500 slots. Please wait a moment."
      />
      <div className="style-swiss style-aurora border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt="Google" fallback="Google" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase">FEATURED GOOGLE EVENT</span>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">
                  13 Dec 2026 (Sun) • 3:00 PM • 60s Pitch
                </span>
                <span className="style-pixel px-2.5 py-0.5 text-[11px] font-bold text-[#111111]">
                  {slotStats.registeredCount} / {slotStats.totalSlots} Applied • {slotStats.remainingSlots} Slots Left
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
                My 2027: Make It Happen Night
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">
                Venue: Online (Google Meet — link will be shared via email &amp; WhatsApp) • Everyone says new year, new goals — be the one who is actually ready.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center mb-5">
            <a
              href="https://producttrialsurvey.geministudentambassador.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient px-5 py-3 rounded-full text-xs sm:text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Step 1: Pre-Survey Form <ExternalLink size={14} />
            </a>
            <a
              href="https://producttrialfeedback.geministudentambassador.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-burnt px-5 py-3 rounded-full text-xs sm:text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Step 2: Post-Survey Feedback Form <ExternalLink size={14} />
            </a>
            <a
              href="https://chat.whatsapp.com/JQ71qL7v3fz54ICBhJqJ16"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-full border-2 border-[#111111] bg-[#FAF6ED] text-xs sm:text-sm font-bold text-[#111111] hover:border-[#D9541E] inline-flex items-center gap-2 min-h-[44px]"
            >
              Join WhatsApp Group for Updates <ExternalLink size={14} />
            </a>
            <a
              href="https://drive.google.com/file/d/1u1rZo3y2NFFi5TRFpA4e1Quxw70BPCkH/view?usp=sharing"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-full border-2 border-[#111111] bg-[#EAE3D2] text-xs sm:text-sm font-bold text-[#111111] hover:border-[#D9541E] inline-flex items-center gap-2 min-h-[44px]"
            >
              Participant Guide (All You Need) <ExternalLink size={14} />
            </a>
          </div>

          <EventActionBar event={event} onRegisterClick={openRegistrationForm} />
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        {/* Step-by-Step Registration Wizard (Directly below Event Name & above Rewards) */}
        <RevealOnScroll>
          <div id="my2027-registration-form" className="scroll-mt-24 style-editorial-card p-6 sm:p-8 border-2 border-[#111111]">
            {/* Wizard Progress Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#111111]/15">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#D9541E]">
                  Step {wizardStep} of 4 • {slotStats.registeredCount} / {slotStats.totalSlots} Slots Filled
                </span>
                <h2 className="font-display text-2xl font-black text-[#111111]">
                  {wizardStep === 1 && "Register to Reserve Your Slot"}
                  {wizardStep === 2 && "Step 1: Fill the Pre-Survey Form"}
                  {wizardStep === 3 && "Step 2: Fill the Post-Survey Feedback Form"}
                  {wizardStep === 4 && "You Are Successfully Registered! 🎉"}
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                {([1, 2, 3, 4] as const).map((stepNum) => (
                  <button
                    key={stepNum}
                    type="button"
                    onClick={() => {
                      if (stepNum === 1 || isEventRegistered) setWizardStep(stepNum);
                    }}
                    className={cn(
                      "w-8 h-8 rounded-lg font-mono text-xs font-bold border-2 transition-all cursor-pointer",
                      wizardStep === stepNum
                        ? "bg-[#D9541E] text-[#111111] border-[#111111]"
                        : isEventRegistered || stepNum < wizardStep
                          ? "bg-[#111111] text-[#F3EEE3] border-[#111111]"
                          : "bg-[#EAE3D2] text-[#4E463D] border-[#111111]/20 cursor-not-allowed"
                    )}
                  >
                    {stepNum}
                  </button>
                ))}
              </div>
            </div>

            {wizardStep === 1 && (
              <form onSubmit={handleWizardRegister} noValidate className="space-y-3.5 max-w-xl">
                <p className="text-sm text-[#4E463D]">
                  Enter your Name, Email, and Contact number to reserve 1 of the 500 event slots and unlock the Pre-Survey &amp; Post-Survey forms.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => {
                      setRegName(e.target.value);
                      if (regStatus !== "idle") setRegStatus("idle");
                    }}
                    placeholder="Full name"
                    aria-label="Full name"
                    required
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] text-sm text-[#111111] focus:outline-none focus:border-[#D9541E]"
                  />
                  <div className="flex gap-1.5">
                    <select
                      value={countryIso}
                      onChange={(e) => {
                        setCountryIso(e.target.value);
                        const rule = findCountryPhoneRule(e.target.value);
                        if (rule.iso !== "OTHER") {
                          setRegPhone((prev) => prev.replace(/\D/g, "").slice(0, rule.maxDigits));
                        }
                      }}
                      aria-label="Country calling code"
                      className="px-2.5 py-3 rounded-xl border-2 border-[#111111] bg-[#EAE3D2] text-xs font-mono font-bold text-[#111111]"
                    >
                      {COUNTRY_PHONE_RULES.map((c) => (
                        <option key={c.iso} value={c.iso}>
                          {c.iso === "OTHER" ? "Other (+)" : `${c.iso} ${c.dialCode}`}
                        </option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      inputMode="tel"
                      value={regPhone}
                      onChange={(e) => {
                        if (regStatus !== "idle") setRegStatus("idle");
                        if (isOtherCountry) {
                          setRegPhone(e.target.value.replace(/[^\d+\s-]/g, ""));
                        } else {
                          setRegPhone(e.target.value.replace(/\D/g, "").slice(0, selectedCountry.maxDigits));
                        }
                      }}
                      maxLength={isOtherCountry ? 20 : selectedCountry.maxDigits}
                      placeholder={
                        isOtherCountry
                          ? "+Code & number"
                          : `${selectedCountry.minDigits === selectedCountry.maxDigits ? selectedCountry.minDigits : `${selectedCountry.minDigits}-${selectedCountry.maxDigits}`}-digit contact`
                      }
                      aria-label="Contact number"
                      required
                      className="flex-1 min-w-0 px-3.5 py-3 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] text-sm text-[#111111] focus:outline-none focus:border-[#D9541E]"
                    />
                  </div>
                </div>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => {
                    setRegEmail(e.target.value);
                    if (regStatus !== "idle") setRegStatus("idle");
                  }}
                  placeholder="Google email (use same email for forms & Meet)"
                  aria-label="Email address"
                  required
                  className="w-full px-4 py-3 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] text-sm text-[#111111] focus:outline-none focus:border-[#D9541E]"
                />

                {regStatus === "error" && (
                  <p className="p-3 rounded-xl bg-[#D9541E]/20 border border-[#D9541E] text-xs font-bold text-[#111111] flex items-center gap-2" role="alert">
                    <AlertCircle size={15} className="text-[#D9541E] shrink-0" />
                    <span>{regError}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={regStatus === "loading" || slotStats.remainingSlots === 0}
                  className="btn-gradient px-6 py-3 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <span>
                    {slotStats.remainingSlots === 0
                      ? "All 500 Slots Filled"
                      : regStatus === "loading"
                        ? "Submitting..."
                        : "Submit & Continue to Pre-Survey →"}
                  </span>
                </button>
              </form>
            )}

            {wizardStep === 2 && (
              <div className="space-y-5">
                <p className="text-sm text-[#4E463D] leading-relaxed">
                  Fill out the <strong className="text-[#111111]">Pre-Survey Form</strong> using your <strong className="text-[#D9541E]">same Google email</strong>. When the form asks for Google Student Ambassador details, copy and paste these:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {ambassadorFields.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleCopy(item.label, item.value)}
                      className="text-left p-3.5 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] hover:border-[#D9541E] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-[10px] font-mono uppercase text-[#4E463D]">{item.label}</p>
                        <p className="font-mono font-bold text-xs sm:text-sm text-[#111111] truncate">{item.value}</p>
                      </div>
                      {copiedKey === item.label ? <Check size={14} className="text-[#D9541E] shrink-0" /> : <Copy size={14} className="shrink-0" />}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="https://producttrialsurvey.geministudentambassador.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => toggleChecklistItem("preSurvey", true)}
                    className="btn-gradient px-5 py-3 rounded-xl text-xs sm:text-sm inline-flex items-center gap-2"
                  >
                    Open Pre-Survey Form <ExternalLink size={14} />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      toggleChecklistItem("preSurvey", true);
                      setWizardStep(3);
                    }}
                    className="btn-burnt px-5 py-3 rounded-xl text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    Next: Fill Post-Survey Form <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}

            {wizardStep === 3 && (
              <div className="space-y-5">
                <p className="text-sm text-[#4E463D] leading-relaxed">
                  Now complete the <strong className="text-[#111111]">Post-Survey Feedback Form</strong> <strong className="text-[#D9541E]">BEFORE the Meet</strong> using the <strong className="text-[#111111]">same Google email</strong> (and Ambassador details: <code className="font-mono text-[#D9541E]">Ayush Sharma</code> / <code className="font-mono text-[#D9541E]">ayushsharma27127@gmail.com</code> / GID <code className="font-mono text-[#D9541E]">436</code>).
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="https://producttrialfeedback.geministudentambassador.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => toggleChecklistItem("postSurvey", true)}
                    className="btn-gradient px-5 py-3 rounded-xl text-xs sm:text-sm inline-flex items-center gap-2"
                  >
                    Open Post-Survey Feedback Form <ExternalLink size={14} />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      toggleChecklistItem("postSurvey", true);
                      setWizardStep(4);
                    }}
                    className="btn-burnt px-5 py-3 rounded-xl text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    Next: Finish Registration <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}

            {wizardStep === 4 && (
              <div className="p-5 rounded-xl border-2 border-[#111111] bg-[#EAE3D2] space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 size={22} className="text-[#D9541E] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display font-black text-lg text-[#111111]">
                      You are successfully registered!
                    </h3>
                    <p className="text-sm text-[#4E463D] mt-1 leading-relaxed">
                      Venue: <strong className="text-[#111111]">Online at Google Meet</strong> — the Meet link will be shared via <strong className="text-[#111111]">email</strong>. Make sure to join us at <strong className="text-[#111111]">3:00 PM on Sunday, 13 December 2026</strong> (stay at least 2 minutes per email &amp; pitch within 60 seconds), and <strong className="text-[#D9541E]">make sure to join the WhatsApp group for live updates</strong>!
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <a
                    href="https://chat.whatsapp.com/JQ71qL7v3fz54ICBhJqJ16"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => toggleChecklistItem("meetJoined", true)}
                    className="btn-gradient px-6 py-3 rounded-xl text-xs sm:text-sm inline-flex items-center gap-2"
                  >
                    Join WhatsApp Group for Updates <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            )}
          </div>
        </RevealOnScroll>

        {/* Rewards */}
        <RevealOnScroll>
          <div className="style-popart p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-4 flex items-center gap-2">
              <Trophy size={20} className="text-[#D9541E]" /> Rewards &amp; Recognition
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border-2 border-[#111111] bg-[#FAF6ED]">
                <span className="style-pixel px-2.5 py-0.5 text-[10px] font-bold">1 NATIONAL WINNER</span>
                <p className="font-display font-black text-lg text-[#111111] mt-2">Google Pixel 11</p>
                <p className="text-xs text-[#4E463D] mt-1">Awarded to the top national 2027 vision board &amp; motivation track pitch.</p>
              </div>
              <div className="p-4 rounded-xl border-2 border-[#111111] bg-[#FAF6ED]">
                <span className="style-pixel px-2.5 py-0.5 text-[10px] font-bold">ALL PARTICIPANTS</span>
                <p className="font-display font-black text-lg text-[#111111] mt-2">Google Participation Certificate</p>
                <p className="text-xs text-[#4E463D] mt-1">Official participation certificate from Google for everyone who submits &amp; participates.</p>
              </div>
            </div>
          </div>
        </RevealOnScroll>

        {/* Important Account & Meet Rules */}
        <RevealOnScroll>
          <div className="style-retro p-6 sm:p-8 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#111111]">Important Participation Rules</h2>
            <ul className="space-y-2.5 text-sm text-[#4E463D]">
              <li>
                <strong className="text-[#111111]">Fill All Forms With the SAME Email:</strong> Use the <strong className="text-[#D9541E]">exact same Google email address</strong> for the Pre-Survey Form, Post-Survey Feedback Form, and Google Meet.
              </li>
              <li>
                <strong className="text-[#111111]">Using Multiple Accounts?</strong> You are <strong className="text-[#111111]">NOT required to re-register</strong> in the 500-slot sheet for extra accounts — simply fill the <strong className="text-[#111111]">Pre-Survey &amp; Post-Survey forms</strong> and <strong className="text-[#111111]">join the Meet for at least 2 minutes for each email</strong> to increase your winning chances!
              </li>
              <li>
                <strong className="text-[#111111]">Event Venue &amp; Meet Link:</strong> The event is <strong className="text-[#111111]">Online at Google Meet</strong> on <strong className="text-[#111111]">Sunday, 13 December at 3:00 PM</strong>. The Meet link will be shared via <strong className="text-[#D9541E]">email</strong> and inside the{" "}
                <a
                  href="https://chat.whatsapp.com/JQ71qL7v3fz54ICBhJqJ16"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#D9541E] font-bold underline"
                >
                  WhatsApp Group
                </a>.
              </li>
            </ul>
          </div>
        </RevealOnScroll>

        {/* Copyable Ambassador Details */}
        <RevealOnScroll>
          <div className="style-retro p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              Google Student Ambassador Details (Click to Copy)
            </h2>
            <p className="text-sm text-[#4E463D] mb-4">
              Both the Pre-Survey and Post-Survey forms ask for Ambassador details. Click any card below to copy accurately:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {ambassadorFields.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleCopy(item.label, item.value)}
                  className="text-left p-4 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] hover:border-[#D9541E] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#4E463D]">
                      {item.label}
                    </p>
                    <p className="font-mono font-bold text-sm text-[#111111] truncate mt-0.5">
                      {item.value}
                    </p>
                  </div>
                  <span className="shrink-0 p-2 rounded-lg bg-[#EAE3D2] border border-[#111111]/20 text-[#111111]">
                    {copiedKey === item.label ? <Check size={14} className="text-[#D9541E]" /> : <Copy size={14} />}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        {/* How It Works */}
        <RevealOnScroll>
          <div className="style-editorial-card p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-6">How It Works (Required Before Meet)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {steps.map((s) => (
                <div key={s.num} className="p-4 rounded-xl border-2 border-[#111111]/20 bg-[#FAF6ED] flex flex-col justify-between gap-3">
                  <div>
                    <span className="style-pixel px-2 py-0.5 text-[10px] font-bold text-[#111111]">STEP {s.num}</span>
                    <h3 className="font-display font-bold text-base text-[#111111] mt-2">{s.title}</h3>
                    <p className="text-xs text-[#4E463D] mt-1 leading-relaxed">{s.desc}</p>
                  </div>
                  {s.linkUrl && (
                    <a
                      href={s.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono font-bold text-[#D9541E] hover:underline inline-flex items-center gap-1 pt-1"
                    >
                      {s.linkLabel} <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        {/* Interactive Participation Checklist */}
        <RevealOnScroll>
          <div className="style-editorial-card p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-[#111111]">
                Your Participation Checklist
              </h2>
              <span className="style-pixel px-2.5 py-0.5 text-xs font-bold text-[#111111]">
                {[
                  isEventRegistered,
                  isEventRegistered || checklist.preSurvey,
                  isEventRegistered || checklist.postSurvey,
                  checklist.meetJoined,
                ].filter(Boolean).length}{" "}
                / 4 Done
              </span>
            </div>

            <div className="space-y-3">
              {/* 1. Auto-fetched Event Registration */}
              <div
                className={cn(
                  "p-4 rounded-xl border-2 flex items-start justify-between gap-3",
                  isEventRegistered
                    ? "bg-[#111111] text-[#F3EEE3] border-[#D9541E]"
                    : "bg-[#FAF6ED] text-[#111111] border-[#111111]/20"
                )}
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    size={18}
                    className={cn("shrink-0 mt-0.5", isEventRegistered ? "text-[#D9541E]" : "text-[#4E463D]/40")}
                  />
                  <div>
                    <p className="font-display font-bold text-sm">
                      1. Registered for the Event (1 of 500 Slots)
                    </p>
                    <p className={cn("text-xs mt-0.5", isEventRegistered ? "text-[#F3EEE3]/80" : "text-[#4E463D]")}>
                      {isEventRegistered
                        ? "Verified automatically — your Name, Email & Contact are recorded."
                        : "Auto-checked once you submit Name, Email & Contact in the registration form above."}
                    </p>
                  </div>
                </div>
                <span className="style-pixel px-2 py-0.5 text-[10px] font-bold shrink-0 text-[#111111]">
                  {isEventRegistered ? "AUTO-VERIFIED" : "PENDING"}
                </span>
              </div>

              {/* 2. Pre-Survey Form (Auto-verified if registered) */}
              <div
                className={cn(
                  "p-4 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
                  isEventRegistered || checklist.preSurvey
                    ? "bg-[#111111] text-[#F3EEE3] border-[#D9541E]"
                    : "bg-[#FAF6ED] text-[#111111] border-[#111111]/20"
                )}
              >
                <button
                  type="button"
                  onClick={() => toggleChecklistItem("preSurvey")}
                  className="flex items-start gap-3 text-left cursor-pointer"
                >
                  <CheckCircle2
                    size={18}
                    className={cn(
                      "shrink-0 mt-0.5",
                      isEventRegistered || checklist.preSurvey ? "text-[#D9541E]" : "text-[#4E463D]/40"
                    )}
                  />
                  <div>
                    <p className="font-display font-bold text-sm">
                      2. Fill Pre-Survey Form (Before Meet)
                    </p>
                    <p className={cn("text-xs mt-0.5", isEventRegistered || checklist.preSurvey ? "text-[#F3EEE3]/80" : "text-[#4E463D]")}>
                      Use the SAME email address &amp; enter the Ambassador details above.
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                  {isEventRegistered && (
                    <span className="style-pixel px-2 py-0.5 text-[10px] font-bold text-[#111111]">
                      AUTO-VERIFIED
                    </span>
                  )}
                  <a
                    href="https://producttrialsurvey.geministudentambassador.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => toggleChecklistItem("preSurvey", true)}
                    className="btn-gradient px-4 py-2 rounded-lg text-xs inline-flex items-center gap-1.5"
                  >
                    Open Pre-Survey <ExternalLink size={12} />
                  </a>
                </div>
              </div>

              {/* 3. Post-Survey Form (Auto-verified if registered) */}
              <div
                className={cn(
                  "p-4 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
                  isEventRegistered || checklist.postSurvey
                    ? "bg-[#111111] text-[#F3EEE3] border-[#D9541E]"
                    : "bg-[#FAF6ED] text-[#111111] border-[#111111]/20"
                )}
              >
                <button
                  type="button"
                  onClick={() => toggleChecklistItem("postSurvey")}
                  className="flex items-start gap-3 text-left cursor-pointer"
                >
                  <CheckCircle2
                    size={18}
                    className={cn(
                      "shrink-0 mt-0.5",
                      isEventRegistered || checklist.postSurvey ? "text-[#D9541E]" : "text-[#4E463D]/40"
                    )}
                  />
                  <div>
                    <p className="font-display font-bold text-sm">
                      3. Fill Post-Survey Feedback Form (Before Meet)
                    </p>
                    <p className={cn("text-xs mt-0.5", isEventRegistered || checklist.postSurvey ? "text-[#F3EEE3]/80" : "text-[#4E463D]")}>
                      Fill with the SAME email address before joining the Meet.
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                  {isEventRegistered && (
                    <span className="style-pixel px-2 py-0.5 text-[10px] font-bold text-[#111111]">
                      AUTO-VERIFIED
                    </span>
                  )}
                  <a
                    href="https://producttrialfeedback.geministudentambassador.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => toggleChecklistItem("postSurvey", true)}
                    className="btn-burnt px-4 py-2 rounded-lg text-xs inline-flex items-center gap-1.5"
                  >
                    Open Post-Survey <ExternalLink size={12} />
                  </a>
                </div>
              </div>

              {/* 4. Join Meet */}
              <div className="p-4 rounded-xl border-2 border-[#111111]/20 bg-[#FAF6ED] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleChecklistItem("meetJoined")}
                  className="flex items-start gap-3 text-left cursor-pointer"
                >
                  <CheckCircle2
                    size={18}
                    className={cn("shrink-0 mt-0.5", checklist.meetJoined ? "text-[#D9541E]" : "text-[#4E463D]/40")}
                  />
                  <div>
                    <p className="font-display font-bold text-sm text-[#111111]">
                      4. Join Google Meet on 13 Dec (Sun) at 3:00 PM
                    </p>
                    <p className="text-xs text-[#4E463D] mt-0.5">
                      Join for at least 2 minutes per email &amp; pitch within 60 seconds. Meet link shared in WhatsApp.
                    </p>
                  </div>
                </button>
                <a
                  href="https://chat.whatsapp.com/JQ71qL7v3fz54ICBhJqJ16"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => toggleChecklistItem("meetJoined", true)}
                  className="px-4 py-2 rounded-lg border-2 border-[#111111] bg-[#EAE3D2] hover:border-[#D9541E] text-xs font-bold text-[#111111] inline-flex items-center gap-1.5 self-start sm:self-center shrink-0"
                >
                  WhatsApp Meet Link <ExternalLink size={12} />
                </a>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#111111]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#4E463D]">
                Need everything in one place? Read the official <strong className="text-[#111111]">Participant Guide</strong> covering all event steps, pitch rules, and email instructions.
              </p>
              <a
                href="https://drive.google.com/file/d/1u1rZo3y2NFFi5TRFpA4e1Quxw70BPCkH/view?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl border-2 border-[#111111] bg-[#EAE3D2] hover:border-[#D9541E] text-xs font-bold text-[#111111] inline-flex items-center gap-1.5 self-start sm:self-center shrink-0"
              >
                Participant Guide (All You Need) <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 1. Google Gemini Side Quest IRL Page
// ─────────────────────────────────────────

function GeminiSideQuestPage({ event }: { event: Event }) {
  const { showToast } = useToast();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [appliedCount, setAppliedCount] = useState<number | null>(null);
  const [savingApplied, setSavingApplied] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setHasApplied(localStorage.getItem("sidequest_irl_applied") === "true");
    });

    let active = true;
    fetch("/api/events/side-quest-applied", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && typeof data?.appliedCount === "number") {
          setAppliedCount(data.appliedCount);
        }
      })
      .catch(() => {
        // Keep fallback state if offline
      });

    return () => {
      active = false;
      cancelAnimationFrame(raf);
    };
  }, []);

  const toggleApplied = async () => {
    if (savingApplied) return;
    const next = !hasApplied;
    setHasApplied(next);
    localStorage.setItem("sidequest_irl_applied", next ? "true" : "false");
    setAppliedCount((prev) => Math.max(0, (prev ?? 0) + (next ? 1 : -1)));
    setSavingApplied(true);

    try {
      const res = await fetch("/api/events/side-quest-applied", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applied: next }),
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data?.appliedCount === "number") {
          setAppliedCount(data.appliedCount);
        }
      }
      showToast(next ? "Marked as Applied!" : "Removed Applied status", "success");
    } catch {
      showToast(next ? "Saved Applied status locally." : "Removed Applied status.", "info");
    } finally {
      setSavingApplied(false);
    }
  };

  const ambassadorFields = [
    { label: "How Did You Hear About This?", value: "Google Student Ambassador" },
    { label: "Ambassador Name", value: "Ayush Sharma" },
    { label: "Ambassador Email", value: "ayushsharma27127@gmail.com" },
    { label: "Ambassador GID", value: "436" },
  ];

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(label);
      showToast(`Copied "${value}"`, "success");
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      showToast("Clipboard blocked. Copy manually.", "error");
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt="Google" fallback="Google" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase">
                  LIVE NOW
                </span>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3] uppercase">
                  {event.type}
                </span>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#EAE3D2] text-[#111111] border border-[#111111]/20">
                  Deadline: 15 December 2026
                </span>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#FAF6ED] text-[#111111] border border-[#111111] inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#D9541E] animate-pulse" />
                  Live: {(appliedCount ?? 0).toLocaleString()} Applied
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
                Google Gemini Side Quest IRL
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">
                Answer just 5 questions with Gemini and stand a chance to win Google Pixel prizes &amp; an IIT Bombay sponsored trip!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href="https://goo.gle/sidequest"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Step 1: Take the Quiz <ExternalLink size={15} />
            </a>
            <a
              href="https://goo.gle/sidequest-form"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-burnt px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Step 2: Submission Form <ExternalLink size={15} />
            </a>
            <a
              href="https://www.youtube.com/shorts/vEDou7XaIq0"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-full border-2 border-[#111111] bg-[#FAF6ED] text-sm font-bold text-[#111111] hover:border-[#D9541E] inline-flex items-center gap-2 min-h-[44px]"
            >
              <Video size={15} className="text-[#D9541E]" /> Watch Video Short
            </a>
            <button
              type="button"
              role="checkbox"
              aria-checked={hasApplied}
              disabled={savingApplied}
              onClick={toggleApplied}
              className={cn(
                "px-5 py-3 rounded-full border-2 text-sm font-bold inline-flex items-center gap-2.5 min-h-[44px] transition-all cursor-pointer",
                hasApplied
                  ? "bg-[#111111] text-[#F3EEE3] border-[#D9541E] shadow-[3px_3px_0_#D9541E]"
                  : "bg-[#FAF6ED] text-[#111111] border-[#111111] hover:border-[#D9541E]"
              )}
            >
              <span
                className={cn(
                  "w-4 h-4 rounded border-2 flex items-center justify-center shrink-0",
                  hasApplied ? "bg-[#D9541E] border-[#D9541E] text-[#F3EEE3]" : "border-[#111111] bg-white"
                )}
              >
                {hasApplied && <Check size={12} strokeWidth={3} />}
              </span>
              <span>{hasApplied ? "I Have Applied" : "Mark as Applied"}</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[#D9541E]/15 text-[#D9541E]">
                {(appliedCount ?? 0).toLocaleString()}
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <RevealOnScroll>
          <div className="style-popart p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-4 flex items-center gap-2">
              <Trophy size={20} className="text-[#D9541E]" /> Rewards Up For Grabs
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                "Google Pixel 11",
                "Google Pixel Watch",
                "Google Pixel Buds",
                "Premium Projector",
                "Exclusive Google Bags",
                "Fully Sponsored Trip to IIT Bombay",
              ].map((reward) => (
                <div key={reward} className="p-3.5 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] text-xs font-bold text-[#111111] flex items-center gap-2">
                  <Sparkles size={14} className="text-[#D9541E] shrink-0" />
                  <span>{reward}</span>
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="style-retro p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              Important: Use These Ambassador Referral Details
            </h2>
            <p className="text-sm text-[#4E463D] mb-5">
              Click any field below to copy it accurately when filling out Step 2 (<code className="font-mono text-[#D9541E]">goo.gle/sidequest-form</code>).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ambassadorFields.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleCopy(item.label, item.value)}
                  className="text-left p-4 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] hover:border-[#D9541E] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#4E463D]">
                      {item.label}
                    </p>
                    <p className="font-mono font-bold text-sm text-[#111111] truncate mt-0.5">
                      {item.value}
                    </p>
                  </div>
                  <span className="shrink-0 p-2 rounded-lg bg-[#EAE3D2] border border-[#111111]/20 text-[#111111]">
                    {copiedKey === item.label ? <Check size={14} className="text-[#D9541E]" /> : <Copy size={14} />}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="style-editorial-card p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#111111]">How to Participate</h2>
            <ol className="space-y-3 text-sm text-[#4E463D]">
              <li className="flex items-start gap-3">
                <span className="style-pixel px-2 py-0.5 text-xs font-bold text-[#111111]">1</span>
                <span>Take the interactive 5-question Gemini Side Quest quiz at <strong className="text-[#111111]">goo.gle/sidequest</strong>.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="style-pixel px-2 py-0.5 text-xs font-bold text-[#111111]">2</span>
                <span>Complete the submission form at <strong className="text-[#111111]">goo.gle/sidequest-form</strong> using the Google Student Ambassador details above (Name: Ayush Sharma, GID: 436) before <strong className="text-[#D9541E]">15 December 2026</strong>.</span>
              </li>
            </ol>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="https://tinyurl.com/Side-Quest-Guide"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-burnt px-5 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5"
              >
                Complete Participation Guide <ExternalLink size={13} />
              </a>
              <a
                href="https://getquesting.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] text-xs font-bold text-[#111111] hover:border-[#D9541E] inline-flex items-center gap-1.5"
              >
                Official Website (getquesting.com) <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 2. Tata Crucible Campus Quiz 2026 Page
// ─────────────────────────────────────────

function TataCruciblePage({ event }: { event: Event }) {
  const quizUrl =
    "https://unstop.com/quiz/crp-tata-crucible-campus-quiz-2026-tata-crucible-quiz-2026-2027-tata-group-1772214?lb=bGNUlU8x&utm_medium=Share&utm_source=quizzes&utm_campaign=Ayushsha2443";

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt="Tata Group" fallback="Tata" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase">COLLEGE STUDENTS ONLY</span>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3] uppercase">
                  5-Minute Quiz
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
                Tata Crucible Campus Quiz 2026
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">by Tata Group • Hosted on Unstop</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href={quizUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Take the 5-Minute Quiz on Unstop <ExternalLink size={15} />
            </a>
            <EventActionBar event={event} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <RevealOnScroll>
          <div className="style-victorian p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-4 flex items-center gap-2">
              <Trophy size={20} className="text-[#D9541E]" /> Prizes & Opportunities
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { title: "₹2.5 Lakh Cash Prize", sub: "Grand championship cash rewards" },
                { title: "Tata Internships", sub: "Internship opportunities with Tata Group" },
                { title: "Brand Vouchers", sub: "Taj, Starbucks & BigBasket gift vouchers" },
                { title: "Official Certificates", sub: "Verified national quiz participation certificates" },
              ].map((p) => (
                <div key={p.title} className="p-4 rounded-xl border border-[#111111]/20 bg-[#EAE3D2]">
                  <p className="font-display font-bold text-sm text-[#111111]">{p.title}</p>
                  <p className="text-xs text-[#4E463D] mt-1">{p.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 3. AWS Student AI Bootcamp Page
// ─────────────────────────────────────────

function AWSAIBootcampPage({ event }: { event: Event }) {
  const stages = [
    {
      stage: "Webinar 1 — Unlocking the Power of Generative AI",
      window: "17 Nov 2026 • 06:00 PM – 06:15 PM IST",
      desc: "Explore how Generative AI models create content, power smart apps, and turn ideas into practical cloud solutions.",
      round: "Leaderboard Round 1 (Quiz Results Window: 27 Nov – 20 Dec 2026)",
    },
    {
      stage: "Webinar 2 — Build Faster with AI: Spec-Driven Development Using Kiro",
      window: "27 Nov 2026 • 06:00 PM – 06:15 PM IST",
      desc: "Learn how Kiro converts ideas into structured requirements, designs, and implementation tasks to accelerate development.",
      round: "Leaderboard Round 2 (11 Dec 2026 • 04:00 PM – 05:00 PM IST)",
    },
    {
      stage: "Webinar 3 — Build Your Own AI Assistant: RAG with Amazon Bedrock Knowledge Bases",
      window: "11 Dec 2026 • 06:00 PM – 06:15 PM IST",
      desc: "Connect foundation models with your own datasets using Retrieval-Augmented Generation (RAG) and Amazon Bedrock Knowledge Bases.",
      round: "Leaderboard Round 3 (18 Dec 2026 • 04:00 PM – 05:00 PM IST)",
    },
    {
      stage: "Webinar 4 — Beyond Chatbots: Tool-Using AI Agents with Strands Agents & MCP",
      window: "18 Dec 2026 • 06:00 PM – 06:15 PM IST",
      desc: "Build autonomous AI agents using Strands Agents and Model Context Protocol (MCP) to interact with tools and external systems.",
      round: "Leaderboard Round 4 Quiz Unlock after session",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-futuristic border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt="AWS" fallback="AWS" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase">WIN APPLE AIRPODS + AWS SWAG</span>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">
                  Individual • Online
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
                Student AI Bootcamp – Sponsored by AWS
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">
                4-Part Live Series • Open to India college students aged 18+
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href="https://tinyurl.com/4kny395f"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Step 1: Verify Student Status (AWS Builder Center) <ExternalLink size={15} />
            </a>
            <a
              href="https://tinyurl.com/ydmmpfpf"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-burnt px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Step 2: Register on Unstop <ExternalLink size={15} />
            </a>
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <RevealOnScroll>
          <div className="style-popart p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-3 flex items-center gap-2">
              <Trophy size={20} className="text-[#D9541E]" /> Rewards &amp; Registration (Takes 2 Minutes)
            </h2>
            <p className="text-sm text-[#4E463D] mb-4 leading-relaxed">
              Solve the AWS AI Quiz for a chance to win <strong className="text-[#111111]">Apple AirPods + Premium AWS Swag</strong>, plus <strong className="text-[#D9541E]">Amazon Gift Cards for 100 quiz winners</strong>.
            </p>
            <ol className="space-y-2 text-sm text-[#111111]">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-[#D9541E] shrink-0" />
                <span><strong>Step 1:</strong> Verify your student status on AWS Builder Center (<code className="font-mono text-[#D9541E]">tinyurl.com/4kny395f</code>).</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-[#D9541E] shrink-0" />
                <span><strong>Step 2:</strong> Complete your registration on Unstop (<code className="font-mono text-[#D9541E]">tinyurl.com/ydmmpfpf</code>).</span>
              </li>
            </ol>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="style-futuristic-card p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-6 flex items-center gap-2">
              <Clock size={20} className="text-[#D9541E]" /> Stages &amp; Timelines
            </h2>
            <div className="space-y-5">
              {stages.map((item, idx) => (
                <div key={item.stage} className="p-5 rounded-xl border-2 border-[#111111]/20 bg-[#EAE3D2]/60 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="style-pixel px-2.5 py-0.5 text-xs font-bold text-[#111111]">
                      STAGE {idx + 1}
                    </span>
                    <span className="text-xs font-mono font-bold text-[#D9541E]">
                      {item.window}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#111111]">{item.stage}</h3>
                  <p className="text-xs text-[#4E463D] leading-relaxed">{item.desc}</p>
                  <p className="text-xs font-mono font-semibold text-[#111111] pt-1 border-t border-[#111111]/10">
                    🏆 {item.round}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 4. Gemini 4 Sprints Page
// ─────────────────────────────────────────

function Gemini4SprintsPage({ event }: { event: Event }) {
  const themes = [
    { name: "Finance", desc: "Automated risk modeling, fraud detection, and autonomous banking agents." },
    { name: "Health", desc: "Clinical workflows, diagnostics support, and patient wellness tools." },
    { name: "Gaming", desc: "Generative NPC dialogue, procedural world-building, and adaptive gameplay." },
    { name: "Education", desc: "Adaptive tutoring companions, multimodal learning aids, and localized curriculum." },
    { name: "Open Innovation / AI for India", desc: "Hyper-localized solutions and public-good AI built via Google AI Studio." },
  ];

  const cities = [
    { city: "Delhi NCR", date: "18 December 2026" },
    { city: "Pune", date: "19 December 2026" },
    { city: "Hyderabad", date: "TBA" },
    { city: "Bengaluru", date: "TBA" },
  ];

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt="Google" fallback="Google" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase">FEATURED GOOGLE SPRINT</span>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3] uppercase">
                  Hybrid • 9:00 AM – 5:00 PM
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
                Gemini 4 Sprints
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">
                Presented by Google DeepMind &amp; Google Cloud • Evaluated by Google Experts
              </p>
            </div>
          </div>

          <EventActionBar event={event} />
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <RevealOnScroll>
          <div className="style-editorial-card p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#111111]">Session Details &amp; Mandatory Stack</h2>
            <p className="text-sm text-[#4E463D] leading-relaxed">
              Join a full-day hybrid sprint to build next-generation AI agents and applications with dedicated mentorship and cloud resources. All submissions must actively use <strong className="text-[#111111]">Google ecosystem tools, the Gemini API, and be deployed on Google Cloud Run</strong>.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl border border-[#111111]/20 bg-[#FAF6ED]">
                <p className="text-[11px] font-mono uppercase text-[#4E463D]">Duration &amp; Format</p>
                <p className="font-display font-bold text-sm text-[#111111] mt-1">9:00 AM – 5:00 PM (Hybrid)</p>
              </div>
              <div className="p-4 rounded-xl border border-[#111111]/20 bg-[#FAF6ED]">
                <p className="text-[11px] font-mono uppercase text-[#4E463D]">Build Path</p>
                <p className="font-display font-bold text-sm text-[#111111] mt-1">Google AI Studio or Antigravity</p>
              </div>
              <div className="p-4 rounded-xl border border-[#111111]/20 bg-[#FAF6ED]">
                <p className="text-[11px] font-mono uppercase text-[#4E463D]">Rewards</p>
                <p className="font-display font-bold text-sm text-[#D9541E] mt-1">Swag, Cloud Credits &amp; 3 Mo Google AI Pro</p>
              </div>
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="style-retro p-6 sm:p-8 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#111111]">Important Venue &amp; Attendance Guidelines</h2>
            <ul className="space-y-2 text-sm text-[#4E463D]">
              <li><strong className="text-[#111111]">Arrival Time:</strong> Arrive at the venue at least 15 minutes early (by <strong>08:45 AM</strong>).</li>
              <li><strong className="text-[#111111]">Admission Policy:</strong> Confirmation emails do not guarantee admission. Entry is strictly first-come, first-served until venue capacity is reached.</li>
              <li><strong className="text-[#111111]">Application Evaluation:</strong> Participants are evaluated solely on the submitted idea note and slides in the application form — complete them carefully.</li>
              <li><strong className="text-[#111111]">BYOD Session:</strong> Bring your own laptop/device and use <code className="font-mono text-[#D9541E]">ai.studio/build</code> or local Antigravity.</li>
            </ul>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="style-editorial-card p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-4">Challenge Themes</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {themes.map((t) => (
                <div key={t.name} className="p-4 rounded-xl border border-[#111111]/20 bg-[#FAF6ED]">
                  <p className="font-display font-bold text-sm text-[#111111]">{t.name}</p>
                  <p className="text-xs text-[#4E463D] mt-1 leading-relaxed">{t.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="style-popart p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#111111]">Core Goals &amp; Submission Requirements</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border-2 border-[#111111] bg-[#FAF6ED]">
                <span className="style-pixel px-2 py-0.5 text-[10px] font-bold">GOAL 1</span>
                <p className="font-display font-bold text-sm text-[#111111] mt-2">Core Logic Execution</p>
                <p className="text-xs text-[#4E463D] mt-1">Verify primary user flows and agent logic work live. Static mockups and non-functional UIs are strictly prohibited.</p>
              </div>
              <div className="p-4 rounded-xl border-2 border-[#111111] bg-[#FAF6ED]">
                <span className="style-pixel px-2 py-0.5 text-[10px] font-bold">GOAL 2</span>
                <p className="font-display font-bold text-sm text-[#111111] mt-2">Gemini API Integration</p>
                <p className="text-xs text-[#4E463D] mt-1">Integrate real backend Gemini API calls rather than hardcoded responses (using your own API key).</p>
              </div>
              <div className="p-4 rounded-xl border-2 border-[#111111] bg-[#FAF6ED]">
                <span className="style-pixel px-2 py-0.5 text-[10px] font-bold">GOAL 3</span>
                <p className="font-display font-bold text-sm text-[#111111] mt-2">Google Cloud Run Deployment</p>
                <p className="text-xs text-[#4E463D] mt-1">Deploy your working agent/app to Google Cloud Run and submit a public, live URL for Google expert judging.</p>
              </div>
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="style-victorian p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-4">Register for Your Nearest City</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              {cities.map((c) => (
                <div key={c.city} className="p-3.5 rounded-xl border border-[#111111]/20 bg-[#FAF6ED]">
                  <p className="font-display font-bold text-sm text-[#111111]">{c.city}</p>
                  <p className="text-xs font-mono text-[#D9541E] mt-0.5">{c.date}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#4E463D] mb-4">
              Share your build using <strong>#GoogleCloud</strong>, <strong>#GoogleDeepMind</strong>, and <strong>#GeminiBuildathon</strong>. Shortlisted teams earn swag, Google Cloud Credits, and 3 months of Google AI Pro!
            </p>
            <a
              href="https://rsvp.withgoogle.com/events/gemini-sprints?pli=1"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient px-6 py-3 rounded-xl text-xs sm:text-sm inline-flex items-center gap-2"
            >
              Apply for Gemini 4 Sprints <ExternalLink size={14} />
            </a>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 5. THE C-SUITE SUMMIT 2026 Page
// ─────────────────────────────────────────

function CSuiteSummitPage({ event }: { event: Event }) {
  const themes = [
    { title: "AI & the Future of Business Growth", desc: "How artificial intelligence is changing products, operations, marketing, and customer experiences." },
    { title: "Technology × Marketing: Breaking Silos", desc: "Aligning technology and marketing teams to deliver stronger measurable business outcomes." },
    { title: "Building Scalable Digital Businesses", desc: "Lessons on product innovation, technology infrastructure, and sustainable growth." },
    { title: "The New Age of Marketing", desc: "How data, automation, AI, and customer insights transform brand building and acquisition." },
    { title: "From Innovation to Market Leadership", desc: "Turning technology capabilities and marketing strategies into measurable business impact." },
  ];

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt="Founders Connect" fallback="FC" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase">APPROVAL-BASED • FREE</span>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">
                  11 Dec 2026 • 2:00 PM – 6:00 PM
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
                THE C-SUITE SUMMIT 2026
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">
                Presented by Founders Connect • HARTRON, IAMAI, Nasscom, Gurugram
              </p>
            </div>
          </div>
          <EventActionBar event={event} />
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <RevealOnScroll>
          <div className="style-editorial-card p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#111111]">Where Technology Meets Growth</h2>
            <p className="text-sm text-[#4E463D] leading-relaxed">
              THE C-SUITE SUMMIT 2026 brings together CTOs, CMOs, CXOs, startup founders, investors, and business decision-makers in one room for leadership panels, practical discussions, and high-value networking — focusing on real-world collaboration over lengthy slides.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
              <div className="p-4 rounded-xl border border-[#111111]/20 bg-[#FAF6ED]">
                <p className="font-mono uppercase text-[#4E463D]">Venue</p>
                <p className="font-bold text-[#111111] mt-1">HARTRON, IAMAI, Nasscom, Plot No 1, Udyog Vihar Phase I, Sector 20, Gurugram 122016</p>
              </div>
              <div className="p-4 rounded-xl border border-[#111111]/20 bg-[#FAF6ED]">
                <p className="font-mono uppercase text-[#4E463D]">Dress Code &amp; Entry</p>
                <p className="font-bold text-[#111111] mt-1">Smart / Business Casual • Limited &amp; Approval-Based</p>
              </div>
              <div className="p-4 rounded-xl border border-[#111111]/20 bg-[#FAF6ED]">
                <p className="font-mono uppercase text-[#4E463D]">Enquiries</p>
                <p className="font-bold text-[#111111] mt-1">harsh.foundersconnect@gmail.com • +91-6264091415</p>
              </div>
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="style-retro p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-4">Key Discussion Themes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {themes.map((t) => (
                <div key={t.title} className="p-4 rounded-xl border border-[#111111]/20 bg-[#FAF6ED]">
                  <p className="font-display font-bold text-sm text-[#111111]">{t.title}</p>
                  <p className="text-xs text-[#4E463D] mt-1">{t.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="style-victorian p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-display font-bold text-lg text-[#111111] mb-3">What Happens</h3>
              <ul className="space-y-1.5 text-xs text-[#4E463D]">
                <li>• Welcome refreshments &amp; networking</li>
                <li>• Opening introductions &amp; summit overview</li>
                <li>• Leadership panel: The Future of Technology and Marketing</li>
                <li>• CTO × CMO × CXO leadership discussions &amp; Q&amp;A</li>
                <li>• Curated networking &amp; contact exchange</li>
              </ul>
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-[#111111] mb-3">Who Should Attend</h3>
              <ul className="space-y-1.5 text-xs text-[#4E463D]">
                <li>• CTOs, CIOs, CMOs, VP Engineering &amp; Brand Leaders</li>
                <li>• Product, AI &amp; Digital Transformation Leaders</li>
                <li>• Startup Founders, Co-Founders &amp; Growth Leaders</li>
                <li>• Investors &amp; Ecosystem Enablers</li>
              </ul>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 6. IDEAS OVER PIZZA Page
// ─────────────────────────────────────────

function IdeasOverPizzaPage({ event }: { event: Event }) {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt="Ideas Over Pizza" fallback="IOP" size="lg" />
            <div>
              <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase mb-2 inline-block">GURUGRAM MEETUP</span>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">IDEAS OVER PIZZA</h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">12 December 2026 • 3:00 PM – 6:00 PM • Ofis Square, MG Road, Gurugram</p>
            </div>
          </div>
          <EventActionBar event={event} />
        </div>
      </div>

      <div className="container-narrow py-12">
        <RevealOnScroll>
          <div className="style-editorial-card p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#111111]">About This Meetup</h2>
            <p className="text-sm text-[#4E463D] leading-relaxed">
              Got an idea? Connect with founders, creators, and investors in Gurugram, share your thoughts, get candid feedback, and find potential collaborators over pizza.
            </p>
            <div className="flex flex-wrap gap-4 text-xs font-mono text-[#111111] pt-2">
              <span className="px-3 py-2 rounded-lg bg-[#FAF6ED] border border-[#111111]/20">📅 12 December 2026</span>
              <span className="px-3 py-2 rounded-lg bg-[#FAF6ED] border border-[#111111]/20">⏰ 3:00 PM – 6:00 PM</span>
              <span className="px-3 py-2 rounded-lg bg-[#FAF6ED] border border-[#111111]/20">📍 Ofis Square, MG Road, Gurugram</span>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 7. WINTERHACKS — Bharat Builds Tour Page
// ─────────────────────────────────────────

function WinterhacksAwsPage({ event }: { event: Event }) {
  const ideas = [
    { name: "Fog Mode", desc: "Predict North India train connection misses from live delays.", stack: "EventBridge · Lambda · DynamoDB · SNS" },
    { name: "Shaadi Seating Solver", desc: "Seat 400 wedding guests around family constraints in seconds.", stack: "Amplify · Step Functions · Lambda" },
    { name: "Gully Cricket Highlights", desc: "Extract boundaries & wickets with Hinglish commentary.", stack: "S3 · Rekognition · Polly · Lambda" },
    { name: "Andaaz Se", desc: "Convert verbal home recipes into exact gram measurements.", stack: "Transcribe · Strands Agents · S3" },
    { name: "Jugaad Fixer", desc: "Diagnose appliance fixes or flag when to call a technician.", stack: "Strands Agents · Rekognition · Location" },
    { name: "Bug Time Machine", desc: "Replay production crashes locally without storing PII.", stack: "SAM CLI · Finch · CloudWatch" },
  ];

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-futuristic border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt="WeMakeDevs AWS" fallback="AWS" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase">TOP 10 FAST-TRACK AMAZON INTERVIEWS</span>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">
                  Dec 17–20, 2026 • Teams 1–4
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
                WINTERHACKS — Bharat Builds Tour
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">
                WeMakeDevs × AWS Builder Center • Online across India • Free to enter
              </p>
            </div>
          </div>
          <EventActionBar event={event} />
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <RevealOnScroll>
          <div className="style-popart p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#111111] flex items-center gap-2">
              <Trophy size={20} className="text-[#D9541E]" /> Prizes Worth ₹10 Lakh + Amazon Fast-Track Interviews
            </h2>
            <p className="text-sm text-[#4E463D] leading-relaxed">
              Top 10 pre-final year (2028) and final year (2027) students skip the screening round for a 6-month internship or full-time interview at Amazon. The 8 best projects win AWS credits: <strong className="text-[#111111]">1st place $3,000</strong> and <strong className="text-[#111111]">2nd–8th place $1,000 × 7</strong>, plus certificates for every valid submission.
            </p>
            <p className="text-xs font-mono text-[#111111]">
              One mandatory rule: Whatever you build must run on AWS (AWS open-source tools like Strands Agents, SAM CLI, LocalStack, PartyRock or AWS services like Lambda, DynamoDB, Amplify, S3). New AWS accounts get up to $200 free credits; student verification on AWS Builder Center unlocks $579 of rewards.
            </p>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="style-editorial-card p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-4">6 Winter Project Ideas</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {ideas.map((idea) => (
                <div key={idea.name} className="p-4 rounded-xl border border-[#111111]/20 bg-[#FAF6ED]">
                  <p className="font-display font-bold text-sm text-[#111111]">{idea.name}</p>
                  <p className="text-xs text-[#4E463D] mt-1">{idea.desc}</p>
                  <p className="text-[11px] font-mono text-[#D9541E] mt-2">{idea.stack}</p>
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="style-retro p-6 sm:p-8 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#111111]">4-Day Schedule (IST)</h2>
            <ul className="space-y-2 text-sm text-[#4E463D]">
              <li><strong className="text-[#111111]">Thu, Dec 17 (8:00 AM):</strong> Clock starts — form a team (1–4) and start building.</li>
              <li><strong className="text-[#111111]">Fri–Sat, Dec 18–19:</strong> Build end-to-end with community Discord support and record your demo video.</li>
              <li><strong className="text-[#111111]">Sun, Dec 20 (Midnight IST):</strong> Submit repo, writeup, and under-3-minute demo video.</li>
            </ul>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 8. HACK THE FLAME 2.0 Page
// ─────────────────────────────────────────

function HackTheFlamePage({ event }: { event: Event }) {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt="Nymble" fallback="HTF" size="lg" />
            <div>
              <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase mb-2 inline-block">24-HOUR ONLINE HACKATHON</span>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">HACK THE FLAME 2.0</h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">26–27 December 2026 • Team Size: 2–4 Members • ₹30,000 Prize Pool</p>
            </div>
          </div>
          <EventActionBar event={event} />
        </div>
      </div>
      <div className="container-narrow py-12">
        <div className="style-editorial-card p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#111111]">24 Hours of Chaos &amp; Building</h2>
          <p className="text-sm text-[#4E463D] leading-relaxed">
            Open for all student builders and developers. Form a squad of 2–4 members and ship a working build in 24 hours online on December 26–27, 2026 to compete for the ₹30,000 prize pool.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 9. India AI Hackathon Page
// ─────────────────────────────────────────

function IndiaAIHackathonPage({ event }: { event: Event }) {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-futuristic border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt="Tech4hack" fallback="AI" size="lg" />
            <div>
              <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase mb-2 inline-block">ONLINE AI HACKATHON</span>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">India AI Hackathon – Presented by Tech4hack</h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">Team Size: 1–4 Members • Build • Innovate • Create</p>
            </div>
          </div>
          <EventActionBar event={event} />
        </div>
      </div>
      <div className="container-narrow py-12">
        <div className="style-editorial-card p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#111111]">Why Participate</h2>
          <ul className="space-y-2 text-sm text-[#4E463D]">
            <li>• Build innovative AI projects and showcase your engineering skills</li>
            <li>• Compete online with top developers across India (teams of 1–4 members)</li>
            <li>• Unlock hiring opportunities for winning teams</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 10. ÆTHØS: DAY ZERO Page
// ─────────────────────────────────────────

function AethosDayZeroPage({ event }: { event: Event }) {
  const pillars = [
    { num: "I", name: "Ignis — The First Spark", focus: "Energy generation, power electronics, batteries, renewable grids" },
    { num: "II", name: "Nexus — Nothing Exists Alone", focus: "Communication systems, satellites, mesh networks, IoT, distributed computing" },
    { num: "III", name: "Atlas — The Weight of Civilization", focus: "Infrastructure, transportation, manufacturing, cities, logistics" },
    { num: "IV", name: "Vita — To Sustain", focus: "Healthcare, medical devices, biotech, agriculture, water & food systems" },
    { num: "V", name: "Aether — Beyond the Horizon", focus: "Space engineering, aerospace, drones, exploration robotics, navigation" },
    { num: "VI", name: "Sapientia — The Mind of Civilization", focus: "Decision systems, digital twins, HCI, education technology" },
    { num: "VII", name: "Aegis — What Endures", focus: "Disaster resilience, safety engineering, predictive maintenance, cyber resilience" },
    { num: "VIII", name: "Nova — The Unknown", focus: "Moonshot ideas, frontier engineering, quantum technologies, advanced materials" },
  ];

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt="Aethos" fallback="AZ" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase">JANUARY 2027 • ONLINE</span>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">
                  Together We Solve × Alpha Forge
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">ÆTHØS: DAY ZERO ⚡</h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">
                The world goes offline. Your ideas bring it back. • Website: aethos.eu.cc
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <EventActionBar event={event} />
            <a
              href="https://aethos.eu.cc"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-full border-2 border-[#111111] bg-[#FAF6ED] text-sm font-bold text-[#111111] hover:border-[#D9541E] inline-flex items-center gap-2 min-h-[44px]"
            >
              Official Website <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <RevealOnScroll>
          <div className="style-editorial-card p-6 sm:p-8 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#111111]">The Premise — What Should Humanity Rebuild First?</h2>
            <p className="text-sm text-[#4E463D] leading-relaxed">
              Civilization has gone offline — no power grids, communication networks, transportation, hospitals, factories, satellites, internet, or supply chains — while human knowledge remains intact. Projects are judged on civilization impact, engineering excellence, innovation, scalability, resilience, feasibility, and presentation.
            </p>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="style-retro p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-4">The 8 Engineering Pillars</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {pillars.map((p) => (
                <div key={p.num} className="p-4 rounded-xl border border-[#111111]/20 bg-[#FAF6ED]">
                  <p className="font-display font-bold text-sm text-[#111111]">{p.num}. {p.name}</p>
                  <p className="text-xs text-[#4E463D] mt-1">{p.focus}</p>
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// Route Entry Point
// ─────────────────────────────────────────

export default function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { getEventBySlug, events: liveEvents } = useOpportunities();
  const event = getEventBySlug(slug) || events.find((e) => e.slug === slug || e.id === slug);
  useAutoUnderReview(event?.id);

  if (!event) notFound();

  if (slug === "my-2027-make-it-happen-night") {
    return <My2027MakeItHappenPage event={event} />;
  }

  if (slug === "gemini-4-sprints") {
    return <Gemini4SprintsPage event={event} />;
  }

  if (slug === "the-c-suite-summit-2026") {
    return <CSuiteSummitPage event={event} />;
  }

  if (slug === "ideas-over-pizza-gurugram") {
    return <IdeasOverPizzaPage event={event} />;
  }

  if (slug === "winterhacks-aws-bharat-builds-tour") {
    return <WinterhacksAwsPage event={event} />;
  }

  if (slug === "hack-the-flame-2-0") {
    return <HackTheFlamePage event={event} />;
  }

  if (slug === "india-ai-hackathon-tech4hack") {
    return <IndiaAIHackathonPage event={event} />;
  }

  if (slug === "aethos-day-zero-2027") {
    return <AethosDayZeroPage event={event} />;
  }

  if (slug === "google-gemini-side-quest-irl") {
    return <GeminiSideQuestPage event={event} />;
  }

  if (slug === "tata-crucible-campus-quiz-2026") {
    return <TataCruciblePage event={event} />;
  }

  if (slug === "aws-student-ai-bootcamp-2026") {
    return <AWSAIBootcampPage event={event} />;
  }

  const related = (liveEvents.length > 0 ? liveEvents : events)
    .filter((e) => e.id !== event.id)
    .slice(0, 2);

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="bg-[#EAE3D2] border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>
          <div className="flex items-start gap-4 sm:gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt={event.organizer} fallback={event.organizer} size="lg" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wide px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">
                  {event.type}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#D9541E]/15 text-[#111111] border border-[#D9541E]/40">
                  {event.isOnline ? "Online" : "In-Person"}
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111] leading-tight">
                {event.title}
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">organized by {event.organizer}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-sm text-[#4E463D] mb-8">
            <span className="flex items-center gap-1.5"><Calendar size={14} className="text-[#D9541E]" /> Deadline: {formatDate(event.registrationDeadline)}</span>
            <span className="flex items-center gap-1.5"><MapPin size={14} className="text-[#D9541E]" /> {event.location}</span>
            {event.registered && (
              <span className="flex items-center gap-1.5"><Users size={14} className="text-[#D9541E]" /> {event.registered.toLocaleString()}+ registered</span>
            )}
          </div>

          <EventActionBar event={event} />
        </div>
      </div>

      <div className="container-narrow py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            <div className="style-editorial-card p-6">
              <h2 className="font-display text-xl font-bold text-[#111111] mb-3 pb-2 border-b border-[#111111]/12">
                Event Description
              </h2>
              <p className="text-[#4E463D] leading-relaxed">{event.description}</p>
            </div>
            {event.prize && (
              <div className="style-victorian p-6">
                <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
                  🏆 Prizes &amp; Rewards
                </h2>
                <p className="text-sm font-bold text-[#D9541E] leading-relaxed">{event.prize}</p>
              </div>
            )}
            <div className="style-minimal p-6">
              <h2 className="font-display text-xl font-bold text-[#111111] mb-3 pb-2 border-b border-[#111111]/12">
                Tags
              </h2>
              <div className="flex flex-wrap gap-2">
                {event.tags.map((tag) => (
                  <span key={tag} className="text-xs px-3 py-1.5 rounded-full bg-[#EAE3D2] text-[#111111] font-semibold">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div className="style-futuristic-card p-5 space-y-4">
              <h3 className="font-display font-bold text-base text-[#111111]">Event Info</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Type</span>
                  <span className="font-bold text-[#111111]">{event.type}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Location</span>
                  <span className="font-bold text-[#111111]">{event.location}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Deadline</span>
                  <span className="font-bold text-[#111111]">{formatDate(event.registrationDeadline)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-14 pt-10 border-t border-[#111111]/15">
            <h2 className="font-display text-2xl font-bold text-[#111111] mb-6">More Active Events</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {related.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
