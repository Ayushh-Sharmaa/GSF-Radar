"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Home, Search, ArrowLeft } from "lucide-react";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-[100dvh] bg-[#F3EEE3] style-swiss style-aurora flex items-center justify-center px-4 py-24 relative overflow-hidden">
      {/* Warm Burnt-Orange Aurora ambient highlight */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 65% 45% at 50% 10%, rgba(217, 84, 30, 0.16) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 text-center max-w-xl mx-auto">
        {/* Pixel & Pop Art 404 Hero Number */}
        <div className="mb-6 relative inline-block">
          <span
            className="font-mono text-[6.5rem] sm:text-[9.5rem] font-black leading-none select-none text-[#111111]"
            style={{
              textShadow: "6px 6px 0 #D9541E",
              letterSpacing: "-0.05em",
            }}
          >
            404
          </span>
        </div>

        {/* Custom SVG Vector Art — Cloud & Compass Broken Route */}
        <div className="mb-6 flex justify-center">
          <svg
            width="84"
            height="84"
            viewBox="0 0 84 84"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect x="6" y="6" width="72" height="72" rx="18" fill="#FAF6ED" stroke="#111111" strokeWidth="3" />
            <circle cx="42" cy="42" r="24" stroke="#D9541E" strokeWidth="2.5" strokeDasharray="6 4" />
            <path d="M29 44 Q35 34 42 42 Q49 50 55 40" stroke="#111111" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <circle cx="42" cy="42" r="4.5" fill="#D9541E" stroke="#111111" strokeWidth="2" />
          </svg>
        </div>

        <span className="inline-block px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-widest bg-[#D9541E]/15 text-[#D9541E] border border-[#D9541E]/40 mb-3">
          Error 404 • Route Not Found
        </span>

        <h1 className="text-3xl sm:text-4xl font-bold text-[#111111] mb-3">
          Opportunity Not Found
        </h1>
        <p className="text-[#4E463D] mb-8 text-base leading-relaxed">
          This page doesn&apos;t exist — but curated internships, jobs, programs, and hackathons are waiting right next door.
        </p>

        {/* Actions (no broken links, working router.back() button) */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
          <Link
            href="/"
            className="btn-gradient inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm min-h-[44px]"
          >
            <Home size={16} />
            Go Home
          </Link>
          <Link
            href="/jobs"
            className="btn-burnt inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm min-h-[44px]"
          >
            <Search size={16} />
            Browse Jobs
          </Link>
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-bold text-sm text-[#111111] bg-[#FAF6ED] border-2 border-[#111111] hover:bg-[#EAE3D2] transition-colors cursor-pointer min-h-[44px]"
          >
            <ArrowLeft size={16} />
            Go Back
          </button>
        </div>

        {/* Quick category pills */}
        <div className="flex flex-wrap justify-center gap-2">
          {[
            { label: "Programs", href: "/programs" },
            { label: "Events", href: "/events" },
            { label: "Internships", href: "/internships" },
            { label: "Certifications", href: "/certifications" },
            { label: "Community", href: "/community" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3.5 py-2 rounded-full text-xs font-semibold text-[#111111] bg-[#FAF6ED] border border-[#111111]/25 hover:border-[#D9541E] hover:text-[#D9541E] transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
