"use client";

import { notFound } from "next/navigation";
import Link from "next/link";
import { useState, useEffect, use } from "react";
import {
  ExternalLink, MapPin, Calendar, Bookmark, ArrowLeft, Users
} from "lucide-react";
import { events } from "@/features/events";
import { EventCard } from "@/features/events/components/EventCard";
import { StatusSelector } from "@/components/ui/StatusSelector";
import { useToast } from "@/components/common/Toast";
import { useAuth } from "@clerk/nextjs";
import { useOpportunities } from "@/components/providers/OpportunitiesProvider";
import { cn, formatDate } from "@/lib/utils";

export default function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { getEventBySlug, events: liveEvents } = useOpportunities();
  const event = getEventBySlug(slug) || events.find((e) => e.slug === slug || e.id === slug);
  const { isSignedIn } = useAuth();
  const { showToast } = useToast();
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    if (!event) return;
    const id = requestAnimationFrame(() => {
      setIsBookmarked(localStorage.getItem(`bookmarked_${event.id}`) === "true");
    });
    return () => cancelAnimationFrame(id);
  }, [event]);

  if (!event) notFound();

  const related = (liveEvents.length > 0 ? liveEvents : events)
    .filter((e) => e.id !== event.id && (e.organizer === event.organizer || e.type === event.type))
    .slice(0, 2);

  const handleBookmark = async () => {
    const next = !isBookmarked;
    localStorage.setItem(`bookmarked_${event.id}`, next ? "true" : "false");
    setIsBookmarked(next);
    showToast(next ? `Bookmarked ${event.title}` : "Removed from bookmarks", "success");

    if (isSignedIn) {
      try {
        await fetch("/api/opportunities/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ opportunityId: event.id, bookmarked: next }),
        });
      } catch {
        // saved locally
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="bg-[#EAE3D2] border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>
          <div className="flex items-start gap-4 sm:gap-5 mb-6">
            <div className="shrink-0 w-16 h-16 rounded-2xl bg-[#111111] border-2 border-[#D9541E] flex items-center justify-center font-display font-bold text-2xl text-[#F3EEE3]">
              {event.organizer[0]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wide px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">
                  {event.type}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#D9541E]/15 text-[#111111] border border-[#D9541E]/40">
                  {event.isOnline ? "Online" : "In-Person"}
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111] leading-tight">
                {event.title}
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">organized by {event.organizer}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-sm text-[#4E463D] mb-8">
            <span className="flex items-center gap-1.5"><Calendar size={14} className="text-[#D9541E]" /> Date: {formatDate(event.date)}</span>
            <span className="flex items-center gap-1.5"><MapPin size={14} className="text-[#D9541E]" /> {event.location}</span>
            {event.registered && (
              <span className="flex items-center gap-1.5"><Users size={14} className="text-[#D9541E]" /> {event.registered.toLocaleString()} registered</span>
            )}
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href={event.applyUrl || "https://www.google.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Register Now <ExternalLink size={15} />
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
              aria-label={isBookmarked ? "Remove event bookmark" : "Bookmark this event"}
            >
              <Bookmark size={16} className={isBookmarked ? "fill-[#D9541E]" : ""} />
            </button>
            <StatusSelector id={event.id} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            <div className="card-base p-6">
              <h2 className="font-display text-xl font-bold text-[#111111] mb-3 pb-2 border-b border-[#111111]/12">
                Event Description
              </h2>
              <p className="text-[#4E463D] leading-relaxed">{event.description}</p>
            </div>
            {event.prize && (
              <div className="card-base p-6 border-2 border-[#D9541E]">
                <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
                  🏆 Prizes & Rewards
                </h2>
                <p className="text-sm font-bold text-[#D9541E] leading-relaxed">{event.prize}</p>
              </div>
            )}
            <div className="card-base p-6">
              <h2 className="font-display text-xl font-bold text-[#111111] mb-3 pb-2 border-b border-[#111111]/12">
                Tags
              </h2>
              <div className="flex flex-wrap gap-2">
                {event.tags.map((tag) => (
                  <span key={tag} className="text-xs px-3 py-1.5 rounded-full bg-[#EAE3D2] text-[#111111] font-semibold">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div className="card-base p-5 space-y-4">
              <h3 className="font-display font-bold text-base text-[#111111]">Event Info</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Type</span>
                  <span className="font-bold text-[#111111]">{event.type}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Location</span>
                  <span className="font-bold text-[#111111]">{event.isOnline ? "Online" : "In-Person"}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Registration Deadline</span>
                  <span className="font-bold text-[#111111]">{event.registrationDeadline}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-14 pt-10 border-t border-[#111111]/15">
            <h2 className="font-display text-2xl font-bold text-[#111111] mb-6">Related Events</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {related.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
