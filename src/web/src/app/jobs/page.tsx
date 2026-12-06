"use client";

import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { JobCard } from "@/features/jobs";
import { useOpportunities } from "@/components/providers/OpportunitiesProvider";
import { FilterGroup } from "@/components/ui/FilterGroup";
import { RevealOnScroll } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";

const categories = ["All", "Software", "AI/ML", "Cloud", "Frontend", "Backend", "Data", "DevOps"];
const locationTypes = ["All", "Remote", "Hybrid", "Onsite"];
const ITEMS_PER_PAGE = 30;

export default function JobsPage() {
  const { jobs: jobList } = useOpportunities();
  const [search, setSearch] = useState(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("search") || "";
  });
  const [category, setCategory] = useState("All");
  const [locType, setLocType] = useState("All");
  const [easyApply, setEasyApply] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobList.filter((j) => {
      const matchSearch =
        q === "" ||
        j.role.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.skills.some((s) => s.toLowerCase().includes(q));
      const matchCat = category === "All" || j.category === category;
      const matchLoc = locType === "All" || j.locationType === locType.toLowerCase();
      const matchEasy = !easyApply || j.isEasyApply;
      return matchSearch && matchCat && matchLoc && matchEasy;
    });
  }, [jobList, search, category, locType, easyApply]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedJobs = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-24 pb-16">
      <div className="container-narrow">
        <div className="mb-10 border-b-2 border-[#D9541E] pb-6">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-2 block">
            Jobs • Full-Time & Graduate
          </span>
          <h1 className="font-display text-4xl md:text-5xl font-black text-[#111111] mb-3">
            Fresher & Entry-Level Jobs
          </h1>
          <p className="text-[#4E463D] max-w-xl">
            Full-time roles across software engineering, AI/ML, cloud, and data. Freshers welcome.
          </p>
        </div>

        <div className="mb-8 flex flex-col gap-4">
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D9541E]" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search roles, skills, or companies..."
              aria-label="Search jobs"
              className="w-full pl-11 pr-4 py-3 rounded-xl border-2 border-[#111111]/20 bg-[#FAF6ED] text-[#111111] placeholder:text-[#4E463D]/70 text-sm focus:outline-none focus:border-[#D9541E]"
            />
          </div>
          <div className="flex flex-col gap-3">
            <FilterGroup
              label="Category"
              options={categories}
              value={category}
              onChange={(v) => {
                setCategory(v);
                setCurrentPage(1);
              }}
            />
            <div className="flex flex-wrap gap-3 items-center">
              <FilterGroup
                label="Location"
                options={locationTypes}
                value={locType}
                onChange={(v) => {
                  setLocType(v);
                  setCurrentPage(1);
                }}
              />
              <button
                type="button"
                onClick={() => {
                  setEasyApply(!easyApply);
                  setCurrentPage(1);
                }}
                aria-pressed={easyApply}
                className={cn(
                  "text-xs px-3.5 py-2 rounded-full border font-semibold transition-all cursor-pointer min-h-[36px]",
                  easyApply
                    ? "bg-[#D9541E] text-[#111111] border-[#111111] shadow-[2px_2px_0_#111111]"
                    : "bg-[#FAF6ED] border-[#111111]/20 text-[#111111] hover:border-[#D9541E]"
                )}
              >
                ⚡ Easy Apply only
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center mb-6">
          <p className="text-sm font-mono text-[#4E463D]">
            Showing {filtered.length > 0 ? (safePage - 1) * ITEMS_PER_PAGE + 1 : 0}–
            {Math.min(safePage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} job{filtered.length !== 1 ? "s" : ""}
          </p>
          {totalPages > 1 && (
            <p className="text-xs font-mono text-[#4E463D] font-bold">
              Page {safePage} of {totalPages}
            </p>
          )}
        </div>

        {paginatedJobs.length === 0 ? (
          <div className="card-base p-12 text-center">
            <p className="font-display text-lg font-bold text-[#111111] mb-2">No jobs match your filters</p>
            <p className="text-sm text-[#4E463D]">Try clearing your search or selecting another category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {paginatedJobs.map((job, i) => (
              <RevealOnScroll key={job.id} delay={Math.min(i * 0.04, 0.2)}>
                <JobCard job={job} />
              </RevealOnScroll>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={safePage === 1}
              className={cn(
                "px-4 py-2 text-xs font-bold rounded-xl border-2 transition-all cursor-pointer",
                safePage === 1
                  ? "opacity-45 cursor-not-allowed border-[#111111]/20 text-[#4E463D]"
                  : "border-[#111111] bg-[#FAF6ED] text-[#111111] hover:bg-[#D9541E]"
              )}
            >
              ← Previous
            </button>
            {Array.from({ length: totalPages }, (_, index) => {
              const pageNum = index + 1;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={cn(
                    "w-9 h-9 flex items-center justify-center text-xs font-bold rounded-xl border-2 transition-all cursor-pointer",
                    safePage === pageNum
                      ? "bg-[#111111] text-[#F3EEE3] border-[#111111] shadow-[2px_2px_0_#D9541E]"
                      : "border-[#111111]/20 bg-[#FAF6ED] text-[#111111] hover:border-[#D9541E]"
                  )}
                >
                  {pageNum}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={safePage === totalPages}
              className={cn(
                "px-4 py-2 text-xs font-bold rounded-xl border-2 transition-all cursor-pointer",
                safePage === totalPages
                  ? "opacity-45 cursor-not-allowed border-[#111111]/20 text-[#4E463D]"
                  : "border-[#111111] bg-[#FAF6ED] text-[#111111] hover:bg-[#D9541E]"
              )}
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
