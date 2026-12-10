"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Copy,
  Check,
  Sparkles,
  Share2,
  ArrowLeft,
  ArrowBigUp,
  Bookmark,
  Pin,
  Layers,
  ExternalLink,
  BadgeCheck,
} from "lucide-react";
import type { InsiderThread } from "@/features/insider/data/threads";
import { articleThreadContents } from "@/features/insider/data/articleThreads";
import { useInsiderStringArray } from "@/features/insider/hooks/useInsiderStorage";
import { useAuth } from "@/components/providers/AuthProvider";
import { RevealOnScroll } from "@/components/ui/MotionPrimitives";
import { useToast } from "@/components/common/Toast";
import { cn } from "@/lib/utils";

const EMPTY_SLUGS: string[] = [];

function renderItemLine(line: string) {
  const urlMatch = line.match(/(https?:\/\/[^\s]+)/);
  if (urlMatch) {
    const url = urlMatch[1];
    const prefix = line.slice(0, urlMatch.index).trim();
    return (
      <span className="flex flex-wrap items-center justify-between gap-2 w-full">
        <span>{prefix}</span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-mono font-bold text-[#D9541E] hover:underline inline-flex items-center gap-1"
        >
          Visit <ExternalLink size={11} />
        </a>
      </span>
    );
  }

  const emailMatch = line.match(/([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/);
  if (emailMatch) {
    const email = emailMatch[1];
    const idx = line.indexOf(email);
    const before = line.slice(0, idx);
    const after = line.slice(idx + email.length);
    return (
      <span>
        {before}
        <a href={`mailto:${email}`} className="text-[#D9541E] font-mono font-bold hover:underline">
          {email}
        </a>
        {after}
      </span>
    );
  }

  return <span>{line}</span>;
}

export function ArticleThreadView({ thread }: { thread: InsiderThread }) {
  const router = useRouter();
  const { isSignedIn, getIdToken } = useAuth();
  const { showToast } = useToast();
  const content = articleThreadContents[thread.slug];

  const [upvotedSlugs, toggleUpvotedSlug] = useInsiderStringArray("gsf_insider_upvotes", EMPTY_SLUGS);
  const [savedSlugs, toggleSavedSlug] = useInsiderStringArray("gsf_insider_saved", EMPTY_SLUGS);
  const [search, setSearch] = useState("");
  const [copiedThread, setCopiedThread] = useState(false);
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

  const isUpvoted = upvotedSlugs.includes(thread.slug);
  const isSaved = savedSlugs.includes(thread.slug);

  const filteredSections = useMemo(() => {
    if (!content) return [];
    const q = search.trim().toLowerCase();
    if (!q) return content.sections;
    return content.sections
      .map((sec) => ({
        ...sec,
        items: sec.items.filter(
          (item) =>
            item.toLowerCase().includes(q) || sec.heading.toLowerCase().includes(q)
        ),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [content, search]);

  const fullCopyText = useMemo(() => {
    if (!content) return thread.title;
    return [
      `★ ${thread.title.toUpperCase()}`,
      "",
      thread.summary,
      "",
      ...content.sections.flatMap((s) => [
        `◆ ${s.heading.toUpperCase()}`,
        ...s.items,
        "",
      ]),
      ...(content.footerNote ? [content.footerNote, ""] : []),
      "→ Curated by GSF RADAR — For more, check https://gsf-radar.vercel.app/",
    ].join("\n");
  }, [content, thread]);

  const toggleUpvote = async () => {
    if (!isSignedIn) {
      showToast("Please log in to upvote threads.", "info");
      router.push(`/sign-in?redirect=${encodeURIComponent(`/gsf-insider/${thread.slug}`)}`);
      return;
    }
    const added = toggleUpvotedSlug(thread.slug);
    const delta = added ? 1 : -1;
    setUpvoteCount((c) => Math.max(0, c + delta));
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

  const toggleBookmark = () => {
    const nextSaved = toggleSavedSlug(thread.slug);
    showToast(
      nextSaved ? "Saved thread to your bookmarks." : "Removed thread from bookmarks.",
      nextSaved ? "success" : "info"
    );
  };

  const handleCopyFullThread = async () => {
    try {
      await navigator.clipboard.writeText(fullCopyText);
      setCopiedThread(true);
      showToast("Copied full thread!", "success");
      setTimeout(() => setCopiedThread(false), 2000);
    } catch {
      showToast("Clipboard blocked. Copy manually.", "error");
    }
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: thread.title, text: thread.summary, url });
      } else if (url) {
        await navigator.clipboard.writeText(url);
        showToast("Thread link copied!", "success");
      }
    } catch {
      // ignore cancel
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-24 pb-16">
      <div className="container-narrow space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/gsf-insider"
            className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] transition-colors"
          >
            <ArrowLeft size={14} /> Back to GSF Insider Feed
          </Link>
          <span className="text-[11px] font-mono text-[#4E463D]">
            {thread.threadNumber} • {thread.publishedLabel}
          </span>
        </div>

        {/* Thread Header */}
        <div className="style-futuristic-card p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {thread.pinned && (
              <span className="style-graffiti text-[10px] font-mono px-2.5 py-0.5 uppercase inline-flex items-center gap-1">
                <Pin size={10} /> Pinned
              </span>
            )}
            <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3] uppercase">
              {thread.flair}
            </span>
            <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#EAE3D2] text-[#111111] border border-[#111111]/20 inline-flex items-center gap-1">
              <Sparkles size={11} className="text-[#D9541E]" /> {thread.itemCountLabel}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#111111] leading-tight mb-3">
            {thread.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#4E463D] mb-4">
            <span className="inline-flex items-center gap-1">
              Posted by <strong className="text-[#111111]">{thread.authorName}</strong>
              <BadgeCheck size={14} className="text-[#1D9BF0] shrink-0" aria-label="Verified" />
            </span>
            <span>•</span>
            <span>{thread.publishedLabel}</span>
            <span>•</span>
            <span>{thread.readTime}</span>
          </div>

          <p className="text-sm sm:text-base text-[#4E463D] leading-relaxed max-w-3xl mb-6">
            {thread.summary}
          </p>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#111111]/15">
            <button
              type="button"
              onClick={toggleUpvote}
              className={cn(
                "px-4 py-2.5 rounded-xl border-2 text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors",
                isUpvoted
                  ? "bg-[#111111] text-[#F3EEE3] border-[#D9541E]"
                  : "bg-[#FAF6ED] text-[#111111] border-[#111111] hover:border-[#D9541E]"
              )}
            >
              <ArrowBigUp size={15} className={isUpvoted ? "fill-[#D9541E] text-[#D9541E]" : ""} />
              <span>{isUpvoted ? "Upvoted" : "Upvote"}</span>
              <span className="font-mono px-1.5 py-0.5 rounded bg-[#D9541E]/15 text-[#D9541E]">
                {upvoteCount}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleBookmark}
              className={cn(
                "px-4 py-2.5 rounded-xl border-2 text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors",
                isSaved
                  ? "bg-[#111111] text-[#F3EEE3] border-[#D9541E]"
                  : "bg-[#FAF6ED] text-[#111111] border-[#111111] hover:border-[#D9541E]"
              )}
            >
              <Bookmark size={14} className={isSaved ? "fill-[#D9541E] text-[#D9541E]" : ""} />
              <span>{isSaved ? "Saved" : "Save"}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyFullThread}
              className="btn-gradient px-5 py-2.5 rounded-xl text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              {copiedThread ? <Check size={14} /> : <Copy size={14} />}
              {copiedThread ? "Copied Thread!" : "Copy Full Thread"}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="px-4 py-2.5 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] hover:border-[#D9541E] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Share2 size={14} /> Share
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="style-retro p-4">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4E463D]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search inside ${thread.title}...`}
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FAF6ED] border-2 border-[#111111]/20 text-sm text-[#111111] placeholder:text-[#4E463D]/60 focus:outline-none focus:border-[#D9541E]"
            />
          </div>
        </div>

        {/* Sections */}
        {filteredSections.length === 0 ? (
          <div className="style-editorial-card p-10 text-center">
            <p className="font-display font-bold text-[#111111]">No matching items found</p>
            <p className="text-xs text-[#4E463D] mt-1">Clear your search filter to view the full thread.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredSections.map((sec, idx) => (
              <RevealOnScroll key={sec.heading} delay={Math.min(idx * 0.04, 0.2)}>
                <section className="style-editorial-card p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-[#111111]/15">
                    <h2 className="font-display text-lg sm:text-xl font-black text-[#111111] flex items-center gap-2.5">
                      <Layers size={18} className="text-[#D9541E] shrink-0" />
                      <span>{sec.heading}</span>
                    </h2>
                    <span className="style-pixel px-2.5 py-0.5 text-[11px] font-bold text-[#111111]">
                      {sec.items.length}
                    </span>
                  </div>
                  <ul className="space-y-2.5">
                    {sec.items.map((item, i) => (
                      <li
                        key={`${sec.heading}-${i}`}
                        className="p-3 rounded-xl bg-[#FAF6ED] border border-[#111111]/15 text-sm text-[#111111] leading-relaxed flex items-start gap-2.5"
                      >
                        <span className="text-[#D9541E] font-mono font-bold mt-0.5 shrink-0">◆</span>
                        <div className="min-w-0 flex-1">{renderItemLine(item)}</div>
                      </li>
                    ))}
                  </ul>
                </section>
              </RevealOnScroll>
            ))}
          </div>
        )}

        {content?.footerNote && (
          <div className="p-5 rounded-xl border-2 border-[#111111] bg-[#EAE3D2] text-sm text-[#111111] font-medium">
            {content.footerNote}
          </div>
        )}
      </div>
    </div>
  );
}
