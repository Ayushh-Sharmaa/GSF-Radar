"use client";

import { useState } from "react";
import { CheckCircle2, AlertCircle, AlertTriangle, X } from "lucide-react";
import { useToast } from "@/components/common/Toast";
import { SubmittingOverlay } from "@/components/ui/SubmittingOverlay";
import {
  COUNTRY_PHONE_RULES,
  findCountryPhoneRule,
  validatePhoneForCountry,
} from "@/config/phoneCountries";

interface SubscribeFormProps {
  variant?: "hero" | "footer";
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LOCAL_DEDUP_KEY = "gsf_radar_subscribed_entries";

interface StoredEntries {
  emails: string[];
  contacts: string[];
}

function readStoredEntries(): StoredEntries {
  if (typeof window === "undefined") return { emails: [], contacts: [] };
  try {
    const raw = localStorage.getItem(LOCAL_DEDUP_KEY);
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
    localStorage.setItem(LOCAL_DEDUP_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

export function SubscribeForm({ variant = "hero" }: SubscribeFormProps) {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [countryIso, setCountryIso] = useState("IN");
  const [contactNumber, setContactNumber] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [duplicatePopupMsg, setDuplicatePopupMsg] = useState<string | null>(null);

  const selectedCountry = findCountryPhoneRule(countryIso);
  const isOtherCountry = selectedCountry.iso === "OTHER";

  const resetErrorIfNeeded = () => {
    if (status !== "idle") setStatus("idle");
  };

  const handleContactChange = (val: string) => {
    resetErrorIfNeeded();
    if (isOtherCountry) {
      const cleaned = val.replace(/[^\d+\s-]/g, "");
      setContactNumber(cleaned);
      return;
    }
    const digitsOnly = val.replace(/\D/g, "").slice(0, selectedCountry.maxDigits);
    setContactNumber(digitsOnly);
  };

  const handleCountryChange = (nextIso: string) => {
    resetErrorIfNeeded();
    setCountryIso(nextIso);
    const nextRule = findCountryPhoneRule(nextIso);
    if (nextRule.iso !== "OTHER") {
      setContactNumber((prev) => prev.replace(/\D/g, "").slice(0, nextRule.maxDigits));
    }
  };

  const triggerDuplicatePopup = (msg: string) => {
    setStatus("error");
    setFeedbackMsg(msg);
    setDuplicatePopupMsg(msg);
    showToast(msg, "error");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setStatus("error");
      setFeedbackMsg("Please enter your full name.");
      showToast("Please enter your full name.", "error");
      return;
    }

    if (!trimmedEmail || !EMAIL_RE.test(trimmedEmail)) {
      setStatus("error");
      setFeedbackMsg("Please enter a valid email address.");
      showToast("Please enter a valid email address.", "error");
      return;
    }

    const phoneCheck = validatePhoneForCountry(contactNumber, countryIso);
    if (!phoneCheck.valid) {
      const msg = phoneCheck.error || "Please enter a valid contact number.";
      setStatus("error");
      setFeedbackMsg(msg);
      showToast(msg, "error");
      return;
    }

    const contactDigitsKey = phoneCheck.formatted.replace(/\D/g, "");
    const existing = readStoredEntries();
    if (existing.emails.includes(trimmedEmail) || existing.contacts.includes(contactDigitsKey)) {
      triggerDuplicatePopup("Duplicate entry: this email or contact number is already subscribed.");
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          contact: phoneCheck.formatted,
          countryIso,
          source: variant === "hero" ? "Homepage CTA" : "Footer",
        }),
      });
      const data = await res.json();
      if (res.status === 409 || data?.duplicate) {
        triggerDuplicatePopup(
          data?.error || "Duplicate entry: this email or contact number is already subscribed."
        );
        return;
      }
      if (!res.ok) {
        throw new Error(data.error || "Could not subscribe.");
      }

      saveStoredEntry(trimmedEmail, contactDigitsKey);
      setStatus("success");
      setFeedbackMsg("Subscribed! Expect our Friday opportunity digest in your inbox.");
      setName("");
      setEmail("");
      setContactNumber("");
      showToast("Subscribed to GSF RADAR Weekly Digest!", "success");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Subscription failed. Please try again.";
      setStatus("error");
      setFeedbackMsg(msg);
      showToast(msg, "error");
    }
  };

  const isHero = variant === "hero";
  const inputClass = isHero
    ? "w-full px-4 py-3 rounded-xl bg-[#F3EEE3] border-2 border-[#111111] text-[#111111] placeholder:text-[#4E463D]/70 text-sm focus:outline-none focus:border-[#D9541E] min-h-[48px]"
    : "w-full px-3.5 py-2.5 rounded-xl border-2 border-[#111111]/25 bg-[#FAF6ED] text-sm text-[#111111] placeholder:text-[#4E463D]/70 focus:outline-none focus:border-[#D9541E] min-h-[44px]";

  const selectClass = isHero
    ? "px-2.5 py-3 rounded-xl bg-[#EAE3D2] border-2 border-[#111111] text-[#111111] text-xs font-mono font-bold focus:outline-none focus:border-[#D9541E] min-h-[48px] shrink-0"
    : "px-2 py-2.5 rounded-xl border-2 border-[#111111]/25 bg-[#FAF6ED] text-[#111111] text-xs font-mono font-bold focus:outline-none focus:border-[#D9541E] min-h-[44px] shrink-0";

  const phonePlaceholder = isOtherCountry
    ? "+Code & number"
    : `${selectedCountry.minDigits === selectedCountry.maxDigits ? selectedCountry.minDigits : `${selectedCountry.minDigits}-${selectedCountry.maxDigits}`}-digit number`;

  return (
    <>
      <form
        onSubmit={handleSubmit}
        noValidate
        className={isHero ? "max-w-xl mx-auto space-y-3" : "space-y-2"}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              resetErrorIfNeeded();
            }}
            placeholder="Full name"
            aria-label="Full name"
            required
            className={inputClass}
          />

          <div className="flex gap-1.5 min-w-0">
            <select
              value={countryIso}
              onChange={(e) => handleCountryChange(e.target.value)}
              aria-label="Country calling code"
              className={selectClass}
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
              placeholder={phonePlaceholder}
              aria-label="Contact number"
              required
              className={`${inputClass} min-w-0 flex-1`}
            />
          </div>
        </div>

        <div className={isHero ? "flex flex-col sm:flex-row gap-3" : "flex flex-col sm:flex-row gap-2"}>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              resetErrorIfNeeded();
            }}
            placeholder="you@email.com"
            aria-label="Email address"
            required
            className={`${inputClass} flex-1`}
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className={
              isHero
                ? "btn-burnt px-6 py-3 rounded-xl text-sm whitespace-nowrap cursor-pointer min-h-[48px] disabled:opacity-50"
                : "btn-burnt px-5 py-2.5 rounded-xl text-sm whitespace-nowrap cursor-pointer min-h-[44px] disabled:opacity-60"
            }
          >
            {status === "loading"
              ? isHero
                ? "Subscribing..."
                : "Sending..."
              : isHero
                ? "Subscribe Free"
                : "Subscribe"}
          </button>
        </div>

        {status === "success" && (
          <p
            className={
              isHero
                ? "mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EAE3D2] border border-[#111111] text-xs font-bold text-[#111111]"
                : "text-xs text-[#111111] bg-[#FAF6ED] border border-[#111111] rounded-lg px-3 py-2 mt-2 font-semibold inline-flex items-center gap-1.5"
            }
            role="status"
          >
            <CheckCircle2 size={14} className="text-[#D9541E] shrink-0" />
            <span>{feedbackMsg}</span>
          </p>
        )}
        {status === "error" && (
          <p
            className={
              isHero
                ? "mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D9541E]/20 border border-[#D9541E] text-xs font-bold text-[#111111]"
                : "text-xs text-[#111111] bg-[#D9541E]/20 border border-[#D9541E] rounded-lg px-3 py-2 mt-2 font-semibold inline-flex items-center gap-1.5"
            }
            role="alert"
          >
            <AlertCircle size={14} className="text-[#D9541E] shrink-0" />
            <span>{feedbackMsg}</span>
          </p>
        )}
        {!isHero && (status === "idle" || status === "loading") && (
          <p className="text-xs text-[#4E463D] mt-1.5">
            Friday morning digest of verified deadlines &amp; openings.
          </p>
        )}
      </form>

      {/* Full-Screen Loading Overlay While Submitting */}
      <SubmittingOverlay
        isVisible={status === "loading"}
        title="Subscribing to GSF RADAR..."
        subtitle="Saving your Name, Email, and Contact. Please wait a moment."
      />

      {/* Duplicate Entry Popup */}
      {duplicatePopupMsg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="duplicate-popup-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/60 px-4"
          onClick={() => setDuplicatePopupMsg(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border-2 border-[#111111] bg-[#FAF6ED] shadow-[6px_6px_0_#D9541E] p-6 text-left text-[#111111]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-[#D9541E]/15 border border-[#D9541E] text-[#D9541E]">
                  <AlertTriangle size={18} />
                </span>
                <h3 id="duplicate-popup-title" className="font-display text-lg font-black text-[#111111]">
                  Duplicate Entry
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDuplicatePopupMsg(null)}
                aria-label="Close duplicate alert"
                className="p-1.5 rounded-lg hover:bg-[#EAE3D2] text-[#4E463D] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-sm text-[#4E463D] leading-relaxed mb-5">
              {duplicatePopupMsg} Each subscriber must use a unique email address and contact number.
            </p>
            <button
              type="button"
              onClick={() => setDuplicatePopupMsg(null)}
              className="btn-burnt w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
