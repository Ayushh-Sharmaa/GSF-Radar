"use client";

import Link from "next/link";
import { Calendar, MapPin, Globe, Users } from "lucide-react";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { StatusSelector } from "@/components/ui/StatusSelector";
import { UpvoteButton } from "@/components/ui/UpvoteButton";
import { Tilt3DCard } from "@/components/ui/MotionPrimitives";
import { formatDate, cn } from "@/lib/utils";
import { Event } from "../types/Event";

export function EventCard({
  event,
  variant = "futuristic",
}: {
  event: Event;
  variant?: "futuristic" | "editorial";
}) {
  return (
    <Tilt3DCard className="h-full">
      <Link href={`/events/${event.slug}`} className="block h-full">
        <div
          className={cn(
            "p-5 h-full flex flex-col gap-4",
            variant === "futuristic" ? "style-futuristic-card" : "style-editorial-card"
          )}
        >
          {/* Type & Format badges */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">
              {event.type}
            </span>
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full border border-[#111111]/25 bg-[#EAE3D2] text-[#111111] flex items-center gap-1">
              {event.isOnline ? (
                <>
                  <Globe size={10} className="text-[#D9541E]" /> Online
                </>
              ) : (
                <>
                  <MapPin size={10} className="text-[#D9541E]" /> In-person
                </>
              )}
            </span>
          </div>

          {/* Organizer Logo + Title */}
          <div className="flex items-start gap-3">
            <ProviderLogo
              src={event.organizerLogo}
              alt={event.organizer}
              fallback={event.organizer}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <p className="font-display font-bold text-base text-[#111111] leading-snug line-clamp-2 mb-0.5">
                {event.title}
              </p>
              <p className="text-xs font-mono text-[#4E463D] truncate">{event.organizer}</p>
            </div>
          </div>

          {/* Description */}
          <p className="text-xs text-[#4E463D] leading-relaxed line-clamp-2 flex-1">
            {event.description}
          </p>

          {/* Prize */}
          {event.prize && (
            <div className="px-3 py-2 rounded-xl bg-[#D9541E]/12 border border-[#D9541E]/40">
              <p className="text-xs font-bold text-[#111111] line-clamp-2">🏆 {event.prize}</p>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-[#111111]/12 gap-2">
            <div className="flex flex-col gap-0.5 text-xs text-[#4E463D]">
              <span className="flex items-center gap-1 font-medium text-[#111111]">
                <Calendar size={11} className="text-[#D9541E]" />
                Deadline: {formatDate(event.registrationDeadline)}
              </span>
              {event.registered && (
                <span className="flex items-center gap-1 text-[10px]">
                  <Users size={10} className="text-[#D9541E]" /> {(event.registered / 1000).toFixed(0)}k+ participating
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <UpvoteButton slug={`event:${event.slug}`} label={event.title} size="sm" />
              <StatusSelector id={event.id} />
            </div>
          </div>
        </div>
      </Link>
    </Tilt3DCard>
  );
}
