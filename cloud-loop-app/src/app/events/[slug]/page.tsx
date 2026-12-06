"use client";

import { notFound } from "next/navigation";
import Link from "next/link";
import { useState, useEffect, use } from "react";
import {
  ExternalLink, MapPin, Calendar, Bookmark, ArrowLeft, Users,
  CheckCircle2, Copy, Check, Video, Trophy, Sparkles, Clock
} from "lucide-react";
import { events } from "@/features/events";
import { EventCard } from "@/features/events/components/EventCard";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { StatusSelector } from "@/components/ui/StatusSelector";
import { RevealOnScroll } from "@/components/ui/MotionPrimitives";
import { useToast } from "@/components/common/Toast";
import { useAuth } from "@clerk/nextjs";
import { useOpportunities } from "@/components/providers/OpportunitiesProvider";
import { cn, formatDate } from "@/lib/utils";
import type { Event } from "@/features/events/types/Event";

function EventActionBar({ event }: { event: Event }) {
  const { isSignedIn } = useAuth();
  const { showToast } = useToast();
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setIsBookmarked(localStorage.getItem(`bookmarked_${event.id}`) === "true");
    });
    return () => cancelAnimationFrame(id);
  }, [event.id]);

  const handleBookmark = async () => {
    const next = !isBookmarked;
    localStorage.setItem(`bookmarked_${event.id}`, next ? "true" : "false");
    setIsBookmarked(next);
    window.dispatchEvent(new Event("status-changed"));
    showToast(next ? `Bookmarked ${event.title}` : "Removed from bookmarks", "success");

    if (isSignedIn) {
      try {
        await fetch("/api/opportunities/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ opportunityId: event.id, bookmarked: next }),
        });
      } catch {
        // local persistence saved
      }
    }
  };

  return (
    <div className="flex flex-wrap gap-3 items-center">
      <a
        href={event.applyUrl || "#"}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-gradient px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
      >
        Participate / Register <ExternalLink size={15} />
      </a>
      <button
        type="button"
        onClick={handleBookmark}
        className={cn(
          "px-5 py-3 rounded-full border-2 transition-all cursor-pointer min-h-[44px] inline-flex items-center gap-2 text-sm font-bold",
          isBookmarked
            ? "bg-[#D9541E]/15 border-[#D9541E] text-[#111111]"
            : "border-[#111111] bg-[#FAF6ED] text-[#111111] hover:border-[#D9541E]"
        )}
        aria-label={isBookmarked ? "Remove event bookmark" : "Bookmark this event"}
      >
        <Bookmark size={15} className={isBookmarked ? "fill-[#D9541E] text-[#D9541E]" : ""} />
        <span>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
      </button>
      <StatusSelector id={event.id} />
    </div>
  );
}

// ─────────────────────────────────────────
// 1. Google Gemini Side Quest IRL Page
// ─────────────────────────────────────────

