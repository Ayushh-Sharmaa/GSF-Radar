"use client";

import { notFound } from "next/navigation";
import Link from "next/link";
import { useState, useEffect, use } from "react";
import {
  ExternalLink, Clock, MapPin, Bookmark, ArrowLeft, Banknote
} from "lucide-react";
import { internships } from "@/features/internships";
import { InternshipCard } from "@/features/internships/components/InternshipCard";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { StatusSelector, useAutoUnderReview } from "@/components/ui/StatusSelector";
import { useToast } from "@/components/common/Toast";
import { useAuth } from "@/components/providers/AuthProvider";
import { RequireAuthGate } from "@/components/auth/RequireAuthGate";
import { useOpportunities } from "@/components/providers/OpportunitiesProvider";
import { cn, getDeadlineLabel } from "@/lib/utils";

const locationColors = {
  remote: "bg-[#D9541E]/15 text-[#111111] border border-[#D9541E]/40",
  hybrid: "bg-[#EAE3D2] text-[#111111] border border-[#111111]/25",
  onsite: "bg-[#FAF6ED] text-[#111111] border border-[#111111]/25",
};

export default function InternshipDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { getInternshipBySlug, internships: liveInternships } = useOpportunities();
  const internship = getInternshipBySlug(slug) || internships.find((i) => i.slug === slug || i.id === slug);
  useAutoUnderReview(internship?.id);
  const { isSignedIn } = useAuth();
  const { showToast } = useToast();
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    if (!internship) return;
    const id = requestAnimationFrame(() => {
      setIsBookmarked(localStorage.getItem(`bookmarked_${internship.id}`) === "true");
    });
    return () => cancelAnimationFrame(id);
  }, [internship]);

  if (!internship) notFound();

  const related = (liveInternships.length > 0 ? liveInternships : internships)
    .filter((i) => i.id !== internship.id && (i.company === internship.company || i.locationType === internship.locationType))
    .slice(0, 2);

  const handleBookmark = async () => {
    const next = !isBookmarked;
    localStorage.setItem(`bookmarked_${internship.id}`, next ? "true" : "false");
    setIsBookmarked(next);
    showToast(next ? `Bookmarked ${internship.role}` : "Removed from bookmarks", "success");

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

  return (
    <RequireAuthGate resourceLabel="internship">
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="bg-[#EAE3D2] border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/internships" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Internships
          </Link>
          <div className="flex items-start gap-4 sm:gap-5 mb-6">
            <ProviderLogo src={internship.companyLogo} alt={internship.company} fallback={internship.company} size="lg" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#111111] text-[#F3EEE3] uppercase tracking-wide">
                  Open
                </span>
                <span className={cn("text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase", locationColors[internship.locationType])}>
                  {internship.locationType}
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111] leading-tight">
                {internship.role}
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">at {internship.company}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-sm text-[#4E463D] mb-8">
            <span className="flex items-center gap-1.5"><MapPin size={14} className="text-[#D9541E]" /> {internship.location}</span>
            <span className="flex items-center gap-1.5"><Clock size={14} className="text-[#D9541E]" /> {internship.duration}</span>
            <span className="flex items-center gap-1.5 font-bold text-[#111111]"><Banknote size={14} className="text-[#D9541E]" /> {internship.stipend}</span>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href={internship.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Apply Now <ExternalLink size={15} />
            </a>
            <button
              type="button"
              onClick={handleBookmark}
              className={cn(
                "p-3 rounded-full border-2 transition-all cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center",
                isBookmarked
                  ? "bg-[#D9541E]/15 border-[#D9541E] text-[#D9541E]"
                  : "border-[#111111]/25 bg-[#FAF6ED] text-[#111111] hover:border-[#D9541E]"
              )}
              aria-label={isBookmarked ? "Remove internship bookmark" : "Bookmark this internship"}
            >
              <Bookmark size={16} className={isBookmarked ? "fill-[#D9541E]" : ""} />
            </button>
            <StatusSelector id={internship.id} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            <div className="card-base p-6">
              <h2 className="font-display text-xl font-bold text-[#111111] mb-3 pb-2 border-b border-[#111111]/12">
                Role Description
              </h2>
              <p className="text-[#4E463D] leading-relaxed">{internship.description}</p>
            </div>
            <div className="card-base p-6">
              <h2 className="font-display text-xl font-bold text-[#111111] mb-3 pb-2 border-b border-[#111111]/12">
                Required Skills
              </h2>
              <div className="flex flex-wrap gap-2">
                {internship.skills.map((skill) => (
                  <span key={skill} className="text-xs px-3 py-1.5 rounded-full bg-[#EAE3D2] text-[#111111] font-semibold">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            {internship.eligibleBatch && (
              <div className="card-base p-6">
                <h2 className="font-display text-xl font-bold text-[#111111] mb-3 pb-2 border-b border-[#111111]/12">
                  Eligibility & Batch Info
                </h2>
                <p className="text-sm text-[#4E463D]">
                  Eligible Batches: <span className="font-bold text-[#111111]">{internship.eligibleBatch}</span>
                </p>
              </div>
            )}
          </div>

          <div className="space-y-5">
            <div className="card-base p-5 space-y-4">
              <h3 className="font-display font-bold text-base text-[#111111]">Quick Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Company</span>
                  <span className="font-bold text-[#111111] text-right">{internship.company}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Location Type</span>
                  <span className="font-bold text-[#111111] capitalize">{internship.locationType}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Stipend</span>
                  <span className="font-bold text-[#D9541E]">{internship.stipend}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Deadline</span>
                  <span className="font-bold text-[#111111]">{getDeadlineLabel(internship.deadline)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-14 pt-10 border-t border-[#111111]/15">
            <h2 className="font-display text-2xl font-bold text-[#111111] mb-6">Related Opportunities</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {related.map((i) => (
                <InternshipCard key={i.id} internship={i} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
    </RequireAuthGate>
  );
}
