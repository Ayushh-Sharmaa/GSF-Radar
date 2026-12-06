"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  ArrowBigUp,
  ArrowRight,
  Bookmark,
  Pin,
  Sparkles,
  Share2,
  Copy,
  Check,
  Flame,
  Clock,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { insiderThreads } from "@/features/insider/data/threads";
import { benefitGroups, allBenefits, FULL_BENEFITS_THREAD_TEXT } from "@/features/insider/data/benefits";
import { useInsiderNumberArray, useInsiderStringArray } from "@/features/insider/hooks/useInsiderStorage";
import { FilterGroup } from "@/components/ui/FilterGroup";
import { RevealOnScroll } from "@/components/ui/MotionPrimitives";
import { useToast } from "@/components/common/Toast";
import { cn } from "@/lib/utils";

const flairOptions = ["All", ...Array.from(new Set(insiderThreads.map((t) => t.flair))), "Saved"];
const EMPTY_STRING_ARRAY: string[] = [];
const EMPTY_NUMBER_ARRAY: number[] = [];

export default function GsfInsiderFeedPage() {
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [selectedFlair, setSelectedFlair] = useState("All");
  const [sortBy, setSortBy] = useState<"pinned" | "latest">("pinned");
  const [upvotedSlugs, toggleUpvotedSlug] = useInsiderStringArray("gsf_insider_upvotes", EMPTY_STRING_ARRAY);
  const [savedSlugs, toggleSavedSlug] = useInsiderStringArray("gsf_insider_saved", EMPTY_STRING_ARRAY);
  const [claimedIds] = useInsiderNumberArray("gsf_insider_claimed", EMPTY_NUMBER_ARRAY);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const claimedCount = claimedIds.length;

  const toggleUpvote = (slug: string) => {
    const added = toggleUpvotedSlug(slug);
    showToast(added ? "Upvoted thread!" : "Removed upvote", "success");
  };

  const toggleSave = (slug: string) => {
    const added = toggleSavedSlug(slug);
    showToast(added ? "Saved thread to your browser" : "Removed from saved threads", "success");
  };

  const handleCopyThread = async (slug: string) => {
    try {
      await navigator.clipboard.writeText(FULL_BENEFITS_THREAD_TEXT);
      setCopiedSlug(slug);
      showToast("Copied thread to clipboard!", "success");
      setTimeout(() => setCopiedSlug(null), 2200);
    } catch {
      showToast("Clipboard permission blocked. Copy manually.", "error");
    }
  };

  const filteredThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = insiderThreads.filter((thread) => {
      if (selectedFlair === "Saved" && !savedSlugs.includes(thread.slug)) {
        return false;
      }
      if (selectedFlair !== "All" && selectedFlair !== "Saved" && thread.flair !== selectedFlair) {
        return false;
      }
      if (q === "") return true;
      return (
        thread.title.toLowerCase().includes(q) ||
        thread.summary.toLowerCase().includes(q) ||
        thread.flair.toLowerCase().includes(q) ||
        thread.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });

    if (sortBy === "pinned") {
      return [...list].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
    }
    return list;
  }, [search, selectedFlair, savedSlugs, sortBy]);

  return (
    <div className="min-h-screen bg-[#F3EEE3] style-swiss text-[#111111] pt-24 pb-16">
      <div className="container-narrow">
        {/* Subreddit-style Banner Header */}
        <div className="mb-8 style-victorian p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="style-graffiti text-[11px] font-mono px-3 py-1 uppercase inline-flex items-center gap-1.5">
                  <Sparkles size={12} /> r/GSFInsider
                </span>
                <span className="style-pixel px-3 py-1 text-xs font-bold text-[#111111]">
                  {insiderThreads.length} Active Thread
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-black text-[#111111] leading-tight mb-2">
                GSF Insider Threads
              </h1>
              <p className="text-[#4E463D] max-w-2xl text-sm sm:text-base leading-relaxed">
                Reddit-style community megathreads &amp; verified student playbooks. Click any thread heading to open its complete breakdown and interactive checklist.
              </p>
            </div>

            <div className="shrink-0 flex flex-wrap gap-2.5">
              <a
                href="https://chat.whatsapp.com/DY3qanzEo2lAOLA4laqp3F"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gradient px-5 py-3 rounded-xl text-xs sm:text-sm inline-flex items-center justify-center gap-2 min-h-[44px]"
              >
                <Share2 size={15} />
                <span>Join GSF RADAR WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* 2-Column Reddit Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-7 items-start">
          {/* Main Thread Feed Column */}
          <div className="min-w-0">
            {/* Feed Search + Sort Controls */}
            <div className="mb-6 style-editorial-card p-4 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D9541E]" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search GSF Insider threads (e.g. Student ID, Cloud Credits, 2027)..."
                    aria-label="Search GSF Insider threads"
                    className="w-full pl-11 pr-4 py-2.5 style-clay text-[#111111] placeholder:text-[#4E463D]/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#D9541E]"
                  />
                </div>
                <div className="inline-flex items-center gap-1.5 bg-[#EAE3D2] p-1 rounded-xl border border-[#111111]/20 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setSortBy("pinned")}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer",
                      sortBy === "pinned"
                        ? "bg-[#111111] text-[#F3EEE3]"
                        : "text-[#4E463D] hover:text-[#111111]"
                    )}
                  >
                    <Flame size={13} className={cn(sortBy === "pinned" && "text-[#D9541E]")} />
                    Pinned
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortBy("latest")}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer",
                      sortBy === "latest"
                        ? "bg-[#111111] text-[#F3EEE3]"
                        : "text-[#4E463D] hover:text-[#111111]"
                    )}
                  >
                    <Clock size={13} className={cn(sortBy === "latest" && "text-[#D9541E]")} />
                    Latest
                  </button>
                </div>
              </div>

              <FilterGroup
                label="Flair"
                options={flairOptions}
                value={selectedFlair}
                onChange={setSelectedFlair}
              />
            </div>

            {/* Thread List */}
            {filteredThreads.length === 0 ? (
              <div className="style-editorial-card p-10 text-center">
                <p className="font-display text-lg font-bold text-[#111111] mb-1.5">
                  No insider threads match this filter
                </p>
                <p className="text-sm text-[#4E463D] mb-4">
                  Clear your search query or switch the flair filter back to All.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setSelectedFlair("All");
                  }}
                  className="btn-burnt px-4 py-2 rounded-lg text-xs cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {filteredThreads.map((thread) => {
                  const isUpvoted = upvotedSlugs.includes(thread.slug);
                  const isSaved = savedSlugs.includes(thread.slug);
                  const isCopied = copiedSlug === thread.slug;

                  return (
                    <RevealOnScroll key={thread.slug}>
                      <article className="style-editorial-card overflow-hidden transition-all hover:border-[#D9541E]">
                        <div className="flex flex-col sm:flex-row">
                          {/* Left Reddit-style Vote Rail */}
                          <div className="flex sm:flex-col items-center justify-between sm:justify-start gap-2 px-4 py-3 sm:py-5 sm:px-3.5 bg-[#EAE3D2]/80 border-b sm:border-b-0 sm:border-r border-[#111111]/15 shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleUpvote(thread.slug)}
                              aria-pressed={isUpvoted}
                              aria-label={`Upvote ${thread.title}`}
                              className={cn(
                                "inline-flex sm:flex-col items-center gap-1 px-2.5 py-2 rounded-lg border-2 transition-all cursor-pointer font-mono text-[11px] font-bold",
                                isUpvoted
                                  ? "bg-[#D9541E] text-[#111111] border-[#111111] shadow-[2px_2px_0_#111111]"
                                  : "bg-[#FAF6ED] text-[#111111] border-[#111111]/25 hover:border-[#D9541E]"
                              )}
                            >
                              <ArrowBigUp size={18} className={cn(isUpvoted && "fill-[#111111]")} />
                              <span>{isUpvoted ? "Upvoted" : "Vote"}</span>
                            </button>

                            <span className="text-[10px] font-mono font-bold uppercase text-[#4E463D] sm:mt-1 text-center">
                              {thread.threadNumber}
                            </span>
                          </div>

                          {/* Thread Card Body */}
                          <div className="flex-1 p-5 sm:p-6 min-w-0">
                            {/* Post Metadata Row */}
                            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#4E463D] mb-2.5">
                              {thread.pinned && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#111111] text-[#F3EEE3] font-bold uppercase text-[10px]">
                                  <Pin size={10} className="text-[#D9541E]" /> Pinned Megathread
                                </span>
                              )}
                              <span className="px-2.5 py-0.5 rounded-full bg-[#D9541E]/15 border border-[#D9541E]/40 text-[#9B2F0C] font-bold text-[11px]">
                                {thread.flair}
                              </span>
                              <span>
                                Posted by <strong className="text-[#111111]">{thread.authorHandle}</strong> • {thread.publishedLabel}
                              </span>
                            </div>

                            {/* Clickable Reddit Thread Heading */}
                            <Link
                              href={`/gsf-insider/${thread.slug}`}
                              className="group block focus:outline-none"
                            >
                              <h2 className="font-display text-2xl sm:text-3xl font-black text-[#111111] group-hover:text-[#D9541E] transition-colors leading-snug mb-2.5">
                                {thread.title}
                              </h2>
                              <p className="text-sm text-[#4E463D] leading-relaxed mb-4">
                                {thread.summary}
                              </p>
                            </Link>

                            {/* Preview Category Breakdown */}
                            <Link
                              href={`/gsf-insider/${thread.slug}`}
                              className="block p-3.5 rounded-xl bg-[#FAF6ED] border border-[#111111]/15 hover:border-[#D9541E] transition-colors mb-4"
                            >
                              <div className="flex items-center justify-between gap-2 mb-2.5">
                                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                                  <Layers size={13} className="text-[#D9541E]" />
                                  Inside This Megathread ({allBenefits.length} Student Benefits)
                                </span>
                                <span className="style-pixel px-2 py-0.5 text-[10px] font-bold text-[#111111]">
                                  {claimedCount} / {allBenefits.length} Claimed
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {benefitGroups.map((group) => (
                                  <span
                                    key={group.category}
                                    className="inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded-md bg-[#EAE3D2]/80 border border-[#111111]/15 text-[#111111]"
                                  >
                                    <span>{group.emoji}</span>
                                    <span>{group.category}</span>
                                    <span className="text-[#D9541E] font-bold">({group.items.length})</span>
                                  </span>
                                ))}
                              </div>
                            </Link>

                            {/* Reddit-Style Bottom Action Bar */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#111111]/12">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleCopyThread(thread.slug)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-[#FAF6ED] border border-[#111111]/20 hover:border-[#111111] text-[#111111] cursor-pointer"
                                >
                                  {isCopied ? <Check size={13} className="text-[#D9541E]" /> : <Copy size={13} />}
                                  <span>{isCopied ? "Copied" : "Copy Thread"}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => toggleSave(thread.slug)}
                                  aria-pressed={isSaved}
                                  className={cn(
                                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer transition-colors",
                                    isSaved
                                      ? "bg-[#111111] text-[#F3EEE3] border-[#D9541E]"
                                      : "bg-[#FAF6ED] text-[#111111] border-[#111111]/20 hover:border-[#111111]"
                                  )}
                                >
                                  <Bookmark size={13} className={cn(isSaved && "fill-[#D9541E] text-[#D9541E]")} />
                                  <span>{isSaved ? "Saved" : "Save"}</span>
                                </button>
                              </div>

                              <Link
                                href={`/gsf-insider/${thread.slug}`}
                                className="btn-burnt px-4 py-2 rounded-lg text-xs inline-flex items-center gap-1.5"
                              >
                                <span>Open Full Thread ({allBenefits.length} Benefits)</span>
                                <ArrowRight size={14} />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </article>
                    </RevealOnScroll>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Reddit-Style Community Info Rail */}
          <aside className="space-y-5">
            <div className="style-editorial-card p-5">
              <div className="pb-3 mb-3 border-b border-[#111111]/15 flex items-center justify-between">
                <h2 className="font-display font-black text-base text-[#111111]">
                  About r/GSFInsider
                </h2>
                <span className="style-pixel px-2 py-0.5 text-[10px] font-bold">LIVE</span>
              </div>
              <p className="text-xs text-[#4E463D] leading-relaxed mb-4">
                The insider feed of Global Society of Founders (GSF RADAR). High-signal threads on student perks, campus credits, developer toolkits, and verified guides.
              </p>

              <div className="grid grid-cols-2 gap-3 mb-4 pt-3 border-t border-[#111111]/12">
                <div className="p-2.5 rounded-lg bg-[#FAF6ED] border border-[#111111]/15">
                  <p className="font-display font-black text-lg text-[#111111]">{insiderThreads.length}</p>
                  <p className="text-[11px] font-mono text-[#4E463D]">Megathread</p>
                </div>
                <div className="p-2.5 rounded-lg bg-[#FAF6ED] border border-[#111111]/15">
                  <p className="font-display font-black text-lg text-[#D9541E]">{allBenefits.length}</p>
                  <p className="text-[11px] font-mono text-[#4E463D]">Student Perks</p>
                </div>
              </div>

              <Link
                href="/gsf-insider/48-student-id-benefits-2027"
                className="btn-burnt w-full py-2.5 rounded-lg text-xs inline-flex items-center justify-center gap-1.5"
              >
                Read Thread #01 <ArrowRight size={14} />
              </Link>
            </div>

            <div className="style-retro p-5">
              <h3 className="font-display font-bold text-sm text-[#111111] flex items-center gap-1.5 mb-2">
                <ShieldCheck size={15} className="text-[#D9541E]" />
                Thread Rules &amp; Verification
              </h3>
              <ul className="space-y-2 text-xs text-[#4E463D] leading-relaxed">
                <li>1. Always verify student eligibility using your official institutional `.edu` / college ID card.</li>
                <li>2. Benefits vary by country and current provider terms.</li>
                <li>3. Click any benefit inside a thread to track which perks you have claimed.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
