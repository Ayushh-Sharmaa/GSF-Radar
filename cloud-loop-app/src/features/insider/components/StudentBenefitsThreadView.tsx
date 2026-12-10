"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Copy,
  Check,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Share2,
  ArrowLeft,
  ArrowBigUp,
  Bookmark,
  Pin,
  BadgeCheck,
  Bot,
  Cloud,
  Palette,
  Code2,
  BookOpen,
  Smartphone,
  Headphones,
  Rocket,
} from "lucide-react";
import { benefitGroups, allBenefits, FULL_BENEFITS_THREAD_TEXT } from "@/features/insider/data/benefits";
import type { InsiderThread } from "@/features/insider/data/threads";
import { useInsiderNumberArray, useInsiderStringArray } from "@/features/insider/hooks/useInsiderStorage";
import { useAuth } from "@/components/providers/AuthProvider";
import { FilterGroup } from "@/components/ui/FilterGroup";
import { RevealOnScroll, Tilt3DCard } from "@/components/ui/MotionPrimitives";
import { useToast } from "@/components/common/Toast";
import { cn } from "@/lib/utils";

const categoryOptions = ["All", ...benefitGroups.map((g) => g.category)];
const EMPTY_NUMBER_ARRAY: number[] = [];
const EMPTY_STRING_ARRAY: string[] = [];

function getCategoryIcon(category: string) {
  switch (category) {
    case "AI & Developer Tools":
      return <Bot size={20} className="text-[#D9541E] shrink-0" />;
    case "Cloud Credits & Hosting":
      return <Cloud size={20} className="text-[#D9541E] shrink-0" />;
    case "Design & Productivity":
      return <Palette size={20} className="text-[#D9541E] shrink-0" />;
    case "Premium Development Tools":
      return <Code2 size={20} className="text-[#D9541E] shrink-0" />;
    case "Learning & Upskilling":
      return <BookOpen size={20} className="text-[#D9541E] shrink-0" />;
    case "Technology & Device Discounts":
      return <Smartphone size={20} className="text-[#D9541E] shrink-0" />;
    case "Entertainment & Lifestyle":
      return <Headphones size={20} className="text-[#D9541E] shrink-0" />;
    default:
      return <Rocket size={20} className="text-[#D9541E] shrink-0" />;
  }
}

