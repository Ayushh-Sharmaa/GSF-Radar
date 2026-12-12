"use client";

import Link from "next/link";
import { Clock, Users, Zap, Bookmark } from "lucide-react";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { StatusSelector } from "@/components/ui/StatusSelector";
import { UpvoteButton } from "@/components/ui/UpvoteButton";
import { Tilt3DCard } from "@/components/ui/MotionPrimitives";
import { useToast } from "@/components/common/Toast";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn, getDeadlineLabel, getStatusColor, getDifficultyColor } from "@/lib/utils";
import { Program } from "../types/Program";
import { useState, useEffect } from "react";

export function ProgramCard({
  program,
  featured = false,
  variant = "editorial",
}: {
  program: Program;
  featured?: boolean;
  variant?: "editorial" | "collage";
}) {
  const { isSignedIn } = useAuth();
  const { showToast } = useToast();
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setIsBookmarked(localStorage.getItem(`bookmarked_${program.id}`) === "true");
    });
    return () => cancelAnimationFrame(id);
  }, [program.id]);

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = !isBookmarked;
    localStorage.setItem(`bookmarked_${program.id}`, next ? "true" : "false");
    setIsBookmarked(next);
    showToast(next ? `Bookmarked ${program.name}` : "Removed from bookmarks", "success");

    if (isSignedIn) {
      try {
        await fetch("/api/opportunities/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ opportunityId: program.id, bookmarked: next }),
        });
      } catch {
        // local persistence already saved
      }
    }
  };

  return (
    <Tilt3DCard className="h-full">
      <Link href={`/programs/${program.slug}`} className="block h-full">
        <div
          className={cn(
            "p-5 h-full flex flex-col gap-4 cursor-pointer",
            variant === "collage" ? "style-collage" : "style-editorial-card",
            featured && variant !== "collage" && "border-2 border-[#111111] shadow-[4px_4px_0_#D9541E]"
          )}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <ProviderLogo
                src={program.providerLogo}
                alt={program.provider}
                fallback={program.provider}
                size="md"
              />
              <div className="min-w-0">
                <p className="text-xs font-mono text-[#4E463D] truncate">{program.provider}</p>
                <p className="font-display font-bold text-base text-[#111111] leading-tight line-clamp-2">
                  {program.name}
                </p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <span className={cn("text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide", getStatusColor(program.status))}>
                {program.status}
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="text-xs text-[#4E463D] leading-relaxed line-clamp-2 flex-1">
            {program.keyBenefit}
          </p>

          {/* Meta */}
          <div className="flex flex-wrap gap-1.5">
            <span className={cn("text-[10px] font-semibold px-2.5 py-0.5 rounded-full", getDifficultyColor(program.difficulty))}>
              {program.difficulty}
            </span>
            <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-[#EAE3D2] text-[#111111] flex items-center gap-1">
              <Clock size={9} className="text-[#D9541E]" /> {program.duration}
            </span>
            {program.applicants && (
              <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-[#EAE3D2] text-[#111111] flex items-center gap-1">
                <Users size={9} className="text-[#D9541E]" /> {(program.applicants / 1000).toFixed(0)}k+ applied
              </span>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-[#111111]/12 gap-2">
            <span className="text-xs text-[#4E463D] font-medium flex items-center gap-1">
              <Zap size={12} className="text-[#D9541E]" />
              {getDeadlineLabel(program.deadline)}
            </span>
            <div className="flex items-center gap-1.5">
              <UpvoteButton slug={`program:${program.slug}`} label={program.name} size="sm" />
              <button
                type="button"
                onClick={handleBookmark}
                aria-label={isBookmarked ? "Remove bookmark" : "Bookmark program"}
                className={cn(
                  "p-2 rounded-lg border transition-colors cursor-pointer",
                  isBookmarked
                    ? "bg-[#D9541E]/15 border-[#D9541E] text-[#D9541E]"
                    : "border-transparent text-[#4E463D] hover:border-[#111111]/20 hover:text-[#111111]"
                )}
              >
                <Bookmark size={14} className={isBookmarked ? "fill-[#D9541E]" : ""} />
              </button>
              <StatusSelector id={program.id} />
            </div>
          </div>
        </div>
      </Link>
    </Tilt3DCard>
  );
}
