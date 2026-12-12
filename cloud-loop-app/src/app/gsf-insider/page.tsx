"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ArrowBigUp,
  ArrowRight,
  Bookmark,
  Pin,
  Sparkles,
  Share2,
  Flame,
  Clock,
  BadgeCheck,
} from "lucide-react";
import {
  insiderThreads,
  THREAD_CATEGORIES,
  type ThreadCategory,
} from "@/features/insider/data/threads";
import { useInsiderStringArray } from "@/features/insider/hooks/useInsiderStorage";
import { useAuth } from "@/components/providers/AuthProvider";
import { RevealOnScroll } from "@/components/ui/MotionPrimitives";
import { useToast } from "@/components/common/Toast";
import { cn } from "@/lib/utils";

const EMPTY_STRING_ARRAY: string[] = [];

export default function GsfInsiderFeedPage() {
  const router = useRouter();
  const { isSignedIn, isLoaded, getIdToken } = useAuth();
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | ThreadCategory>("All");
  const [sortBy, setSortBy] = useState<"pinned" | "latest">("pinned");
  const [upvotedSlugs, toggleUpvotedSlug] = useInsiderStringArray("gsf_insider_upvotes", EMPTY_STRING_ARRAY);
  const [savedSlugs, toggleSavedSlug] = useInsiderStringArray("gsf_insider_saved", EMPTY_STRING_ARRAY);
  const [upvoteCounts, setUpvoteCounts] = useState<Record<string, number>>({});
  const [serverUpvotedSlugs, setServerUpvotedSlugs] = useState<string[] | null>(null);

  const loadCounts = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      if (isSignedIn) {
        const token = await getIdToken();
        if (token) headers["Authorization"] = `Bearer ${token}`;
      }
      const res = await fetch("/api/insider/upvotes", { headers, cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.counts && typeof data.counts === "object") {
        setUpvoteCounts(data.counts as Record<string, number>);
      }
      if (Array.isArray(data?.userUpvotedSlugs)) {
        setServerUpvotedSlugs(data.userUpvotedSlugs as string[]);
      }
    } catch {
      // Keep local defaults if offline
    }
  }, [isSignedIn, getIdToken]);

  useEffect(() => {
    if (!isLoaded) return;
    const raf = requestAnimationFrame(() => {
      void loadCounts();
    });
    const onFocus = () => void loadCounts();
    window.addEventListener("focus", onFocus);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("focus", onFocus);
    };
  }, [isLoaded, loadCounts]);

  const toggleUpvote = async (slug: string) => {
    if (!isSignedIn) {
      showToast("Please log in to upvote threads.", "info");
      router.push("/sign-in?redirect=%2Fgsf-insider");
      return;
    }

    const currentlyUpvoted = serverUpvotedSlugs
      ? serverUpvotedSlugs.includes(slug)
      : upvotedSlugs.includes(slug);
    const nextUpvoted = !currentlyUpvoted;
    const delta = nextUpvoted ? 1 : -1;

    if (upvotedSlugs.includes(slug) !== nextUpvoted) {
      toggleUpvotedSlug(slug);
    }
    if (serverUpvotedSlugs) {
      setServerUpvotedSlugs((prev) =>
        prev
          ? nextUpvoted
            ? Array.from(new Set([...prev, slug]))
            : prev.filter((s) => s !== slug)
          : prev
      );
    }
    setUpvoteCounts((prev) => ({
      ...prev,
      [slug]: Math.max(0, (prev[slug] ?? 0) + delta),
    }));
    showToast(nextUpvoted ? "Upvoted thread!" : "Removed upvote", "success");

    try {
      const token = await getIdToken();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch("/api/insider/upvotes", {
        method: "POST",
        headers,
        body: JSON.stringify({ slug, delta }),
      });
      if (res.status === 401) {
        showToast("Please log in to upvote threads.", "info");
        router.push("/sign-in?redirect=%2Fgsf-insider");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        if (data?.counts && typeof data.counts === "object") {
          setUpvoteCounts(data.counts as Record<string, number>);
        }
        if (Array.isArray(data?.userUpvotedSlugs)) {
          setServerUpvotedSlugs(data.userUpvotedSlugs as string[]);
        }
      }
    } catch {
      // Optimistic count kept if offline
    }
  };

  const toggleSave = (slug: string) => {
    const added = toggleSavedSlug(slug);
    showToast(added ? "Saved thread to your browser" : "Removed from saved threads", "success");
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: insiderThreads.length };
    for (const thread of insiderThreads) {
      counts[thread.category] = (counts[thread.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = insiderThreads.filter((thread) => {
      if (selectedCategory !== "All" && thread.category !== selectedCategory) {
        return false;
      }
      if (q === "") return true;
      return (
        thread.title.toLowerCase().includes(q) ||
        thread.flair.toLowerCase().includes(q) ||
        thread.category.toLowerCase().includes(q) ||
        thread.summary.toLowerCase().includes(q) ||
        thread.tags.some((t) => t.toLowerCase().includes(q)) ||
        thread.authorHandle.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const countDiff = (upvoteCounts[b.slug] ?? 0) - (upvoteCounts[a.slug] ?? 0);
      if (countDiff !== 0) return countDiff;
      if (sortBy === "pinned") {
        return Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
      }
      return 0;
    });
  }, [search, selectedCategory, sortBy, upvoteCounts]);

  return (
    <div className="min-h-screen bg-[#F3EEE3] style-swiss text-[#111111] pt-24 pb-16">
      <div className="container-narrow max-w-4xl">
        {/* Subreddit-style Masthead */}
        <div className="mb-8 style-victorian p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="style-graffiti text-[11px] font-mono px-3 py-1 uppercase inline-flex items-center gap-1.5">
                  <Sparkles size={12} /> r/GSFInsider
                </span>
                <span className="style-pixel px-3 py-1 text-xs font-bold text-[#111111]">
                  {insiderThreads.length} Thread{insiderThreads.length !== 1 ? "s" : ""}
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-black text-[#111111] leading-tight">
                GSF Insider
              </h1>
              <p className="text-[#4E463D] text-sm mt-1">
                Community threads &amp; curated megathreads. Click any thread to open the full guide.
              </p>
            </div>

            <a
              href="https://chat.whatsapp.com/DY3qanzEo2lAOLA4laqp3F"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient px-5 py-2.5 rounded-xl text-xs inline-flex items-center justify-center gap-2 self-start sm:self-auto shrink-0"
            >
              <Share2 size={14} />
              <span>Join GSF RADAR WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Search + Sort Bar */}
        <div className="mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D9541E]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search insider threads..."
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

        {/* Clean Category Filter Pills */}
        <div className="mb-6 flex flex-wrap items-center gap-2" role="tablist" aria-label="Thread categories">
          {THREAD_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "px-3.5 py-1.5 rounded-full text-xs font-mono font-bold border-2 transition-all cursor-pointer inline-flex items-center gap-1.5",
                  active
                    ? "bg-[#111111] text-[#F3EEE3] border-[#111111] shadow-[2px_2px_0_#D9541E]"
                    : "bg-[#FAF6ED] text-[#4E463D] border-[#111111]/20 hover:border-[#D9541E] hover:text-[#111111]"
                )}
              >
                <span>{cat}</span>
                <span
                  className={cn(
                    "text-[10px] px-1.5 py-0.5 rounded-full",
                    active ? "bg-[#D9541E] text-[#111111]" : "bg-[#EAE3D2] text-[#4E463D]"
                  )}
                >
                  {categoryCounts[cat] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clean Reddit-Style Numbered Thread List */}
        {filteredThreads.length === 0 ? (
          <div className="style-editorial-card p-10 text-center">
            <p className="font-display text-lg font-bold text-[#111111] mb-1">
              {search.trim()
                ? `No threads match “${search}”`
                : `No threads in ${selectedCategory}`}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedCategory("All");
              }}
              className="btn-burnt px-4 py-2 rounded-lg text-xs cursor-pointer mt-3"
            >
              Show All Threads
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredThreads.map((thread, idx) => {
              const isUpvoted = serverUpvotedSlugs
                ? serverUpvotedSlugs.includes(thread.slug)
                : upvotedSlugs.includes(thread.slug);
              const isSaved = savedSlugs.includes(thread.slug);
              const count = upvoteCounts[thread.slug] ?? 0;

              return (
                <RevealOnScroll key={thread.slug}>
                  <article className="style-editorial-card overflow-hidden transition-all hover:border-[#D9541E]">
                    <div className="flex items-stretch">
                      {/* Left Reddit Vote + Number Column */}
                      <div className="flex flex-col items-center justify-center gap-1.5 px-3 sm:px-4 py-4 bg-[#EAE3D2]/80 border-r border-[#111111]/15 shrink-0">
                        <span className="font-mono text-[11px] font-black text-[#4E463D]">
                          #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleUpvote(thread.slug)}
                          aria-pressed={isUpvoted}
                          aria-label={`Upvote ${thread.title}`}
                          className={cn(
                            "p-1.5 rounded-lg border transition-all cursor-pointer",
                            isUpvoted
                              ? "bg-[#D9541E] text-[#111111] border-[#111111] shadow-[2px_2px_0_#111111]"
                              : "bg-[#FAF6ED] text-[#111111] border-[#111111]/25 hover:border-[#D9541E]"
                          )}
                        >
                          <ArrowBigUp size={18} className={cn(isUpvoted && "fill-[#111111]")} />
                        </button>
                        <span className="font-mono text-xs font-black text-[#111111]">
                          {count}
                        </span>
                      </div>

                      {/* Main Thread Row (Click opens full thread page) */}
                      <div className="flex-1 p-4 sm:p-5 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <Link
                          href={`/gsf-insider/${thread.slug}`}
                          className="group flex-1 min-w-0 focus:outline-none"
                        >
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#4E463D] mb-1.5">
                            {thread.pinned && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#111111] text-[#F3EEE3] font-bold uppercase text-[10px]">
                                <Pin size={10} className="text-[#D9541E]" /> Pinned
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded-full bg-[#D9541E]/15 border border-[#D9541E]/40 text-[#9B2F0C] font-bold">
                              {thread.flair}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#EAE3D2] border border-[#111111]/15 text-[#4E463D] font-bold">
                              {thread.category}
                            </span>
                            <span className="inline-flex items-center gap-1 flex-wrap">
                              Posted by <strong className="text-[#111111]">{thread.authorName}</strong>
                              <BadgeCheck size={13} className="text-[#1D9BF0] shrink-0" aria-label="Verified" />
                              <span>• {thread.publishedLabel}</span>
                            </span>
                          </div>

                          <h2 className="font-display text-lg sm:text-2xl font-black text-[#111111] group-hover:text-[#D9541E] transition-colors leading-snug">
                            {thread.title}
                          </h2>
                        </Link>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleSave(thread.slug)}
                            aria-pressed={isSaved}
                            aria-label="Save thread"
                            className={cn(
                              "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono font-bold border cursor-pointer transition-colors",
                              isSaved
                                ? "bg-[#111111] text-[#F3EEE3] border-[#D9541E]"
                                : "bg-[#FAF6ED] text-[#111111] border-[#111111]/20 hover:border-[#111111]"
                            )}
                          >
                            <Bookmark size={13} className={cn(isSaved && "fill-[#D9541E] text-[#D9541E]")} />
                            <span className="hidden sm:inline">{isSaved ? "Saved" : "Save"}</span>
                          </button>

                          <Link
                            href={`/gsf-insider/${thread.slug}`}
                            className="btn-burnt px-4 py-2 rounded-lg text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <span>Open Thread</span>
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
    </div>
  );
}
