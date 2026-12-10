"use client";

import { notFound } from "next/navigation";
import Link from "next/link";
import { useState, useEffect, use } from "react";
import {
  ExternalLink, MapPin, Bookmark, ArrowLeft, Banknote, Briefcase
} from "lucide-react";
import { jobs } from "@/features/jobs";
import { JobCard } from "@/features/jobs/components/JobCard";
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

export default function JobDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { getJobBySlug, jobs: liveJobs } = useOpportunities();
  const job = getJobBySlug(slug) || jobs.find((j) => j.slug === slug || j.id === slug);
  useAutoUnderReview(job?.id);
  const { isSignedIn } = useAuth();
  const { showToast } = useToast();
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    if (!job) return;
    const id = requestAnimationFrame(() => {
      setIsBookmarked(localStorage.getItem(`bookmarked_${job.id}`) === "true");
    });
    return () => cancelAnimationFrame(id);
  }, [job]);

  if (!job) notFound();

  const related = (liveJobs.length > 0 ? liveJobs : jobs)
    .filter((j) => j.id !== job.id && (j.company === job.company || j.locationType === job.locationType))
    .slice(0, 2);

  const handleBookmark = async () => {
    const next = !isBookmarked;
    localStorage.setItem(`bookmarked_${job.id}`, next ? "true" : "false");
    setIsBookmarked(next);
    showToast(next ? `Bookmarked ${job.role}` : "Removed from bookmarks", "success");

    if (isSignedIn) {
      try {
        await fetch("/api/opportunities/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ opportunityId: job.id, bookmarked: next }),
        });
      } catch {
        // saved locally
      }
    }
  };

  return (
    <RequireAuthGate resourceLabel="job">
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="bg-[#EAE3D2] border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/jobs" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Jobs
          </Link>
          <div className="flex items-start gap-4 sm:gap-5 mb-6">
            <ProviderLogo src={job.companyLogo} alt={job.company} fallback={job.company} size="lg" />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#111111] text-[#F3EEE3] uppercase tracking-wide">
                  Open
                </span>
                <span className={cn("text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase", locationColors[job.locationType])}>
                  {job.locationType}
                </span>
                {job.isEasyApply && (
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#D9541E] text-[#111111] uppercase">
                    Easy Apply
                  </span>
                )}
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111] leading-tight">
                {job.role}
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">at {job.company}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-sm text-[#4E463D] mb-8">
            <span className="flex items-center gap-1.5"><MapPin size={14} className="text-[#D9541E]" /> {job.location}</span>
            <span className="flex items-center gap-1.5"><Briefcase size={14} className="text-[#D9541E]" /> {job.experience}</span>
            <span className="flex items-center gap-1.5 font-bold text-[#111111]"><Banknote size={14} className="text-[#D9541E]" /> {job.salaryRange}</span>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href={job.applyUrl}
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
              aria-label={isBookmarked ? "Remove job bookmark" : "Bookmark this job"}
            >
              <Bookmark size={16} className={isBookmarked ? "fill-[#D9541E]" : ""} />
            </button>
            <StatusSelector id={job.id} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            <div className="card-base p-6">
              <h2 className="font-display text-xl font-bold text-[#111111] mb-3 pb-2 border-b border-[#111111]/12">
                Job Description
              </h2>
              <p className="text-[#4E463D] leading-relaxed">{job.description}</p>
            </div>
            <div className="card-base p-6">
              <h2 className="font-display text-xl font-bold text-[#111111] mb-3 pb-2 border-b border-[#111111]/12">
                Required Skills
              </h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <span key={skill} className="text-xs px-3 py-1.5 rounded-full bg-[#EAE3D2] text-[#111111] font-semibold">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            {job.eligibleBatch && (
              <div className="card-base p-6">
                <h2 className="font-display text-xl font-bold text-[#111111] mb-3 pb-2 border-b border-[#111111]/12">
                  Eligible Batches
                </h2>
                <p className="text-sm text-[#4E463D]">
                  Batches: <span className="font-bold text-[#111111]">{job.eligibleBatch}</span>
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
                  <span className="font-bold text-[#111111] text-right">{job.company}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Location Type</span>
                  <span className="font-bold text-[#111111] capitalize">{job.locationType}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Salary Range</span>
                  <span className="font-bold text-[#D9541E]">{job.salaryRange}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Experience</span>
                  <span className="font-bold text-[#111111]">{job.experience}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Deadline</span>
                  <span className="font-bold text-[#111111]">{getDeadlineLabel(job.deadline)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-14 pt-10 border-t border-[#111111]/15">
            <h2 className="font-display text-2xl font-bold text-[#111111] mb-6">Related Jobs</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {related.map((j) => (
                <JobCard key={j.id} job={j} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
    </RequireAuthGate>
  );
}
