"use client";

import { useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "@/components/common/Toast";

export function ContactForm() {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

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
    if (cleanMessage.length < 10) {
      setStatus("error");
      setFeedback("Please write a short message (at least 10 characters).");
      showToast("Message is too short.", "error");
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Could not submit your inquiry right now.");
      }
      setStatus("success");
      setFeedback(`Thanks ${cleanName}! Your inquiry has been received — we reply within 24–48 hours.`);
      showToast("Message received!", "success");
      setName("");
      setEmail("");
      setMessage("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to send inquiry. Please email us directly.";
      setStatus("error");
      setFeedback(msg);
      showToast(msg, "error");
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="style-editorial-card p-6 space-y-4">
      <h2 className="font-display font-bold text-xl text-[#111111]">Send a Quick Inquiry</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-name" className="block text-xs font-mono font-bold uppercase tracking-wider text-[#4E463D] mb-1.5">
            Your Name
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
          <label htmlFor="contact-email" className="block text-xs font-mono font-bold uppercase tracking-wider text-[#4E463D] mb-1.5">
            Email Address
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
        <label htmlFor="contact-message" className="block text-xs font-mono font-bold uppercase tracking-wider text-[#4E463D] mb-1.5">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (status !== "idle") setStatus("idle");
          }}
          placeholder="Share an opportunity link, partnership idea, or question..."
          className="w-full px-4 py-3 style-clay text-sm text-[#111111] placeholder:text-[#4E463D]/70 focus:outline-none focus:ring-2 focus:ring-[#D9541E]"
        />
      </div>

      <button
        type="submit"
        disabled={status === "submitting"}
        className="btn-burnt inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm cursor-pointer min-h-[44px] disabled:opacity-50"
      >
        <Send size={14} />
        <span>{status === "submitting" ? "Sending..." : "Send Message"}</span>
      </button>

      {status === "success" && (
        <p className="text-xs font-semibold text-[#111111] bg-[#EAE3D2] border border-[#111111] rounded-lg px-3.5 py-2.5 flex items-center gap-2" role="status">
          <CheckCircle2 size={15} className="text-[#D9541E] shrink-0" />
          <span>{feedback}</span>
        </p>
      )}
      {status === "error" && (
        <p className="text-xs font-semibold text-[#111111] bg-[#D9541E]/20 border border-[#D9541E] rounded-lg px-3.5 py-2.5 flex items-center gap-2" role="alert">
          <AlertCircle size={15} className="text-[#D9541E] shrink-0" />
          <span>{feedback}</span>
        </p>
      )}
    </form>
  );
}
