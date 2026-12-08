"use client";

import Link from "next/link";
import { MapPin, Clock, Zap, ExternalLink, Bookmark, Banknote } from "lucide-react";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { StatusSelector } from "@/components/ui/StatusSelector";
import { Tilt3DCard } from "@/components/ui/MotionPrimitives";
import { useToast } from "@/components/common/Toast";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn, getDeadlineLabel } from "@/lib/utils";
import { Internship } from "../types/Internship";
import { useState, useEffect } from "react";

const locationColors = {
  remote: "bg-[#D9541E]/15 text-[#111111] border border-[#D9541E]/40",
  hybrid: "bg-[#EAE3D2] text-[#111111] border border-[#111111]/25",
  onsite: "bg-[#FAF6ED] text-[#111111] border border-[#111111]/25",
};

export function InternshipCard({
  internship,
  variant = "retro",
}: {
  internship: Internship;
  variant?: "retro" | "editorial";
}) {
  const { isSignedIn } = useAuth();
  const { showToast } = useToast();
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setIsBookmarked(localStorage.getItem(`bookmarked_${internship.id}`) === "true");
    });
    return () => cancelAnimationFrame(id);
  }, [internship.id]);

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = !isBookmarked;
    localStorage.setItem(`bookmarked_${internship.id}`, next ? "true" : "false");
    setIsBookmarked(next);
    showToast(next ? `Saved ${internship.role}` : "Removed from bookmarks", "success");

    if (isSignedIn) {
      try {
        await fetch("/api/opportunities/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ opportunityId: internship.id, bookmarked: next }),
        });
      } catch {
        // saved locally
      }
    }
  };

  const handleApply = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    window.open(internship.applyUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <Tilt3DCard className="h-full">
      <Link href={`/internships/${internship.slug}`} className="block h-full">
        <div
          className={cn(
            "p-5 h-full flex flex-col gap-3 relative group",
            variant === "retro" ? "style-retro" : "style-editorial-card"
          )}
        >
          {/* Header */}
          <div className="flex items-start gap-3">
            <ProviderLogo
              src={internship.companyLogo}
              alt={internship.company}
              fallback={internship.company}
              size="md"
            />
            <div className="flex-1 min-w-0">
              <p className="font-display font-bold text-base text-[#111111] truncate">{internship.role}</p>
              <p className="text-xs font-mono text-[#4E463D]">{internship.company}</p>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide", locationColors[internship.locationType])}>
                {internship.locationType}
              </span>
              <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#111111] text-[#F3EEE3] uppercase tracking-wide">
                Open
              </span>
            </div>
          </div>

          {/* Meta row */}
          <div className="flex flex-wrap gap-2 text-xs text-[#4E463D]">
            <span className="flex items-center gap-1"><MapPin size={11} className="text-[#D9541E]" />{internship.location}</span>
            <span className="flex items-center gap-1"><Clock size={11} className="text-[#D9541E]" />{internship.duration}</span>
            <span className="flex items-center gap-1 font-bold text-[#111111]">
              <Banknote size={11} className="text-[#D9541E]" />{internship.stipend}
            </span>
            {internship.eligibleBatch && (
              <span className="bg-[#EAE3D2] text-[#111111] px-2 py-0.5 rounded text-[10px] font-mono">
                Batch: {internship.eligibleBatch}
              </span>
            )}
          </div>

          {/* Skills */}
          <div className="flex flex-wrap gap-1.5 flex-1">
            {internship.skills.slice(0, 4).map((skill) => (
              <span key={skill} className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-[#EAE3D2] text-[#111111]">
                {skill}
              </span>
            ))}
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between pt-3 border-t border-[#111111]/12 gap-2">
            <span className="text-xs text-[#4E463D] font-medium flex items-center gap-1">
              <Zap size={11} className="text-[#D9541E]" />
              {getDeadlineLabel(internship.deadline)}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleApply}
                className="btn-burnt inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg cursor-pointer"
              >
                Apply Now <ExternalLink size={10} />
              </button>
              <button
                type="button"
                onClick={handleBookmark}
                aria-label={isBookmarked ? "Remove bookmark" : "Save internship"}
                className={cn(
                  "p-2 rounded-lg border transition-colors cursor-pointer",
                  isBookmarked
                    ? "bg-[#D9541E]/15 border-[#D9541E] text-[#D9541E]"
                    : "border-transparent text-[#4E463D] hover:border-[#111111]/20 hover:text-[#111111]"
                )}
              >
                <Bookmark size={14} className={isBookmarked ? "fill-[#D9541E]" : ""} />
              </button>
              <StatusSelector id={internship.id} />
            </div>
          </div>
        </div>
      </Link>
    </Tilt3DCard>
  );
}
