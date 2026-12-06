"use client";

import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { InternshipCard } from "@/features/internships";
import { useOpportunities } from "@/components/providers/OpportunitiesProvider";
import { FilterGroup } from "@/components/ui/FilterGroup";
import { RevealOnScroll } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";

const locationTypes = ["All", "Remote", "Hybrid", "Onsite"];
const payTypes = ["All", "Paid", "Unpaid"];
const ITEMS_PER_PAGE = 30;

export default function InternshipsPage() {
  const { internships: internList } = useOpportunities();
  const [search, setSearch] = useState("");
  const [locType, setLocType] = useState("All");
  const [payType, setPayType] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    return internList.filter((i) => {
      const matchSearch =
        search === "" ||
        i.role.toLowerCase().includes(search.toLowerCase()) ||
        i.company.toLowerCase().includes(search.toLowerCase());
      const matchLoc = locType === "All" || i.locationType === locType.toLowerCase();
      const matchPay = payType === "All" || (payType === "Paid" ? i.isPaid : !i.isPaid);
      return matchSearch && matchLoc && matchPay;
    });
  }, [internList, search, locType, payType]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedInternships = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-24 pb-16">
      <div className="container-narrow">
        <div className="mb-10 border-b-2 border-[#D9541E] pb-6">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-2 block">
            Internships • Campus to Career
          </span>
          <h1 className="font-display text-4xl md:text-5xl font-black text-[#111111] mb-3">
            Internship Openings
          </h1>
          <p className="text-[#4E463D] max-w-xl">
            Curated internships at leading technology teams — Google, Amazon, Microsoft, ISRO, CERN, and fast-growing startups.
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
              placeholder="Search roles or companies..."
              aria-label="Search internships"
              className="w-full pl-11 pr-4 py-3 rounded-xl border-2 border-[#111111]/20 bg-[#FAF6ED] text-[#111111] placeholder:text-[#4E463D]/70 text-sm focus:outline-none focus:border-[#D9541E]"
            />
          </div>
          <div className="flex flex-col gap-3">
            <FilterGroup
              label="Location"
              options={locationTypes}
              value={locType}
              onChange={(v) => {
                setLocType(v);
                setCurrentPage(1);
              }}
            />
            <FilterGroup
              label="Type"
              options={payTypes}
              value={payType}
              onChange={(v) => {
                setPayType(v);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        <div className="flex justify-between items-center mb-6">
          <p className="text-sm font-mono text-[#4E463D]">
            Showing {filtered.length > 0 ? (safePage - 1) * ITEMS_PER_PAGE + 1 : 0}–
            {Math.min(safePage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} internship{filtered.length !== 1 ? "s" : ""}
          </p>
          {totalPages > 1 && (
            <p className="text-xs font-mono text-[#4E463D] font-bold">
              Page {safePage} of {totalPages}
            </p>
          )}
        </div>

        {paginatedInternships.length === 0 ? (
          <div className="card-base p-12 text-center">
            <p className="font-display text-lg font-bold text-[#111111] mb-2">No internships match your filters</p>
            <p className="text-sm text-[#4E463D]">Try clearing your search or selecting All locations.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {paginatedInternships.map((internship, i) => (
              <RevealOnScroll key={internship.id} delay={Math.min(i * 0.04, 0.2)}>
                <InternshipCard internship={internship} />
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
