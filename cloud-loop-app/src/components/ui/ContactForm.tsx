"use client";

import { useState } from "react";
import { Send, CheckCircle2, AlertCircle, ExternalLink } from "lucide-react";
import { useToast } from "@/components/common/Toast";
import { siteConfig } from "@/config/site";

export function ContactForm() {
  const { showToast } = useToast();
  const [subject, setSubject] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [mailtoUrl, setMailtoUrl] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSubject = subject.trim();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanDescription = description.trim();

    if (cleanSubject.length < 3) {
      setStatus("error");
      setFeedback("Please enter a subject (at least 3 characters).");
      showToast("Please enter an inquiry subject.", "error");
      return;
    }
    if (cleanName.length < 2) {
      setStatus("error");
      setFeedback("Please enter your name (at least 2 characters).");
      showToast("Please enter your name.", "error");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setStatus("error");
      setFeedback("Please provide a valid email address.");
      showToast("Invalid email address.", "error");
      return;
    }
    if (cleanDescription.length < 10) {
      setStatus("error");
      setFeedback("Please enter a description (at least 10 characters).");
      showToast("Description is too short.", "error");
      return;
    }

    const bodyText = [
      `Name: ${cleanName}`,
      `Email: ${cleanEmail}`,
      "",
      "Description:",
      cleanDescription,
    ].join("\n");

    const composedHref = `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
      cleanSubject
    )}&body=${encodeURIComponent(bodyText)}`;

    setMailtoUrl(composedHref);
    setStatus("success");
    setFeedback(
      `Opening your email app addressed to ${siteConfig.contact.email} with your inquiry details.`
    );
    showToast("Opening email draft...", "success");

    window.location.href = composedHref;
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="style-editorial-card p-6 space-y-4">
      <div>
        <h2 className="font-display font-bold text-xl text-[#111111]">Send a Quick Inquiry</h2>
        <p className="text-xs text-[#4E463D] mt-1">
          To:{" "}
          <a
            href={siteConfig.contact.emailHref}
            className="font-mono font-bold text-[#D9541E] hover:underline break-all"
          >
            {siteConfig.contact.email}
          </a>
        </p>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="block text-xs font-mono font-bold uppercase tracking-wider text-[#4E463D] mb-1.5"
        >
          Subject
        </label>
        <input
          id="contact-subject"
          type="text"
          value={subject}
          onChange={(e) => {
            setSubject(e.target.value);
            if (status !== "idle") setStatus("idle");
          }}
          placeholder="Partnership / Opportunity Submission / Support"
          className="w-full px-4 py-2.5 style-clay text-sm text-[#111111] placeholder:text-[#4E463D]/70 focus:outline-none focus:ring-2 focus:ring-[#D9541E] min-h-[44px]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-xs font-mono font-bold uppercase tracking-wider text-[#4E463D] mb-1.5"
          >
            Name
          </label>
          <input
            id="contact-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (status !== "idle") setStatus("idle");
            }}
            placeholder="Aarav Verma"
            className="w-full px-4 py-2.5 style-clay text-sm text-[#111111] placeholder:text-[#4E463D]/70 focus:outline-none focus:ring-2 focus:ring-[#D9541E] min-h-[44px]"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-mono font-bold uppercase tracking-wider text-[#4E463D] mb-1.5"
          >
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status !== "idle") setStatus("idle");
            }}
            placeholder="aarav@university.edu"
            className="w-full px-4 py-2.5 style-clay text-sm text-[#111111] placeholder:text-[#4E463D]/70 focus:outline-none focus:ring-2 focus:ring-[#D9541E] min-h-[44px]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-description"
          className="block text-xs font-mono font-bold uppercase tracking-wider text-[#4E463D] mb-1.5"
        >
          Description
        </label>
        <textarea
          id="contact-description"
          rows={4}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (status !== "idle") setStatus("idle");
          }}
          placeholder="Describe your inquiry, opportunity details, or question..."
          className="w-full px-4 py-3 style-clay text-sm text-[#111111] placeholder:text-[#4E463D]/70 focus:outline-none focus:ring-2 focus:ring-[#D9541E]"
        />
      </div>

      <button
        type="submit"
        className="btn-burnt inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm cursor-pointer min-h-[44px]"
      >
        <Send size={14} />
        <span>Send Message</span>
      </button>

      {status === "success" && (
        <div
          className="text-xs font-semibold text-[#111111] bg-[#EAE3D2] border border-[#111111] rounded-lg px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
          role="status"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 size={15} className="text-[#D9541E] shrink-0" />
            <span>{feedback}</span>
          </span>
          {mailtoUrl && (
            <a
              href={mailtoUrl}
              className="inline-flex items-center gap-1 font-bold text-[#D9541E] hover:underline"
            >
              Open Email App <ExternalLink size={12} />
            </a>
          )}
        </div>
      )}

      {status === "error" && (
        <p
          className="text-xs font-semibold text-[#111111] bg-[#D9541E]/20 border border-[#D9541E] rounded-lg px-3.5 py-2.5 flex items-center gap-2"
          role="alert"
        >
          <AlertCircle size={15} className="text-[#D9541E] shrink-0" />
          <span>{feedback}</span>
        </p>
      )}
    </form>
  );
}
