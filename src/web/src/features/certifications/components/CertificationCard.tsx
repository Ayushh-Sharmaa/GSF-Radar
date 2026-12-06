"use client";

import { Star, Users, ExternalLink } from "lucide-react";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { StatusSelector } from "@/components/ui/StatusSelector";
import { Tilt3DCard } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";
import { Certification } from "../types/Certification";

export function CertificationCard({
  cert,
  variant = "victorian",
}: {
  cert: Certification;
  variant?: "victorian" | "editorial";
}) {
  return (
    <Tilt3DCard className="h-full">
      <a
        href={cert.enrollUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block h-full group"
      >
        <div
          className={cn(
            "p-0 h-full flex flex-col overflow-hidden",
            variant === "victorian" ? "style-victorian" : "style-editorial-card"
          )}
        >
          {/* Editorial Ink & Burnt-Orange Top Band */}
          <div className="w-full h-36 bg-[#111111] flex flex-col justify-between p-4 relative overflow-hidden shrink-0 border-b-2 border-[#D9541E]">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(#D9541E 1.2px, transparent 1.2px)",
                backgroundSize: "14px 14px",
              }}
            />

            <div className="relative z-10 self-start">
              <span className="text-[10px] font-mono font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-[#D9541E] text-[#111111] border border-[#111111]">
                {cert.badge}
              </span>
            </div>

            <div className="relative z-10 flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#F3EEE3]/80">
                {cert.difficulty}
              </span>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#F3EEE3] text-[#111111]">
                {cert.cost}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="p-5 flex-1 flex flex-col gap-3 justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <ProviderLogo
                  src={cert.providerLogo}
                  alt={cert.provider}
                  fallback={cert.provider}
                  size="sm"
                />
                <p className="text-xs font-mono font-bold text-[#4E463D]">
                  {cert.provider}
                </p>
              </div>

              <h3 className="font-display font-bold text-base text-[#111111] leading-snug group-hover:text-[#D9541E] transition-colors line-clamp-2">
                {cert.name}
              </h3>

              <p className="text-xs text-[#4E463D] leading-relaxed line-clamp-2">
                {cert.description}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1 text-[#4E463D] font-medium">
                  <Users size={12} className="text-[#D9541E]" />
                  {cert.interestedCount}
                </span>
                <span className="flex items-center gap-1 text-[#111111] font-bold">
                  <Star size={12} className="fill-[#D9541E] text-[#D9541E]" />
                  4.9
                </span>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-[#111111]/12 gap-3">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D9541E] group-hover:underline">
                  Enroll Now <ExternalLink size={12} />
                </span>
                <StatusSelector id={cert.id} />
              </div>
            </div>
          </div>
        </div>
      </a>
    </Tilt3DCard>
  );
}
