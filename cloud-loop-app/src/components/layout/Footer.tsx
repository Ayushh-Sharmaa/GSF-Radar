"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Mail, Phone, CheckCircle2, AlertCircle, ExternalLink } from "lucide-react";
import { footerLinkSections } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { useToast } from "@/components/common/Toast";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subStatus, setSubStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const { showToast } = useToast();
  const currentYear = new Date().getFullYear();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setSubStatus("error");
      setFeedbackMsg("Please enter a valid email address.");
      showToast("Please enter a valid email address.", "error");
      return;
    }

    setSubStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Subscription failed.");
      }
      setSubStatus("success");
      setFeedbackMsg("Subscribed! You will receive our Friday opportunity digest.");
      setEmail("");
      showToast("Subscribed to GSF RADAR Weekly!", "success");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not subscribe right now.";
      setSubStatus("error");
      setFeedbackMsg(msg);
      showToast(msg, "error");
    }
  };

  return (
    <footer className="relative border-t-2 border-[#111111] bg-[#EAE3D2] text-[#111111]">
      {/* Vector Art Wave Accent Top Strip */}
      <div className="w-full overflow-hidden leading-none bg-[#F3EEE3]" aria-hidden="true">
        <svg viewBox="0 0 1440 36" fill="none" className="w-full h-7 block" preserveAspectRatio="none">
          <path
            d="M0 36V18C180 4 360 32 540 18C720 4 900 32 1080 18C1260 4 1350 22 1440 14V36H0Z"
            fill="#EAE3D2"
            stroke="#111111"
            strokeWidth="2"
          />
        </svg>
      </div>
      <div className="container-narrow py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">
          {/* Brand + Newsletter */}
          <div className="lg:col-span-2">
            {/* Clickable Logo */}
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 mb-4 group"
              aria-label="GSF RADAR home"
            >
              <span className="rounded-full border-2 border-[#111111] shadow-[2px_2px_0_#D9541E] bg-[#111111] overflow-hidden">
                <Image
                  src="/gsf-radar-logo.jpg"
                  alt="GSF RADAR Logo"
                  width={34}
                  height={34}
                  className="rounded-full object-cover"
                />
              </span>
              <span className="font-display font-bold text-xl tracking-tight text-[#111111] group-hover:text-[#D9541E] transition-colors">
                GSF RADAR
              </span>
            </Link>

            <p className="text-sm text-[#4E463D] leading-relaxed mb-5 max-w-sm">
              The curated discovery hub where students explore programs, hackathons, internships, fresher jobs, and free certifications.
            </p>

            {/* Clickable Email & Phone */}
            <div className="flex flex-col gap-2 mb-6 text-sm">
              <a
                href={siteConfig.contact.emailHref}
                className="inline-flex items-center gap-2 font-semibold text-[#111111] hover:text-[#D9541E] transition-colors w-fit break-all"
              >
                <Mail size={15} className="text-[#D9541E] shrink-0" />
                <span>{siteConfig.contact.email}</span>
              </a>
              <a
                href={siteConfig.contact.phoneHref}
                className="inline-flex items-center gap-2 font-semibold text-[#111111] hover:text-[#D9541E] transition-colors w-fit"
              >
                <Phone size={15} className="text-[#D9541E] shrink-0" />
                <span>{siteConfig.contact.phone}</span>
              </a>
            </div>

            {/* Newsletter Form */}
            <form onSubmit={handleSubscribe} noValidate>
              <div className="flex flex-col sm:flex-row gap-2">
                <label htmlFor="footer-email" className="sr-only">
                  Email address for weekly digest
                </label>
                <input
                  id="footer-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (subStatus !== "idle") setSubStatus("idle");
                  }}
                  placeholder="student@university.edu"
                  aria-label="Email address for weekly digest"
                  className="flex-1 px-4 py-2.5 rounded-xl border-2 border-[#111111]/25 bg-[#FAF6ED] text-sm text-[#111111] placeholder:text-[#4E463D]/70 focus:outline-none focus:border-[#D9541E] min-h-[44px]"
                />
                <button
                  type="submit"
                  disabled={subStatus === "loading"}
                  className="btn-burnt px-5 py-2.5 rounded-xl text-sm whitespace-nowrap cursor-pointer min-h-[44px] disabled:opacity-60"
                >
                  {subStatus === "loading" ? "Sending..." : "Subscribe"}
                </button>
              </div>
              {subStatus === "success" && (
                <p className="text-xs text-[#111111] bg-[#FAF6ED] border border-[#111111] rounded-lg px-3 py-2 mt-2.5 font-semibold inline-flex items-center gap-1.5" role="status">
                  <CheckCircle2 size={14} className="text-[#D9541E] shrink-0" />
                  <span>{feedbackMsg}</span>
                </p>
              )}
              {subStatus === "error" && (
                <p className="text-xs text-[#111111] bg-[#D9541E]/20 border border-[#D9541E] rounded-lg px-3 py-2 mt-2.5 font-semibold inline-flex items-center gap-1.5" role="alert">
                  <AlertCircle size={14} className="text-[#D9541E] shrink-0" />
                  <span>{feedbackMsg}</span>
                </p>
              )}
              {(subStatus === "idle" || subStatus === "loading") && (
                <p className="text-xs text-[#4E463D] mt-2">
                  Friday morning digest of verified deadlines & openings.
                </p>
              )}
            </form>
          </div>

          {/* Link Sections */}
          {Object.entries(footerLinkSections).map(([section, links]) => (
            <div key={section}>
              <h3 className="font-mono font-bold text-xs uppercase tracking-widest text-[#D9541E] mb-4">
                {section}
              </h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm font-medium text-[#111111] hover:text-[#D9541E] transition-colors inline-block py-0.5"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Clickable Website Creator Signature Strip */}
        <div className="mt-12 pt-8 border-t border-[#111111]/15">
          <a
            href={siteConfig.socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Website designed and developed by Ayush Sharma on LinkedIn"
            className="style-editorial-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group block"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-[#111111] shadow-[2px_2px_0_#D9541E] bg-[#FAF6ED] shrink-0 group-hover:scale-105 transition-transform">
                <Image
                  src="/ayush-sharma.png"
                  alt="Ayush Sharma"
                  fill
                  className="object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#D9541E]">
                  Website designed &amp; developed by
                </p>
                <p className="font-display font-black text-base sm:text-lg text-[#111111] group-hover:text-[#D9541E] transition-colors truncate">
                  Ayush Sharma
                </p>
                <p className="text-xs sm:text-sm text-[#4E463D]">
                  Associate Cloud Engineer • Founder, GSF • Organizer, GDG on Campus GL Bajaj Mathura
                </p>
              </div>
            </div>
            <span className="btn-burnt px-4 py-2 rounded-full text-xs inline-flex items-center gap-1.5 self-start sm:self-center shrink-0">
              <LinkedInIcon />
              <span>LinkedIn Profile</span>
              <ExternalLink size={12} />
            </span>
          </a>
        </div>

        {/* Bottom bar with fixed copyright year */}
        <div className="mt-6 pt-5 border-t border-[#111111]/12 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm font-medium text-[#4E463D]">
            © {currentYear} GSF RADAR. Crafted for students.
          </p>

          <div className="flex items-center gap-2.5">
            <a
              href={siteConfig.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GSF RADAR LinkedIn"
              className="p-2.5 rounded-xl border border-[#111111]/20 bg-[#FAF6ED] text-[#111111] hover:border-[#D9541E] hover:text-[#D9541E] transition-colors"
            >
              <LinkedInIcon />
            </a>
            <a
              href={siteConfig.socials.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GSF RADAR WhatsApp community"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#111111]/20 bg-[#FAF6ED] text-xs font-bold text-[#111111] hover:border-[#D9541E] hover:text-[#D9541E] transition-colors"
            >
              <WhatsAppIcon />
              <span>GSF RADAR</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function LinkedInIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}
function WhatsAppIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}
