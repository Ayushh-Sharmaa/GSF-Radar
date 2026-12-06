"use client";

import { useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "@/components/common/Toast";
import {
  COUNTRY_PHONE_RULES,
  findCountryPhoneRule,
  validatePhoneForCountry,
} from "@/config/phoneCountries";

interface SubscribeFormProps {
  variant?: "hero" | "footer";
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function SubscribeForm({ variant = "hero" }: SubscribeFormProps) {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [countryIso, setCountryIso] = useState("IN");
  const [contactNumber, setContactNumber] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedbackMsg, setFeedbackMsg] = useState("");

  const selectedCountry = findCountryPhoneRule(countryIso);
  const isOtherCountry = selectedCountry.iso === "OTHER";

  const resetErrorIfNeeded = () => {
    if (status !== "idle") setStatus("idle");
  };

  const handleContactChange = (val: string) => {
    resetErrorIfNeeded();
    if (isOtherCountry) {
      // Allow optional leading '+' and digits for any unlisted country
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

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
      if (!res.ok) {
        throw new Error(data.error || "Could not subscribe.");
      }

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
  );
}