function GeminiSideQuestPage({ event }: { event: Event }) {
  const { showToast } = useToast();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const ambassadorFields = [
    { label: "How Did You Hear About This?", value: "Google Student Ambassador" },
    { label: "Ambassador Name", value: "Ayush Sharma" },
    { label: "Ambassador Email", value: "ayushsharma27127@gmail.com" },
    { label: "Ambassador GID", value: "436" },
  ];

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(label);
      showToast(`Copied "${value}"`, "success");
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      showToast("Clipboard blocked. Copy manually.", "error");
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt="Google" fallback="Google" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase">
                  LIVE NOW
                </span>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3] uppercase">
                  {event.type}
                </span>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#EAE3D2] text-[#111111] border border-[#111111]/20">
                  Deadline: 15 December 2026
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
                Google Gemini Side Quest IRL
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">
                Answer just 5 questions with Gemini and stand a chance to win Google Pixel prizes &amp; an IIT Bombay sponsored trip!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href="https://goo.gle/sidequest"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Step 1: Take the Quiz <ExternalLink size={15} />
            </a>
            <a
              href="https://goo.gle/sidequest-form"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-burnt px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Step 2: Submission Form <ExternalLink size={15} />
            </a>
            <a
              href="https://www.youtube.com/shorts/vEDou7XaIq0"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-full border-2 border-[#111111] bg-[#FAF6ED] text-sm font-bold text-[#111111] hover:border-[#D9541E] inline-flex items-center gap-2 min-h-[44px]"
            >
              <Video size={15} className="text-[#D9541E]" /> Watch Video Short
            </a>
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <RevealOnScroll>
          <div className="style-popart p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-4 flex items-center gap-2">
              <Trophy size={20} className="text-[#D9541E]" /> Rewards Up For Grabs
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                "Google Pixel 11",
                "Google Pixel Watch",
                "Google Pixel Buds",
                "Premium Projector",
                "Exclusive Google Bags",
                "Fully Sponsored Trip to IIT Bombay",
              ].map((reward) => (
                <div key={reward} className="p-3.5 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] text-xs font-bold text-[#111111] flex items-center gap-2">
                  <Sparkles size={14} className="text-[#D9541E] shrink-0" />
                  <span>{reward}</span>
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="style-retro p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              Important: Use These Ambassador Referral Details
            </h2>
            <p className="text-sm text-[#4E463D] mb-5">
              Click any field below to copy it accurately when filling out Step 2 (<code className="font-mono text-[#D9541E]">goo.gle/sidequest-form</code>).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ambassadorFields.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleCopy(item.label, item.value)}
                  className="text-left p-4 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] hover:border-[#D9541E] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#4E463D]">
                      {item.label}
                    </p>
                    <p className="font-mono font-bold text-sm text-[#111111] truncate mt-0.5">
                      {item.value}
                    </p>
                  </div>
                  <span className="shrink-0 p-2 rounded-lg bg-[#EAE3D2] border border-[#111111]/20 text-[#111111]">
                    {copiedKey === item.label ? <Check size={14} className="text-[#D9541E]" /> : <Copy size={14} />}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="style-editorial-card p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#111111]">How to Participate</h2>
            <ol className="space-y-3 text-sm text-[#4E463D]">
              <li className="flex items-start gap-3">
                <span className="style-pixel px-2 py-0.5 text-xs font-bold text-[#111111]">1</span>
                <span>Take the interactive 5-question Gemini Side Quest quiz at <strong className="text-[#111111]">goo.gle/sidequest</strong>.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="style-pixel px-2 py-0.5 text-xs font-bold text-[#111111]">2</span>
                <span>Complete the submission form at <strong className="text-[#111111]">goo.gle/sidequest-form</strong> using the Google Student Ambassador details above (Name: Ayush Sharma, GID: 436) before <strong className="text-[#D9541E]">15 December 2026</strong>.</span>
              </li>
            </ol>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="https://tinyurl.com/Side-Quest-Guide"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-burnt px-5 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5"
              >
                Complete Participation Guide <ExternalLink size={13} />
              </a>
              <a
                href="https://getquesting.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] text-xs font-bold text-[#111111] hover:border-[#D9541E] inline-flex items-center gap-1.5"
              >
                Official Website (getquesting.com) <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 2. Tata Crucible Campus Quiz 2026 Page
// ─────────────────────────────────────────

function TataCruciblePage({ event }: { event: Event }) {
  const quizUrl =
    "https://unstop.com/quiz/crp-tata-crucible-campus-quiz-2026-tata-crucible-quiz-2026-2027-tata-group-1772214?lb=bGNUlU8x&utm_medium=Share&utm_source=quizzes&utm_campaign=Ayushsha2443";

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt="Tata Group" fallback="Tata" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase">COLLEGE STUDENTS ONLY</span>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3] uppercase">
                  5-Minute Quiz
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
                Tata Crucible Campus Quiz 2026
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">by Tata Group • Hosted on Unstop</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href={quizUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Take the 5-Minute Quiz on Unstop <ExternalLink size={15} />
            </a>
            <EventActionBar event={event} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <RevealOnScroll>
          <div className="style-victorian p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-4 flex items-center gap-2">
              <Trophy size={20} className="text-[#D9541E]" /> Prizes & Opportunities
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { title: "₹2.5 Lakh Cash Prize", sub: "Grand championship cash rewards" },
                { title: "Tata Internships", sub: "Internship opportunities with Tata Group" },
                { title: "Brand Vouchers", sub: "Taj, Starbucks & BigBasket gift vouchers" },
                { title: "Official Certificates", sub: "Verified national quiz participation certificates" },
              ].map((p) => (
                <div key={p.title} className="p-4 rounded-xl border border-[#111111]/20 bg-[#EAE3D2]">
                  <p className="font-display font-bold text-sm text-[#111111]">{p.title}</p>
                  <p className="text-xs text-[#4E463D] mt-1">{p.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 3. AWS Student AI Bootcamp Page
// ─────────────────────────────────────────

function AWSAIBootcampPage({ event }: { event: Event }) {
  const stages = [
    {
      stage: "Webinar 1 — Unlocking the Power of Generative AI",
      window: "17 Nov 2026 • 06:00 PM – 06:15 PM IST",
      desc: "Explore how Generative AI models create content, power smart apps, and turn ideas into practical cloud solutions.",
      round: "Leaderboard Round 1 (Quiz Results Window: 27 Nov – 20 Dec 2026)",
    },
    {
      stage: "Webinar 2 — Build Faster with AI: Spec-Driven Development Using Kiro",
      window: "27 Nov 2026 • 06:00 PM – 06:15 PM IST",
      desc: "Learn how Kiro converts ideas into structured requirements, designs, and implementation tasks to accelerate development.",
      round: "Leaderboard Round 2 (11 Dec 2026 • 04:00 PM – 05:00 PM IST)",
    },
    {
      stage: "Webinar 3 — Build Your Own AI Assistant: RAG with Amazon Bedrock Knowledge Bases",
      window: "11 Dec 2026 • 06:00 PM – 06:15 PM IST",
      desc: "Connect foundation models with your own datasets using Retrieval-Augmented Generation (RAG) and Amazon Bedrock Knowledge Bases.",
      round: "Leaderboard Round 3 (18 Dec 2026 • 04:00 PM – 05:00 PM IST)",
    },
    {
      stage: "Webinar 4 — Beyond Chatbots: Tool-Using AI Agents with Strands Agents & MCP",
      window: "18 Dec 2026 • 06:00 PM – 06:15 PM IST",
      desc: "Build autonomous AI agents using Strands Agents and Model Context Protocol (MCP) to interact with tools and external systems.",
      round: "Leaderboard Round 4 Quiz Unlock after session",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-futuristic border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt="AWS" fallback="AWS" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase">WIN APPLE AIRPODS + AWS SWAG</span>
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">
                  Individual • Online
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
                Student AI Bootcamp – Sponsored by AWS
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">
                4-Part Live Series • Open to India college students aged 18+
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href="https://tinyurl.com/4kny395f"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Step 1: Verify Student Status (AWS Builder Center) <ExternalLink size={15} />
            </a>
            <a
              href="https://tinyurl.com/ydmmpfpf"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-burnt px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Step 2: Register on Unstop <ExternalLink size={15} />
            </a>
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <RevealOnScroll>
          <div className="style-popart p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-3 flex items-center gap-2">
              <Trophy size={20} className="text-[#D9541E]" /> Rewards &amp; Registration (Takes 2 Minutes)
            </h2>
            <p className="text-sm text-[#4E463D] mb-4 leading-relaxed">
              Solve the AWS AI Quiz for a chance to win <strong className="text-[#111111]">Apple AirPods + Premium AWS Swag</strong>, plus <strong className="text-[#D9541E]">Amazon Gift Cards for 100 quiz winners</strong>.
            </p>
            <ol className="space-y-2 text-sm text-[#111111]">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-[#D9541E] shrink-0" />
                <span><strong>Step 1:</strong> Verify your student status on AWS Builder Center (<code className="font-mono text-[#D9541E]">tinyurl.com/4kny395f</code>).</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-[#D9541E] shrink-0" />
                <span><strong>Step 2:</strong> Complete your registration on Unstop (<code className="font-mono text-[#D9541E]">tinyurl.com/ydmmpfpf</code>).</span>
              </li>
            </ol>
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="style-futuristic-card p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-6 flex items-center gap-2">
              <Clock size={20} className="text-[#D9541E]" /> Stages &amp; Timelines
            </h2>
            <div className="space-y-5">
              {stages.map((item, idx) => (
                <div key={item.stage} className="p-5 rounded-xl border-2 border-[#111111]/20 bg-[#EAE3D2]/60 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="style-pixel px-2.5 py-0.5 text-xs font-bold text-[#111111]">
                      STAGE {idx + 1}
                    </span>
                    <span className="text-xs font-mono font-bold text-[#D9541E]">
                      {item.window}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#111111]">{item.stage}</h3>
                  <p className="text-xs text-[#4E463D] leading-relaxed">{item.desc}</p>
                  <p className="text-xs font-mono font-semibold text-[#111111] pt-1 border-t border-[#111111]/10">
                    🏆 {item.round}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// Route Entry Point
// ─────────────────────────────────────────

export default function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { getEventBySlug, events: liveEvents } = useOpportunities();
  const event = getEventBySlug(slug) || events.find((e) => e.slug === slug || e.id === slug);

  if (!event) notFound();

  if (slug === "google-gemini-side-quest-irl") {
    return <GeminiSideQuestPage event={event} />;
  }

  if (slug === "tata-crucible-campus-quiz-2026") {
    return <TataCruciblePage event={event} />;
  }

  if (slug === "aws-student-ai-bootcamp-2026") {
    return <AWSAIBootcampPage event={event} />;
  }

  const related = (liveEvents.length > 0 ? liveEvents : events)
    .filter((e) => e.id !== event.id)
    .slice(0, 2);

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="bg-[#EAE3D2] border-b-2 border-[#111111] py-12 px-4">
        <div className="container-narrow">
          <Link href="/events" className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#4E463D] hover:text-[#D9541E] mb-6 transition-colors">
            <ArrowLeft size={14} /> Back to Events
          </Link>
          <div className="flex items-start gap-4 sm:gap-5 mb-6">
            <ProviderLogo src={event.organizerLogo} alt={event.organizer} fallback={event.organizer} size="lg" />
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
            <span className="flex items-center gap-1.5"><Calendar size={14} className="text-[#D9541E]" /> Deadline: {formatDate(event.registrationDeadline)}</span>
            <span className="flex items-center gap-1.5"><MapPin size={14} className="text-[#D9541E]" /> {event.location}</span>
            {event.registered && (
              <span className="flex items-center gap-1.5"><Users size={14} className="text-[#D9541E]" /> {event.registered.toLocaleString()}+ registered</span>
            )}
          </div>

          <EventActionBar event={event} />
        </div>
      </div>

      <div className="container-narrow py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            <div className="style-editorial-card p-6">
              <h2 className="font-display text-xl font-bold text-[#111111] mb-3 pb-2 border-b border-[#111111]/12">
                Event Description
              </h2>
              <p className="text-[#4E463D] leading-relaxed">{event.description}</p>
            </div>
            {event.prize && (
              <div className="style-victorian p-6">
                <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
                  🏆 Prizes &amp; Rewards
                </h2>
                <p className="text-sm font-bold text-[#D9541E] leading-relaxed">{event.prize}</p>
              </div>
            )}
            <div className="style-minimal p-6">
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
            <div className="style-futuristic-card p-5 space-y-4">
              <h3 className="font-display font-bold text-base text-[#111111]">Event Info</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Type</span>
                  <span className="font-bold text-[#111111]">{event.type}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Location</span>
                  <span className="font-bold text-[#111111]">{event.location}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#4E463D]">Deadline</span>
                  <span className="font-bold text-[#111111]">{formatDate(event.registrationDeadline)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-14 pt-10 border-t border-[#111111]/15">
            <h2 className="font-display text-2xl font-bold text-[#111111] mb-6">More Active Events</h2>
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
