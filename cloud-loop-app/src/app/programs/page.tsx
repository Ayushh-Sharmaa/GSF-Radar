"use client";

import { useState, useMemo } from "react";
import { Search, X } from "lucide-react";
import { ProgramCard } from "@/features/programs";
import { useOpportunities } from "@/components/providers/OpportunitiesProvider";
import { FilterGroup } from "@/components/ui/FilterGroup";
import { useUpvoteCounts } from "@/components/ui/UpvoteButton";
import { RevealOnScroll } from "@/components/ui/MotionPrimitives";

const categories = ["All", "Cloud", "Ambassador", "Developer"];
const difficulties = ["All", "Beginner", "Intermediate"];
const statuses = ["All", "Open", "Closed"];

export default function ProgramsPage() {
  const { programs: programList } = useOpportunities();
  const upvoteCounts = useUpvoteCounts();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [status, setStatus] = useState("All");

  const filtered = useMemo(() => {
    return programList
      .filter((p) => {
        const matchSearch =
          search === "" ||
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.provider.toLowerCase().includes(search.toLowerCase());
        const matchCategory = category === "All" || p.category === category;
        const matchDifficulty = difficulty === "All" || p.difficulty === difficulty;
        const matchStatus = status === "All" || p.status === status.toLowerCase();
        return matchSearch && matchCategory && matchDifficulty && matchStatus;
      })
      .sort((a, b) => (upvoteCounts[`program:${b.slug}`] ?? 0) - (upvoteCounts[`program:${a.slug}`] ?? 0));
  }, [programList, search, category, difficulty, status, upvoteCounts]);

  const activeFilters = [
    category !== "All" ? { label: category, clear: () => setCategory("All") } : null,
    difficulty !== "All" ? { label: difficulty, clear: () => setDifficulty("All") } : null,
    status !== "All" ? { label: status, clear: () => setStatus("All") } : null,
  ].filter(Boolean) as Array<{ label: string; clear: () => void }>;

  return (
    <div className="min-h-screen bg-[#F3EEE3] style-swiss text-[#111111] pt-24 pb-16">
      <div className="container-narrow">
        <div className="mb-10 style-editorial-card p-6 sm:p-8">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-2 block">
            Programs • Curated Cohorts
          </span>
          <h1 className="font-display text-4xl md:text-5xl font-black text-[#111111] mb-3">
            Student Programs
          </h1>
          <p className="text-[#4E463D] max-w-xl">
            Curated ambassador and cloud learning programs from Google, Microsoft, IBM Z, Adobe, Naukri Campus, and HackerRank.
          </p>
        </div>

        <div className="mb-8 flex flex-col gap-4">
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D9541E]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search programs or providers..."
              aria-label="Search programs"
              className="w-full pl-11 pr-4 py-3 style-clay text-[#111111] placeholder:text-[#4E463D]/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#D9541E]"
            />
          </div>

          <div className="flex flex-col gap-3">
            <FilterGroup label="Category" options={categories} value={category} onChange={setCategory} />
            <FilterGroup label="Level" options={difficulties} value={difficulty} onChange={setDifficulty} />
            <FilterGroup label="Status" options={statuses} value={status} onChange={setStatus} />
          </div>

          {activeFilters.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono text-[#4E463D]">Active filters:</span>
              {activeFilters.map((f) => (
                <button
                  key={f.label}
                  type="button"
                  onClick={f.clear}
                  aria-label={`Remove filter ${f.label}`}
                  className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-[#D9541E]/15 border border-[#D9541E] text-[#111111] font-semibold cursor-pointer"
                >
                  <span>{f.label}</span>
                  <X size={12} />
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setCategory("All");
                  setDifficulty("All");
                  setStatus("All");
                  setSearch("");
                }}
                className="text-xs font-bold text-[#D9541E] hover:underline cursor-pointer"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        <p className="text-sm font-mono text-[#4E463D] mb-6">
          {filtered.length} program{filtered.length !== 1 ? "s" : ""} found
        </p>

        {filtered.length === 0 ? (
          <div className="card-base p-12 text-center">
            <p className="font-display text-lg font-bold text-[#111111] mb-2">No programs found</p>
            <p className="text-sm text-[#4E463D]">Try adjusting your filters or search term.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((program, i) => (
              <RevealOnScroll key={program.id} delay={Math.min(i * 0.04, 0.25)}>
                <ProgramCard program={program} featured={program.featured} />
              </RevealOnScroll>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
