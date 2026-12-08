"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  X,
  Sparkles,
  Users,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Clock,
  ArrowRight,
  Trophy,
} from "lucide-react";
import { useAuth, useUser } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/common/Toast";
import {
  COUNTRY_PHONE_RULES,
  findCountryPhoneRule,
  validatePhoneForCountry,
} from "@/config/phoneCountries";

const APPLIED_KEY = "gsf_my2027_applied";
const SNOOZED_SESSION_KEY = "gsf_my2027_snoozed";
const LOCAL_REG_DEDUP_KEY = "gsf_my2027_registered_entries";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface StoredEntries {
  emails: string[];
  contacts: string[];
}

function readStoredEntries(): StoredEntries {
  if (typeof window === "undefined") return { emails: [], contacts: [] };
  try {
    const raw = localStorage.getItem(LOCAL_REG_DEDUP_KEY);
    if (!raw) return { emails: [], contacts: [] };
    const parsed = JSON.parse(raw) as Partial<StoredEntries>;
    return {
      emails: Array.isArray(parsed.emails) ? parsed.emails : [],
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
    };
  } catch {
    return { emails: [], contacts: [] };
  }
}

function saveStoredEntry(email: string, contactDigits: string) {
  if (typeof window === "undefined") return;
  try {
    const current = readStoredEntries();
    const next: StoredEntries = {
      emails: Array.from(new Set([...current.emails, email.toLowerCase()])),
      contacts: Array.from(new Set([...current.contacts, contactDigits])),
    };
    localStorage.setItem(LOCAL_REG_DEDUP_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function My2027EventPopup() {
  const { showToast } = useToast();
  const { isSignedIn, isLoaded, getIdToken } = useAuth();
  const { user } = useUser();
  const [isOpen, setIsOpen] = useState(false);
  const [registeredCount, setRegisteredCount] = useState(0);
  const [totalSlots] = useState(500);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [countryIso, setCountryIso] = useState("IN");
  const [contactNumber, setContactNumber] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedbackMsg, setFeedbackMsg] = useState("");

  const selectedCountry = findCountryPhoneRule(countryIso);
  const isOtherCountry = selectedCountry.iso === "OTHER";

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
    if (!isLoaded || !isSignedIn || !user) return;
    const id = requestAnimationFrame(() => {
      if (user.fullName) setName((prev) => prev || user.fullName || "");
      if (user.email) setEmail((prev) => prev || user.email || "");
    });
    return () => cancelAnimationFrame(id);
  }, [isLoaded, isSignedIn, user]);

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

  const handleContactChange = (val: string) => {
    if (status !== "idle") setStatus("idle");
    if (isOtherCountry) {
      setContactNumber(val.replace(/[^\d+\s-]/g, ""));
      return;
    }
    setContactNumber(val.replace(/\D/g, "").slice(0, selectedCountry.maxDigits));
  };

  const handleCountryChange = (nextIso: string) => {
    if (status !== "idle") setStatus("idle");
    setCountryIso(nextIso);
    const nextRule = findCountryPhoneRule(nextIso);
    if (nextRule.iso !== "OTHER") {
      setContactNumber((prev) => prev.replace(/\D/g, "").slice(0, nextRule.maxDigits));
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setStatus("error");
      setFeedbackMsg("Please enter your full name.");
      return;
    }
    if (!trimmedEmail || !EMAIL_RE.test(trimmedEmail)) {
      setStatus("error");
      setFeedbackMsg("Please enter a valid email address.");
      return;
    }
    const phoneCheck = validatePhoneForCountry(contactNumber, countryIso);
    if (!phoneCheck.valid) {
      setStatus("error");
      setFeedbackMsg(phoneCheck.error || "Please enter a valid contact number.");
      return;
    }

    const digitsKey = phoneCheck.formatted.replace(/\D/g, "");
    const existing = readStoredEntries();
    if (existing.emails.includes(trimmedEmail) || existing.contacts.includes(digitsKey)) {
      setStatus("error");
      setFeedbackMsg("Duplicate entry: this email or contact number is already registered.");
      showToast("Duplicate entry: already registered for My 2027!", "error");
      return;
    }

    setStatus("loading");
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
        setStatus("error");
        setFeedbackMsg(data?.error || "Could not complete registration.");
        showToast(data?.error || "Registration error", "error");
        return;
      }

      saveStoredEntry(trimmedEmail, digitsKey);
      if (typeof data?.registeredCount === "number") {
        setRegisteredCount(data.registeredCount);
      } else {
        setRegisteredCount((prev) => Math.min(totalSlots, prev + 1));
      }

      localStorage.setItem(APPLIED_KEY, "true");
      localStorage.setItem("status_my-2027-make-it-happen-night", "Applied");
      localStorage.setItem("applied_my-2027-make-it-happen-night", "true");
      window.dispatchEvent(new Event("status-changed"));
      void syncAppliedToAccount();

      setStatus("success");
      setFeedbackMsg("Registered! Now complete the Pre-Survey Form & join WhatsApp for the Meet link.");
      showToast("Registered for My 2027: Make It Happen Night!", "success");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Registration failed. Please try again.";
      setStatus("error");
      setFeedbackMsg(msg);
    }
  };

  if (!isOpen) return null;

  const remainingSlots = Math.max(0, totalSlots - registeredCount);
  const progressPct = Math.min(100, Math.round((registeredCount / totalSlots) * 100));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="my2027-popup-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/70 backdrop-blur-xs p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-lg rounded-2xl border-2 border-[#111111] bg-[#FAF6ED] shadow-[8px_8px_0_#D9541E] p-5 sm:p-7 text-[#111111] my-auto">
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
            <Sparkles size={11} /> FEATURED GOOGLE EVENT
          </span>
          <span className="style-pixel px-2.5 py-0.5 text-[10px] font-bold">
            13 DEC (SUN) • 3:00 PM
          </span>
        </div>

        <h2 id="my2027-popup-title" className="font-display text-2xl sm:text-3xl font-black text-[#111111] leading-tight mb-1.5">
          My 2027: Make It Happen Night
        </h2>
        <p className="text-xs sm:text-sm text-[#4E463D] leading-relaxed mb-4">
          Plan 2027 with Google Gemini, build a vision board &amp; 3–6 hook motivation track, and pitch in 60s to win a <strong className="text-[#111111]">Google Pixel 11</strong> + <strong className="text-[#D9541E]">Google Certificate</strong>!
        </p>

        {/* Live 500-Slot Counter Bar */}
        <div className="p-3.5 rounded-xl border-2 border-[#111111] bg-[#EAE3D2] mb-4">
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

        {/* Registration Form (Top) */}
        {status === "success" ? (
          <div className="p-4 rounded-xl border-2 border-[#111111] bg-[#EAE3D2] space-y-3 mb-4">
            <p className="text-xs font-bold text-[#111111] flex items-center gap-2">
              <CheckCircle2 size={16} className="text-[#D9541E] shrink-0" />
              <span>Slot reserved! Complete BOTH forms below BEFORE the Meet (using the same Google account):</span>
            </p>
            <div className="flex flex-col gap-2">
              <a
                href="https://producttrialsurvey.geministudentambassador.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gradient px-4 py-2 rounded-lg text-xs inline-flex items-center justify-between gap-1.5"
              >
                <span>Step 1: Pre-Survey Form</span> <ExternalLink size={12} />
              </a>
              <a
                href="https://producttrialfeedback.geministudentambassador.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-burnt px-4 py-2 rounded-lg text-xs inline-flex items-center justify-between gap-1.5"
              >
                <span>Step 2: Post-Survey Feedback Form</span> <ExternalLink size={12} />
              </a>
              <a
                href="https://chat.whatsapp.com/Egu1fLlQST52Zkyh8SdVk4"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-lg border-2 border-[#111111] bg-[#FAF6ED] text-xs font-bold text-[#111111] hover:border-[#D9541E] inline-flex items-center justify-between gap-1.5"
              >
                <span>Step 3: Join WhatsApp Group for Meet Link</span> <ExternalLink size={12} />
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleRegisterSubmit} noValidate className="space-y-2.5 mb-4">
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111]">
              Quick Event Registration (500 Slots Only)
            </p>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (status !== "idle") setStatus("idle");
              }}
              placeholder="Full name"
              aria-label="Full name"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#111111] bg-[#F3EEE3] text-sm text-[#111111] placeholder:text-[#4E463D]/70 focus:outline-none focus:border-[#D9541E]"
            />
            <div className="flex gap-1.5">
              <select
                value={countryIso}
                onChange={(e) => handleCountryChange(e.target.value)}
                aria-label="Country calling code"
                className="px-2 py-2.5 rounded-xl border-2 border-[#111111] bg-[#EAE3D2] text-xs font-mono font-bold text-[#111111] focus:outline-none focus:border-[#D9541E] shrink-0"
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
                value={contactNumber}
                onChange={(e) => handleContactChange(e.target.value)}
                maxLength={isOtherCountry ? 20 : selectedCountry.maxDigits}
                placeholder={
                  isOtherCountry
                    ? "+Code & number"
                    : `${selectedCountry.minDigits === selectedCountry.maxDigits ? selectedCountry.minDigits : `${selectedCountry.minDigits}-${selectedCountry.maxDigits}`}-digit WhatsApp / phone`
                }
                aria-label="Contact number"
                required
                className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border-2 border-[#111111] bg-[#F3EEE3] text-sm text-[#111111] placeholder:text-[#4E463D]/70 focus:outline-none focus:border-[#D9541E]"
              />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status !== "idle") setStatus("idle");
              }}
              placeholder="Google email (use same account for Meet & forms)"
              aria-label="Email address"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#111111] bg-[#F3EEE3] text-sm text-[#111111] placeholder:text-[#4E463D]/70 focus:outline-none focus:border-[#D9541E]"
            />

            {status === "error" && (
              <p className="p-2.5 rounded-xl bg-[#D9541E]/20 border border-[#D9541E] text-xs font-bold text-[#111111] flex items-center gap-2" role="alert">
                <AlertCircle size={14} className="text-[#D9541E] shrink-0" />
                <span>{feedbackMsg}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={status === "loading" || remainingSlots === 0}
              className="btn-gradient w-full py-3 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              <Trophy size={15} />
              <span>
                {remainingSlots === 0
                  ? "All 500 Slots Filled"
                  : status === "loading"
                    ? "Registering..."
                    : "Register for My 2027 Event"}
              </span>
            </button>
          </form>
        )}

        {/* Footer Actions: View Full Guide, Remind Me Later, Already Applied */}
        <div className="pt-3 border-t border-[#111111]/15 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
          <Link
            href="/events/my-2027-make-it-happen-night"
            onClick={handleCloseCross}
            className="text-xs font-mono font-bold text-[#D9541E] hover:underline inline-flex items-center gap-1"
          >
            Full 6-Step Guide <ArrowRight size={13} />
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRemindLater}
              className="flex-1 sm:flex-initial px-3 py-2 rounded-lg border border-[#111111]/25 bg-[#EAE3D2] hover:border-[#111111] text-xs font-semibold text-[#111111] inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <Clock size={12} /> Remind Me Later
            </button>
            <button
              type="button"
              onClick={handleAlreadyApplied}
              className="flex-1 sm:flex-initial px-3 py-2 rounded-lg border-2 border-[#111111] bg-[#111111] text-[#F3EEE3] hover:bg-[#D9541E] hover:text-[#111111] text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <CheckCircle2 size={12} /> I&apos;ve Applied
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
