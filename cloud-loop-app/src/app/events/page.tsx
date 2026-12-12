"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Sparkles, ArrowRight, ExternalLink, Calendar, MapPin } from "lucide-react";
import { EventCard } from "@/features/events";
import { useOpportunities } from "@/components/providers/OpportunitiesProvider";
import { FilterGroup } from "@/components/ui/FilterGroup";
import { useUpvoteCounts } from "@/components/ui/UpvoteButton";
import { RevealOnScroll } from "@/components/ui/MotionPrimitives";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { cn, formatDate } from "@/lib/utils";

const types = ["All", "Competition", "Bootcamp", "Hackathon", "Workshop", "Expo", "Summit", "Meetup"];
const formats = ["All", "Online", "In-person"];
const ITEMS_PER_PAGE = 15;

export default function EventsPage() {
  const { events: eventList } = useOpportunities();
  const upvoteCounts = useUpvoteCounts();
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All");
  const [format, setFormat] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    return eventList
      .filter((e) => {
        const matchSearch =
          search === "" ||
          e.title.toLowerCase().includes(search.toLowerCase()) ||
          e.organizer.toLowerCase().includes(search.toLowerCase());
        const matchType = type === "All" || e.type === type;
        const matchFormat = format === "All" || (format === "Online" ? e.isOnline : !e.isOnline);
        return matchSearch && matchType && matchFormat;
      })
      .sort((a, b) => (upvoteCounts[`event:${b.slug}`] ?? 0) - (upvoteCounts[`event:${a.slug}`] ?? 0));
  }, [eventList, search, type, format, upvoteCounts]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedEvents = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  const featuredGoogleEvents = useMemo(
    () =>
      eventList.filter(
        (e) =>
          e.slug === "my-2027-make-it-happen-night" ||
          e.slug === "gemini-4-sprints" ||
          e.slug === "google-gemini-side-quest-irl"
      ),
    [eventList]
  );

  return (
    <div className="min-h-screen bg-[#F3EEE3] style-futuristic text-[#111111] pt-24 pb-16">
      <div className="container-narrow">
        <div className="mb-10 style-futuristic-card p-6 sm:p-8">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-2 block">
            Events • Competitions & Summits
          </span>
          <h1 className="font-display text-4xl md:text-5xl font-black text-[#111111] mb-3">
            Hackathons & Events
          </h1>
          <p className="text-[#4E463D] max-w-xl">
            Verified competitions, quizzes, AI bootcamps, and live student hackathons — with step-by-step participation guides.
          </p>
        </div>

        {/* Featured Google Events Spotlight */}
        {featuredGoogleEvents.length > 0 && (
          <section className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <span className="style-graffiti text-[11px] font-mono px-3 py-1 uppercase inline-flex items-center gap-1.5">
                <Sparkles size={12} /> Featured Google Events
              </span>
              <span className="text-xs font-mono text-[#4E463D]">
                My 2027 Night, Gemini 4 Sprints &amp; Gemini Side Quest IRL
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredGoogleEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="style-victorian p-5 sm:p-6 flex flex-col justify-between gap-4 border-2 border-[#111111]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <ProviderLogo src={ev.organizerLogo} alt={ev.organizer} fallback={ev.organizer} size="md" />
                        <div className="min-w-0">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#D9541E]">
                            {ev.organizer}
                          </span>
                          <h2 className="font-display text-xl font-black text-[#111111] leading-snug">
                            {ev.title}
                          </h2>
                        </div>
                      </div>
                      <span className="style-pixel px-2.5 py-0.5 text-[10px] font-bold shrink-0">
                        FEATURED
                      </span>
                    </div>
                    <p className="text-xs text-[#4E463D] leading-relaxed mb-3">
                      {ev.description}
                    </p>
                    <div className="flex flex-wrap gap-3 text-[11px] font-mono text-[#111111]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={12} className="text-[#D9541E]" /> {formatDate(ev.date)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={12} className="text-[#D9541E]" /> {ev.location}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[#111111]/15">
                    <Link
                      href={`/events/${ev.slug}`}
                      className="btn-burnt px-4 py-2 rounded-lg text-xs inline-flex items-center gap-1.5"
                    >
                      <span>View Full Guide</span>
                      <ArrowRight size={13} />
                    </Link>
                    {ev.slug === "my-2027-make-it-happen-night" ? (
                      <Link
                        href="/events/my-2027-make-it-happen-night#my2027-registration-form"
                        className="btn-gradient px-4 py-2 rounded-lg text-xs inline-flex items-center gap-1.5"
                      >
                        <span>Register Now</span>
                        <ArrowRight size={13} />
                      </Link>
                    ) : (
                      <a
                        href={ev.applyUrl || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-gradient px-4 py-2 rounded-lg text-xs inline-flex items-center gap-1.5"
                      >
                        <span>Apply / RSVP</span>
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="mb-8 flex flex-col gap-4">
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D9541E]" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search events or organizers..."
              aria-label="Search events"
              className="w-full pl-11 pr-4 py-3 style-clay text-[#111111] placeholder:text-[#4E463D]/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#D9541E]"
            />
          </div>
          <div className="flex flex-col gap-3">
            <FilterGroup
              label="Type"
              options={types}
              value={type}
              onChange={(v) => {
                setType(v);
                setCurrentPage(1);
              }}
            />
            <FilterGroup
              label="Format"
              options={formats}
              value={format}
              onChange={(v) => {
                setFormat(v);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        <div className="flex justify-between items-center mb-6">
          <p className="text-sm font-mono text-[#4E463D]">
            Showing {filtered.length > 0 ? (safePage - 1) * ITEMS_PER_PAGE + 1 : 0}–
            {Math.min(safePage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} event{filtered.length !== 1 ? "s" : ""}
          </p>
          {totalPages > 1 && (
            <p className="text-xs font-mono text-[#4E463D] font-bold">Page {safePage} of {totalPages}</p>
          )}
        </div>

        {paginatedEvents.length === 0 ? (
          <div className="card-base p-12 text-center">
            <p className="font-display text-lg font-bold text-[#111111] mb-2">No events match your filters</p>
            <p className="text-sm text-[#4E463D]">Try clearing your search or selecting another event type.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedEvents.map((event, i) => (
              <RevealOnScroll key={event.id} delay={Math.min(i * 0.04, 0.2)}>
                <EventCard event={event} />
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