export function StudentBenefitsThreadView({ thread }: { thread: InsiderThread }) {
  const router = useRouter();
  const { isSignedIn, getIdToken } = useAuth();
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [copied, setCopied] = useState(false);
  const [checkedIds, toggleClaimedId] = useInsiderNumberArray("gsf_insider_claimed", EMPTY_NUMBER_ARRAY);
  const [upvotedSlugs, toggleUpvotedSlug] = useInsiderStringArray("gsf_insider_upvotes", EMPTY_STRING_ARRAY);
  const [savedSlugs, toggleSavedSlug] = useInsiderStringArray("gsf_insider_saved", EMPTY_STRING_ARRAY);
  const [upvoteCount, setUpvoteCount] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/insider/upvotes", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && typeof data?.counts?.[thread.slug] === "number") {
          setUpvoteCount(data.counts[thread.slug]);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [thread.slug]);

  const upvoted = upvotedSlugs.includes(thread.slug);
  const saved = savedSlugs.includes(thread.slug);

  const toggleClaimed = (id: number, title: string) => {
    const added = toggleClaimedId(id);
    showToast(added ? `Marked #${id} ${title} as claimed` : `Unmarked #${id} ${title}`, "success");
  };

  const toggleUpvote = async () => {
    if (!isSignedIn) {
      showToast("Please log in to upvote threads.", "info");
      router.push(`/sign-in?redirect=${encodeURIComponent(`/gsf-insider/${thread.slug}`)}`);
      return;
    }
    const added = toggleUpvotedSlug(thread.slug);
    const delta = added ? 1 : -1;
    setUpvoteCount((c) => Math.max(0, c + delta));
    showToast(added ? "Upvoted thread!" : "Removed upvote", "success");
    try {
      const token = await getIdToken();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch("/api/insider/upvotes", {
        method: "POST",
        headers,
        body: JSON.stringify({ slug: thread.slug, delta }),
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data?.count === "number") setUpvoteCount(data.count);
      }
    } catch {}
  };

  const toggleSave = () => {
    const added = toggleSavedSlug(thread.slug);
    showToast(added ? "Saved thread to your browser" : "Removed from saved threads", "success");
  };

  const handleCopyThread = async () => {
    try {
      await navigator.clipboard.writeText(FULL_BENEFITS_THREAD_TEXT);
      setCopied(true);
      showToast("Copied all 48 Student ID Benefits to clipboard!", "success");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast("Clipboard permission blocked. Copy manually.", "error");
    }
  };

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    return benefitGroups
      .filter((group) => selectedCategory === "All" || group.category === selectedCategory)
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) =>
            q === "" ||
            item.title.toLowerCase().includes(q) ||
            item.perk.toLowerCase().includes(q) ||
            String(item.id) === q
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [search, selectedCategory]);

  const visibleCount = filteredGroups.reduce((acc, g) => acc + g.items.length, 0);

  return (
    <div className="min-h-screen bg-[#F3EEE3] style-swiss text-[#111111] pt-24 pb-16">
      <div className="container-narrow">
        {/* Back Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/gsf-insider"
            className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#111111] hover:text-[#D9541E] transition-colors bg-[#FAF6ED] border-2 border-[#111111] px-3.5 py-2 rounded-lg shadow-[2px_2px_0_#111111]"
          >
            <ArrowLeft size={14} />
            Back to GSF Insider Threads
          </Link>
          <span className="text-xs font-mono text-[#4E463D]">
            r/GSFInsider / <strong className="text-[#111111]">{thread.threadNumber}</strong>
          </span>
        </div>

        {/* Reddit-Style Post Header */}
        <div className="mb-10 style-victorian p-5 sm:p-8">
          <div className="flex flex-col sm:flex-row gap-5">
            {/* Left Vote & Save Column */}
            <div className="flex sm:flex-col items-center sm:justify-start gap-2 sm:pt-1 shrink-0">
              <button
                type="button"
                onClick={toggleUpvote}
                aria-pressed={upvoted}
                aria-label="Upvote thread"
                className={cn(
                  "inline-flex sm:flex-col items-center justify-center gap-1 px-3 py-2 rounded-xl border-2 transition-all cursor-pointer font-mono text-xs font-bold",
                  upvoted
                    ? "bg-[#D9541E] text-[#111111] border-[#111111] shadow-[2px_2px_0_#111111]"
                    : "bg-[#FAF6ED] text-[#111111] border-[#111111]/30 hover:border-[#D9541E]"
                )}
              >
                <ArrowBigUp size={18} className={cn(upvoted && "fill-[#111111]")} />
                <span>{upvoted ? "Upvoted" : "Upvote"} ({upvoteCount})</span>
              </button>

              <button
                type="button"
                onClick={toggleSave}
                aria-pressed={saved}
                aria-label="Bookmark thread"
                className={cn(
                  "inline-flex items-center justify-center p-2.5 rounded-xl border-2 transition-all cursor-pointer",
                  saved
                    ? "bg-[#111111] text-[#F3EEE3] border-[#D9541E]"
                    : "bg-[#FAF6ED] text-[#111111] border-[#111111]/30 hover:border-[#111111]"
                )}
                title={saved ? "Saved thread" : "Save thread"}
              >
                <Bookmark size={16} className={cn(saved && "fill-[#D9541E] text-[#D9541E]")} />
              </button>
            </div>

            {/* Thread Post Main Body */}
            <div className="flex-1 min-w-0 flex flex-col lg:flex-row lg:items-start justify-between gap-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  {thread.pinned && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold uppercase px-2.5 py-1 rounded bg-[#111111] text-[#F3EEE3]">
                      <Pin size={11} className="text-[#D9541E]" /> Pinned
                    </span>
                  )}
                  <span className="style-graffiti text-[11px] font-mono px-3 py-1 uppercase inline-flex items-center gap-1.5">
                    <Sparkles size={12} /> {thread.flair}
                  </span>
                  <span className="style-pixel px-3 py-1 text-xs font-bold text-[#111111]">
                    {checkedIds.length} / {allBenefits.length} Claimed
                  </span>
                </div>

                <p className="text-xs font-mono text-[#4E463D] mb-2 inline-flex items-center gap-1 flex-wrap">
                  <span>Posted by</span>
                  <strong className="text-[#111111]">{thread.authorName}</strong>
                  <BadgeCheck size={14} className="text-[#1D9BF0] shrink-0" aria-label="Verified" />
                  <span>• {thread.publishedLabel}</span>
                </p>

                <h1 className="font-display text-3xl sm:text-5xl font-black text-[#111111] leading-tight mb-3">
                  {thread.title}
                </h1>
                <p className="text-[#4E463D] max-w-2xl text-sm sm:text-base leading-relaxed">
                  {thread.summary}
                </p>
              </div>

              <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyThread}
                  className="btn-burnt px-5 py-3 rounded-xl text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copied ? "Copied Full Thread" : "Copy 48 Benefits Thread"}</span>
                </button>
                <a
                  href="https://chat.whatsapp.com/DY3qanzEo2lAOLA4laqp3F"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gradient px-5 py-3 rounded-xl text-xs sm:text-sm inline-flex items-center justify-center gap-2 min-h-[44px]"
                >
                  <Share2 size={15} />
                  <span>Share in GSF RADAR WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="mb-8 flex flex-col gap-4">
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D9541E]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search benefits (e.g. GitHub, Azure, Figma, Spotify, Apple)..."
              aria-label="Search GSF Insider benefits"
              className="w-full pl-11 pr-4 py-3 style-clay text-[#111111] placeholder:text-[#4E463D]/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#D9541E]"
            />
          </div>
          <FilterGroup
            label="Category"
            options={categoryOptions}
            value={selectedCategory}
            onChange={setSelectedCategory}
          />
          <p className="text-xs font-mono text-[#4E463D]">
            Showing <strong className="text-[#111111]">{visibleCount}</strong> of {allBenefits.length} Student ID Benefits • Click any card to mark as claimed
          </p>
        </div>

        {/* Benefit Groups */}
        {filteredGroups.length === 0 ? (
          <div className="card-base p-12 text-center">
            <p className="font-display text-lg font-bold text-[#111111] mb-2">No benefits match your search</p>
            <p className="text-sm text-[#4E463D]">Clear your search filter or choose All categories.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {filteredGroups.map((group, groupIdx) => (
              <RevealOnScroll key={group.category} delay={Math.min(groupIdx * 0.05, 0.25)}>
                <section className="style-editorial-card p-5 sm:p-7">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-[#111111]/15">
                    <div>
                      <h2 className="font-display text-xl sm:text-2xl font-black text-[#111111] flex items-center gap-2.5">
                        {getCategoryIcon(group.category)}
                        <span>{group.category}</span>
                      </h2>
                      <p className="text-xs font-mono text-[#4E463D] mt-0.5">{group.tagline}</p>
                    </div>
                    <span className="style-pixel px-3 py-1 text-xs font-bold text-[#111111] self-start sm:self-center">
                      {group.items.length} perks
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {group.items.map((item) => {
                      const claimed = checkedIds.includes(item.id);
                      return (
                        <Tilt3DCard key={item.id} className="h-full">
                          <button
                            type="button"
                            onClick={() => toggleClaimed(item.id, item.title)}
                            aria-pressed={claimed}
                            className={cn(
                              "w-full h-full text-left p-4 rounded-xl border-2 transition-all cursor-pointer flex items-start justify-between gap-3",
                              claimed
                                ? "bg-[#111111] text-[#F3EEE3] border-[#D9541E] shadow-[4px_4px_0_#D9541E]"
                                : "bg-[#EAE3D2]/65 text-[#111111] border-[#111111]/20 hover:border-[#D9541E] hover:bg-[#FAF6ED]"
                            )}
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <span
                                className={cn(
                                  "font-mono text-xs font-black px-2 py-1 rounded border shrink-0",
                                  claimed
                                    ? "bg-[#D9541E] text-[#111111] border-[#111111]"
                                    : "bg-[#FAF6ED] text-[#111111] border-[#111111]"
                                )}
                              >
                                {String(item.id).padStart(2, "0")}
                              </span>
                              <div className="min-w-0">
                                <p
                                  className={cn(
                                    "font-display font-bold text-sm leading-snug",
                                    claimed ? "text-[#F3EEE3]" : "text-[#111111]"
                                  )}
                                >
                                  {item.title}
                                </p>
                                <p
                                  className={cn(
                                    "text-xs mt-1 leading-relaxed",
                                    claimed ? "text-[#F3EEE3]/80" : "text-[#4E463D]"
                                  )}
                                >
                                  {item.perk}
                                </p>
                              </div>
                            </div>
                            <CheckCircle2
                              size={16}
                              className={cn(
                                "shrink-0 mt-0.5 transition-colors",
                                claimed ? "text-[#D9541E]" : "text-[#111111]/25"
                              )}
                            />
                          </button>
                        </Tilt3DCard>
                      );
                    })}
                  </div>
                </section>
              </RevealOnScroll>
            ))}
          </div>
        )}

        {/* Important Note & Takeaway */}
        <RevealOnScroll>
          <div className="mt-10 style-retro p-6 sm:p-8 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className="text-[#D9541E] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display font-bold text-base text-[#111111]">Important Note</h3>
                <p className="text-sm text-[#4E463D] mt-1 leading-relaxed">
                  Offers depend on your country, student eligibility, verification status, and current availability. Always review the official provider&apos;s terms before applying.
                </p>
              </div>
            </div>
            <div className="pt-4 border-t border-[#111111]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="font-script text-2xl font-bold text-[#D9541E]">
                Make the most of your student status before you graduate!
              </p>
              <button
                type="button"
                onClick={handleCopyThread}
                className="btn-gradient px-4 py-2 rounded-full text-xs cursor-pointer self-start sm:self-center"
              >
                {copied ? "Copied Checklist ✓" : "Copy & Share Thread"}
              </button>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}
