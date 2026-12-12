"use client";

import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { programs, ProgramCard } from "@/features/programs";
import { formatDate, getStatusColor, getDifficultyColor, cn } from "@/lib/utils";
import {
  ExternalLink, Clock, Users, Calendar, CheckCircle2,
  Gift, Globe, Copy, Check, X, BookOpen, Zap, AlertCircle, Bookmark,
  Smartphone, Tablet, Headphones, FileText, Star, ShoppingBag,
  ShieldAlert, Compass, Terminal, Award, Mail, Layers, Sparkles
} from "lucide-react";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { StatusSelector, useAutoUnderReview } from "@/components/ui/StatusSelector";
import { UpvoteButton } from "@/components/ui/UpvoteButton";
import { useOpportunities } from "@/components/providers/OpportunitiesProvider";
import { RequireAuthGate } from "@/components/auth/RequireAuthGate";
import { RevealOnScroll } from "@/components/ui/MotionPrimitives";
import { useToast } from "@/components/common/Toast";
import { useState, useEffect, use } from "react";

// ─────────────────────────────────────────
// Shared Section Wrapper
// ─────────────────────────────────────────

function GuideSection({
  title,
  icon,
  children,
  variant = "editorial",
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  variant?: "editorial" | "futuristic" | "retro" | "popart" | "victorian" | "bohemian" | "minimal" | "cyberpunk";
}) {
  const variantClass = {
    editorial: "style-editorial-card",
    futuristic: "style-futuristic-card",
    retro: "style-retro",
    popart: "style-popart",
    victorian: "style-victorian",
    bohemian: "style-bohemian",
    minimal: "style-minimal",
    cyberpunk: "style-cyberpunk",
  }[variant];

  return (
    <RevealOnScroll>
      <div className={cn(variantClass, "overflow-hidden")}>
        <div className="flex items-center gap-3 px-6 py-4 border-b border-[#111111]/15 bg-[#EAE3D2]/60 text-[#111111]">
          <span className="p-1.5 rounded-lg border border-[#111111]/25 bg-[#FAF6ED] text-[#D9541E]">
            {icon}
          </span>
          <h2 className="font-display font-bold text-base sm:text-lg text-[#111111]">{title}</h2>
        </div>
        <div className="px-6 py-5 bg-[#FAF6ED]/90">{children}</div>
      </div>
    </RevealOnScroll>
  );
}

function BookmarkAndStatusControls({
  programId,
  programName,
}: {
  programId: string;
  programName: string;
}) {
  const { showToast } = useToast();
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setIsBookmarked(localStorage.getItem(`bookmarked_${programId}`) === "true");
    });
    return () => cancelAnimationFrame(id);
  }, [programId]);

  const handleBookmark = () => {
    const next = !isBookmarked;
    localStorage.setItem(`bookmarked_${programId}`, next ? "true" : "false");
    setIsBookmarked(next);
    window.dispatchEvent(new Event("status-changed"));
    showToast(next ? `Bookmarked ${programName}` : "Removed from bookmarks", "success");
  };

  return (
    <>
      <button
        type="button"
        onClick={handleBookmark}
        aria-label={isBookmarked ? "Remove bookmark" : `Bookmark ${programName}`}
        className={cn(
          "px-5 py-3 rounded-full text-sm font-bold border-2 transition-all inline-flex items-center gap-2 cursor-pointer min-h-[44px]",
          isBookmarked
            ? "bg-[#D9541E]/15 border-[#D9541E] text-[#111111]"
            : "border-[#111111] bg-[#FAF6ED] text-[#111111] hover:border-[#D9541E]"
        )}
      >
        <Bookmark size={15} className={isBookmarked ? "fill-[#D9541E] text-[#D9541E]" : ""} />
        <span>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
      </button>
      <UpvoteButton
        slug={`program:${programs.find((p) => p.id === programId)?.slug || programId}`}
        label={programName}
        size="md"
        className="rounded-full"
      />
      <StatusSelector id={programId} />
    </>
  );
}

// ─────────────────────────────────────────
// 1. Google Cloud Arcade Custom Page (#1)
// ─────────────────────────────────────────

function ArcadeFacilitatorPage({
  program,
}: {
  program: (typeof programs)[0] & { registrationForm?: string; facilitatorCode?: string };
}) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const code = program.facilitatorCode ?? "GCAF26-IN-MGG-3E2";
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      showToast("Facilitator code copied to clipboard.", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Clipboard permission blocked. Select and copy manually.", "error");
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111]">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] pt-24 pb-14 px-4 relative overflow-hidden">
        <div className="container-narrow relative z-10">
          <Link
            href="/programs"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4E463D] hover:text-[#D9541E] transition-colors mb-7"
          >
            ← Back to Programs
          </Link>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-8">
            <div className="shrink-0">
              <Image
                src="/arcade-logo.png"
                alt="Google Cloud Arcade Facilitator"
                width={100}
                height={100}
                className="rounded-full border-2 border-[#111111] shadow-[4px_4px_0_#D9541E]"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#111111] text-[#F3EEE3] uppercase tracking-wide">
                  CLOSED
                </span>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#D9541E]/15 text-[#111111] border border-[#D9541E]/40">
                  Beginner
                </span>
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-[#EAE3D2] text-[#4E463D] border border-[#111111]/15">
                  Cloud
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111] leading-tight mb-1">
                Google Cloud Arcade Facilitator Program
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">by Google</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-sm text-[#4E463D] mb-7">
            <span className="flex items-center gap-2">
              <Calendar size={14} className="text-[#D9541E]" />
              13 July 2026 at 5:00 PM IST – 14 September 2026 at 11:59 PM IST
            </span>
            <span className="flex items-center gap-2">
              <Globe size={14} className="text-[#D9541E]" />
              <a
                href="https://rsvp.withgoogle.com/events/arcade-facilitator/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#D9541E] underline underline-offset-2 transition-colors font-semibold text-[#111111]"
              >
                Official Program Website
              </a>
            </span>
          </div>

          <div className="style-graffiti inline-flex items-center gap-2.5 px-4 py-2 mb-6 text-xs font-mono uppercase">
            <span>Registrations Closed</span>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <button
              type="button"
              disabled
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-[#4E463D] bg-[#EAE3D2] border border-[#111111]/20 cursor-not-allowed min-h-[44px]"
            >
              Registration Closed <X size={14} />
            </button>
            <a
              href="https://tinyurl.com/Arcade-Progress-Report"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm min-h-[44px]"
            >
              View Progress Report <ExternalLink size={14} />
            </a>
            <BookmarkAndStatusControls programId={program.id} programName={program.name} />
          </div>

          <p className="text-[#4E463D] text-xs font-mono mt-3">
            Registrations closed on 20 July 2026. Progress Report updates daily at 6:00 PM IST.
          </p>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-6">
        <RevealOnScroll>
          <div
            role="button"
            tabIndex={0}
            onClick={handleCopy}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleCopy();
              }
            }}
            className="style-retro overflow-hidden cursor-pointer"
          >
            <div className="flex items-center gap-3 px-6 py-4 border-b-2 border-[#111111] bg-[#EAE3D2] text-[#111111]">
              <span className="p-1.5 rounded-lg border border-[#111111] bg-[#FAF6ED]">
                <Copy size={16} className="text-[#D9541E]" />
              </span>
              <h2 className="font-display font-bold text-base">Facilitator Code</h2>
            </div>
            <div className="px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#FAF6ED]">
              <div className="space-y-1">
                <p className="text-sm text-[#4E463D]">
                  Click to copy the cohort referral code to your clipboard.
                </p>
                <code className="block font-mono text-2xl font-black text-[#111111] tracking-widest mt-1">
                  GCAF26-IN-MGG-3E2
                </code>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopy();
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer min-h-[40px]",
                  copied ? "btn-gradient" : "btn-burnt"
                )}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? "Copied Successfully" : "Copy Code"}
              </button>
            </div>
          </div>
        </RevealOnScroll>

        <GuideSection icon={<Zap size={18} />} title="Welcome to GSF RADAR" variant="editorial">
          <p className="text-sm text-[#4E463D] leading-relaxed mb-5">
            GSF RADAR is your central companion for Google Cloud Arcade — uniting announcements, lab guides, progress report checkers, and community doubt resolution.
          </p>
          <div className="border-t border-[#111111]/15 pt-5">
            <h3 className="font-display font-bold text-sm text-[#111111] mb-3">
              What You&apos;ll Find Here
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#4E463D]">
              {[
                "Official Arcade announcements",
                "Monthly Games & trivia updates",
                "Skill Badges & lab guides",
                "Daily Progress Reports",
                "Tips & best practices",
                "Important reminders & deadlines",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-[#D9541E] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </GuideSection>

        <GuideSection icon={<FileText size={18} />} title="Progress Report" variant="futuristic">
          <div className="space-y-4">
            <p className="text-sm text-[#4E463D] leading-relaxed">
              Check your Google Cloud Arcade game progress and skill badge milestones. Updated daily by 6:00 PM IST.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://tinyurl.com/Arcade-Progress-Report"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gradient inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm min-h-[44px]"
              >
                Open Progress Report <ExternalLink size={13} />
              </a>
              <span className="style-pixel px-3 py-1.5 text-xs font-bold text-[#111111]">
                Updated daily • 6:00 PM IST
              </span>
            </div>
          </div>
        </GuideSection>

        <GuideSection icon={<Globe size={18} />} title="Important Resources" variant="minimal">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { name: "Subscription Form (Mandatory)", href: "https://forms.gle/2h6xCvY3sW29pw4p7", desc: "Fill this mandatory form to link your progress" },
              { name: "Arcade Website", href: "https://go.cloudskillsboost.google/arcade", desc: "Official Google Cloud Arcade portal" },
              { name: "Monthly Games", href: "https://tinyurl.com/Arcade-Monthly-Games", desc: "Access monthly games and trivia quests" },
              { name: "Skill Badges", href: "https://tinyurl.com/Arcade-Skill-Badges", desc: "Complete skill badges to earn points" },
              { name: "Credits Guide", href: "https://tinyurl.com/759-Credits", desc: "Step-by-step guide to claim free credits" },
              { name: "Master Sheet", href: "https://tinyurl.com/Arcade-Master-Sheet", desc: "All labs and badge solutions list" },
              { name: "Kick-off Deck Guide", href: "https://tinyurl.com/Arcade-Guide-2026-C1", desc: "Official kick-off deck and guidelines" },
              { name: "Ultimate Guide (A–Z)", href: "https://tinyurl.com/Ultimate-Guide-Arcade", desc: "Comprehensive A to Z guide for Arcade" },
              { name: "Monthly Roadmap", href: "https://tinyurl.com/Arcade-Roadmap", desc: "Monthly milestone tracker and updates" },
              { name: "Prize Counter Guide", href: "https://tinyurl.com/Arcade-Prize-Counter-Guide", desc: "Check rewards and swag redemption details" },
              { name: "Arcade Support", href: "mailto:arcade-facilitator@google.com", desc: "Contact official support team" },
              { name: "GSF RADAR Home", href: "/", desc: "Return to the main discovery directory" },
            ].map((resource) => (
              <a
                key={resource.name}
                href={resource.href}
                target={resource.href.startsWith("http") ? "_blank" : undefined}
                rel={resource.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="p-4 rounded-xl border-2 border-[#111111]/15 bg-[#EAE3D2] hover:border-[#D9541E] transition-all group flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-display font-bold text-sm text-[#111111] group-hover:text-[#D9541E] transition-colors">
                    {resource.name}
                  </h3>
                  <p className="text-xs text-[#4E463D] mt-1">{resource.desc}</p>
                </div>
                <div className="flex justify-end mt-3">
                  <ExternalLink size={12} className="text-[#4E463D] group-hover:text-[#D9541E] transition-colors" />
                </div>
              </a>
            ))}
          </div>
        </GuideSection>

        <GuideSection icon={<BookOpen size={18} />} title="About the Program" variant="editorial">
          <div className="space-y-4 text-sm text-[#4E463D] leading-relaxed">
            <p>
              The Google Cloud Arcade Facilitator Program is Google&apos;s official learning initiative designed for students exploring Google Cloud, AI, Machine Learning, Data Analytics, and Generative AI through hands-on labs.
            </p>
            <p>
              Participants complete Arcade Games, Skill Badges, and Quests while earning points toward official milestone rewards — supported by free cloud credits and community mentors.
            </p>
            <div className="flex items-center gap-2 mt-2 px-4 py-3 rounded-xl bg-[#D9541E]/12 border border-[#D9541E] text-[#111111] font-semibold">
              <CheckCircle2 size={16} className="text-[#D9541E] shrink-0" />
              The program is completely free to join.
            </div>
          </div>
        </GuideSection>

        <GuideSection icon={<CheckCircle2 size={18} />} title="After Registration" variant="futuristic">
          <p className="text-sm text-[#4E463D] mb-4">
            Within <span className="font-semibold text-[#111111]">24–48 hours</span>, enrolled students receive an email titled:
          </p>
          <div className="bg-[#111111] border-2 border-[#D9541E] rounded-xl p-4 mb-6 font-mono text-sm text-[#F3EEE3] leading-relaxed font-bold">
            Congratulations, you&apos;re now enrolled in the Google Cloud Arcade Facilitator Program 2026
          </div>
          <ul className="space-y-3 mb-6">
            {[
              "Read the welcome email carefully.",
              "Complete every onboarding activation step.",
              "Claim your FREE 750 Google Cloud Credits.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-[#4E463D]">
                <CheckCircle2 size={16} className="text-[#D9541E] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <a
            href="https://tinyurl.com/759-Credits"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-burnt inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm min-h-[44px]"
          >
            Claim 750 Credits Guide <ExternalLink size={13} />
          </a>
        </GuideSection>

        <GuideSection icon={<AlertCircle size={18} />} title="Daily Lab Limit" variant="retro">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { stat: "15 Labs", sub: "Maximum every 24 hours" },
              { stat: "2 Hours", sub: "One lab quota restores" },
              { stat: "24 Hours", sub: "Full window refresh cycle" },
            ].map((cell) => (
              <div key={cell.stat} className="style-pixel p-4 text-center">
                <div className="font-mono text-2xl font-black text-[#D9541E] mb-1">{cell.stat}</div>
                <div className="text-xs text-[#111111] font-semibold">{cell.sub}</div>
              </div>
            ))}
          </div>
        </GuideSection>

        <GuideSection icon={<Users size={18} />} title="Need Help?" variant="bohemian">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { name: "GSF RADAR WhatsApp Community", href: "https://chat.whatsapp.com/DY3qanzEo2lAOLA4laqp3F", desc: "Official GSF RADAR WhatsApp community" },
              { name: "LinkedIn", href: "https://www.linkedin.com/in/ayushh-sharmaa/", desc: "Connect directly for guidance and updates" },
            ].map((community) => (
              <a
                key={community.name}
                href={community.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 p-4 rounded-xl border-2 border-[#111111]/20 bg-[#EAE3D2] hover:border-[#D9541E] transition-all group"
              >
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm text-[#111111] group-hover:text-[#D9541E] transition-colors truncate">
                    {community.name}
                  </p>
                  <p className="text-xs text-[#4E463D]">{community.desc}</p>
                </div>
                <ExternalLink size={14} className="shrink-0 text-[#D9541E]" />
              </a>
            ))}
          </div>
        </GuideSection>

        <GuideSection icon={<Users size={18} />} title="Program Facilitators" variant="victorian">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              { name: "Ayush Sharma", linkedin: "https://www.linkedin.com/in/ayushh-sharmaa/", image: "/ayush-sharma.png" },
              { name: "Hitansh Sharma", linkedin: "https://www.linkedin.com/in/hitansh-sharma/", initial: "H" },
            ].map((facilitator) => (
              <div
                key={facilitator.name}
                className="flex flex-col items-center gap-4 p-6 rounded-2xl border-2 border-[#111111] bg-[#EAE3D2]"
              >
                <div
                  className={cn(
                    "w-20 h-20 rounded-full overflow-hidden border-2 border-[#D9541E] flex items-center justify-center text-3xl font-black relative",
                    facilitator.image ? "bg-[#FAF6ED]" : "bg-[#111111] text-[#F3EEE3]"
                  )}
                >
                  {facilitator.image ? (
                    <Image src={facilitator.image} alt={facilitator.name} fill className="object-cover object-top" />
                  ) : (
                    facilitator.initial
                  )}
                </div>
                <div className="text-center">
                  <p className="font-display font-bold text-[#111111] text-base">{facilitator.name}</p>
                  <p className="text-xs font-mono text-[#4E463D] mt-1">Google Cloud Arcade Facilitator</p>
                </div>
                <a
                  href={facilitator.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-burnt inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs"
                >
                  LinkedIn Profile <ExternalLink size={12} />
                </a>
              </div>
            ))}
          </div>
        </GuideSection>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 2. Microsoft Student Ambassadors (Full 2026 Handbook Guide)
// ─────────────────────────────────────────

function MicrosoftAmbassadorsPage({ program }: { program: (typeof programs)[0] }) {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111]">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] pt-24 pb-14 px-4">
        <div className="container-narrow">
          <Link
            href="/programs"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4E463D] hover:text-[#D9541E] transition-colors mb-7"
          >
            ← Back to Programs
          </Link>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-7">
            <ProviderLogo src={program.providerLogo} alt="Microsoft" fallback="Microsoft" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#D9541E] text-[#111111] border border-[#111111] uppercase">
                  OPEN • 2026 PATHWAY
                </span>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#EAE3D2] text-[#111111] border border-[#111111]/20">
                  All Majors Welcome
                </span>
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">
                  No Interview
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111] leading-tight">
                Microsoft Student Ambassadors
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">by Microsoft • Self-Paced Registration</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-sm text-[#4E463D] mb-7">
            <span className="flex items-center gap-1.5">
              <Calendar size={14} className="text-[#D9541E]" /> Quarterly Invitations: Jan, Apr, Jul, Oct
            </span>
            <span className="flex items-center gap-1.5">
              <Globe size={14} className="text-[#D9541E]" /> Registration Portal: studentambassadors.microsoft.com
            </span>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href="https://mvp.microsoft.com/studentambassadors"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm min-h-[44px]"
            >
              Explore Official Program <ExternalLink size={15} />
            </a>
            <a
              href="https://studentambassadors.microsoft.com"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-burnt inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm min-h-[44px]"
            >
              Register Now <ExternalLink size={15} />
            </a>
            <BookmarkAndStatusControls programId={program.id} programName={program.name} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <GuideSection icon={<BookOpen size={18} />} title="2026 Program Overhaul — How It Works Now" variant="editorial">
          <div className="space-y-3 text-sm text-[#4E463D] leading-relaxed">
            <p>
              The Microsoft Student Ambassadors program has existed for over two decades, and in <strong className="text-[#111111]">2026</strong> it changed significantly: it is <strong className="text-[#111111]">no longer limited to Computer Science or engineering students</strong>, and there is <strong className="text-[#111111]">no cover letter or interview required</strong>.
            </p>
            <p>
              Any full-time student who meets the 5 eligibility requirements can register, complete an official Microsoft credential, finish either the Influencer or Skiller path, and earn an invitation at their own pace.
            </p>
          </div>
        </GuideSection>

        <GuideSection icon={<Gift size={18} />} title="What You Get as an Ambassador" variant="retro">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: "@studentambassadors.com Email", desc: "Official personalized Microsoft Ambassador email identity." },
              { title: "Microsoft Teams Global Network", desc: "Direct access to the global community of Ambassadors and mentors." },
              { title: "Microsoft 365 with Copilot", desc: "Full productivity suite powered by Copilot included during onboarding." },
              { title: "Visual Studio Enterprise", desc: "Developer tooling, Azure DevOps, and enterprise software licenses." },
              { title: "Monthly Azure Credits", desc: "Cloud credits to host workshops, build AI agents, and deploy apps." },
              { title: "Official Certificate & Credly Badge", desc: "Verifiable credential for LinkedIn, resumes, and portfolios." },
            ].map((perk) => (
              <div key={perk.title} className="p-4 rounded-xl border-2 border-[#111111] bg-[#FAF6ED]">
                <p className="font-display font-bold text-sm text-[#111111] mb-1">{perk.title}</p>
                <p className="text-xs text-[#4E463D] leading-relaxed">{perk.desc}</p>
              </div>
            ))}
          </div>
        </GuideSection>

        <GuideSection icon={<CheckCircle2 size={18} />} title="5 Mandatory Eligibility Requirements" variant="minimal">
          <ul className="space-y-3 mb-5">
            {[
              "You must be at least 18 years old at the time of registration.",
              "You must be enrolled full-time at an accredited academic institution.",
              "You must have an active Azure for Students account.",
              "You must NOT be a Microsoft employee or active contractor.",
              "You must NOT have been previously removed from the program.",
            ].map((req, idx) => (
              <li key={req} className="flex items-start gap-3 text-sm text-[#111111]">
                <span className="style-pixel px-2 py-0.5 text-xs font-bold shrink-0">{idx + 1}</span>
                <span>{req}</span>
              </li>
            ))}
          </ul>
          <div className="p-4 rounded-xl border border-[#D9541E] bg-[#D9541E]/10 text-xs text-[#111111] leading-relaxed">
            <strong>Azure for Students Verification Tip:</strong> Your institutional email verifies student status. If your university lacks a custom domain or isn&apos;t recognized in Microsoft&apos;s system, write to{" "}
            <a href="mailto:registration@studentambassadors.com" className="font-bold text-[#D9541E] underline">
              registration@studentambassadors.com
            </a>{" "}
            with an official enrollment certificate before registering.
          </div>
        </GuideSection>

        <GuideSection icon={<ShieldAlert size={18} />} title="How to Register — Critical Learn Username Rule" variant="popart">
          <div className="space-y-4 text-sm text-[#111111]">
            <p className="text-[#4E463D] leading-relaxed">
              Submit your registration at{" "}
              <a
                href="https://studentambassadors.microsoft.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#D9541E] underline"
              >
                studentambassadors.microsoft.com
              </a>
              .
            </p>
            <div className="p-4 rounded-xl bg-[#111111] text-[#F3EEE3] space-y-2 border-2 border-[#D9541E]">
              <p className="font-mono text-xs uppercase tracking-wider text-[#D9541E] font-bold">
                CRITICAL FIELD: LEARN USERNAME ONLY
              </p>
              <p className="text-xs leading-relaxed">
                Enter <strong>ONLY</strong> your username from <code className="font-mono text-[#D9541E]">learn.microsoft.com/users/YOUR-USERNAME</code>.
                Do <strong>NOT</strong> paste the full URL, do <strong>NOT</strong> include locale paths like <code className="font-mono">/en-us/</code>, and do <strong>NOT</strong> add extra text — otherwise the system cannot index your certifications and your only fix is deleting your registration and starting over.
              </p>
            </div>
            <p className="text-xs text-[#4E463D]">
              Once submitted, your status shows <strong className="text-[#111111]">Under Review</strong> — this is normal and remains until you fulfill your path requirements and receive a quarterly cohort invite.
            </p>
          </div>
        </GuideSection>

        <GuideSection icon={<Compass size={18} />} title="Choose Your Path: Influencer vs. Skiller" variant="futuristic">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <div className="p-5 rounded-xl border-2 border-[#111111] bg-[#EAE3D2] space-y-2.5">
              <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase inline-block">
                Recommended First
              </span>
              <h3 className="font-display font-bold text-lg text-[#111111]">1. Community Influencer Path</h3>
              <p className="text-xs text-[#4E463D] leading-relaxed">
                Publish technical Microsoft Learn links tagged with your Contributor ID and reach <strong className="text-[#111111]">250 Preferred Visitors</strong> before the cohort cutoff.
              </p>
              <p className="text-xs text-[#111111] font-medium">
                Why Preferred Visitors matter: Microsoft measures engaged readers who click and actually read relevant content — random link drops won&apos;t count.
              </p>
            </div>

            <div className="p-5 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] space-y-2.5">
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#111111] text-[#F3EEE3] font-bold uppercase inline-block">
                Workshop Leaders
              </span>
              <h3 className="font-display font-bold text-lg text-[#111111]">2. Community Skiller Path</h3>
              <p className="text-xs text-[#4E463D] leading-relaxed">
                Host structured learning sessions using custom Learn Plans and accumulate <strong className="text-[#111111]">1,000 net-new modules completed</strong> by participants.
              </p>
              <p className="text-xs text-[#4E463D]">
                Only modules finished <em>after</em> participants join your Learn Plan count as net-new.
              </p>
            </div>
          </div>
          <p className="text-xs text-[#4E463D]">
            <strong className="text-[#111111]">Which should you pick?</strong> If you publish posts on Dev.to, Hashnode, LinkedIn, or X, <strong className="text-[#111111]">Community Influencer</strong> gives you more predictable personal control than coordinating 1,000 net-new learner completions.
          </p>
        </GuideSection>

        <GuideSection icon={<Award size={18} />} title="Required Microsoft Certification or Free Applied Skills" variant="victorian">
          <p className="text-sm text-[#4E463D] mb-4 leading-relaxed">
            You need a qualifying Microsoft Certification (<strong className="text-[#111111]">AZ-900, AI-900, AI-102</strong>, etc.) earned/renewed within the past 12 months — OR either of these two <strong className="text-[#D9541E]">free 30–45 minute interactive Applied Skills labs</strong> on Microsoft Learn:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-[#111111]/25 bg-[#EAE3D2]">
              <p className="font-display font-bold text-sm text-[#111111]">
                Streamline business workflows with AI chat
              </p>
              <p className="text-xs font-mono text-[#D9541E] mt-1">~30 mins • Free Microsoft 365 Copilot Chat lab</p>
            </div>
            <div className="p-4 rounded-xl border border-[#111111]/25 bg-[#EAE3D2]">
              <p className="font-display font-bold text-sm text-[#111111]">
                Generate reports with AI research agents
              </p>
              <p className="text-xs font-mono text-[#D9541E] mt-1">~45 mins • Free Microsoft 365 Copilot Chat lab</p>
            </div>
          </div>
        </GuideSection>

        <GuideSection icon={<Terminal size={18} />} title="Contributor ID (?wt.mc_id=studentamb_######)" variant="cyberpunk">
          <div className="space-y-4 text-sm text-[#4E463D]">
            <p className="leading-relaxed">
              Within <strong className="text-[#111111]">3 to 5 business days</strong> after registering, Microsoft emails your unique Contributor ID (<code className="font-mono text-[#D9541E] font-bold">?wt.mc_id=studentamb_######</code>). <strong>Wait until it arrives before publishing</strong> — earlier traffic is not tracked! Also never confuse it with your personal Learn profile Contributor ID.
            </p>
            <div className="bg-[#111111] text-[#F3EEE3] p-4 rounded-xl font-mono text-xs overflow-x-auto space-y-2 border-2 border-[#D9541E]">
              <p className="text-[#D9541E]"># Always remove language locale (/en-us/, /es-es/) first:</p>
              <p># URL without query parameters (keep ?):</p>
              <p className="text-[#EAE3D2]">https://learn.microsoft.com/azure?wt.mc_id=studentamb_######</p>
              <p className="pt-2"># URL that already has parameters (replace ? with &amp;):</p>
              <p className="text-[#EAE3D2]">https://learn.microsoft.com/copilot?WT.mc_id=academic&amp;wt.mc_id=studentamb_######</p>
            </div>
          </div>
        </GuideSection>

        <GuideSection icon={<Layers size={18} />} title="Where to Publish vs. Strict Compliance Rules" variant="editorial">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-4">
            <div className="p-4 rounded-xl border-2 border-[#111111] bg-[#EAE3D2]">
              <h3 className="font-display font-bold text-sm text-[#111111] mb-2 flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-[#D9541E]" /> Valid Public Platforms
              </h3>
              <p className="text-xs text-[#4E463D] leading-relaxed">
                LinkedIn, X (Twitter), public Facebook Groups, Dev.to, Hashnode, GitHub repositories/gists, Stack Overflow — public pages readable without closed membership.
              </p>
            </div>
            <div className="p-4 rounded-xl border-2 border-[#D9541E] bg-[#FAF6ED]">
              <h3 className="font-display font-bold text-sm text-[#111111] mb-2 flex items-center gap-1.5">
                <X size={15} className="text-[#D9541E]" /> Platforms & Tactics That Do NOT Count
              </h3>
              <p className="text-xs text-[#4E463D] leading-relaxed">
                Closed messaging platforms (WhatsApp, Telegram, Discord) fail validation. Never beg for clicks, run scripts/bots, or spam untargeted links — Microsoft audits inorganic spikes and can remove offenders.
              </p>
            </div>
          </div>
        </GuideSection>

        <GuideSection icon={<Clock size={18} />} title="Cohorts, Weekly Progression Board & Teams Onboarding" variant="bohemian">
          <ul className="space-y-3 text-sm text-[#4E463D] leading-relaxed mb-5">
            <li>
              <strong className="text-[#111111]">Quarterly Invitations & Carry-Forward:</strong> Cohort invitations go out in <strong>January, April, July, and October</strong>. Unmet visitor counts automatically carry forward into the next quarter.
            </li>
            <li>
              <strong className="text-[#111111]">Saturday Reports (Pacific Time):</strong> Weekly email reports and the portal Progression Board refresh every Saturday (allow up to 48 hours lag for recent activity). An empty board before your first report is normal.
            </li>
            <li>
              <strong className="text-[#111111]">Onboarding Teams Delay:</strong> When invited, accept the code of conduct and configure Microsoft 365. Provisioning Microsoft Teams can take up to 24 hours — select <em>Yes</em> and continue onboarding without stopping.
            </li>
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-dashed border-[#D9541E]/50 text-xs">
            <span className="flex items-center gap-1.5 text-[#111111]">
              <Mail size={14} className="text-[#D9541E]" />
              Handbook support (1–2 business days):{" "}
              <a href="mailto:registration@studentambassadors.com" className="font-bold text-[#D9541E] underline">
                registration@studentambassadors.com
              </a>
            </span>
          </div>
        </GuideSection>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 3. IBM Z Student Ambassador Program
// ─────────────────────────────────────────

function IBMZAmbassadorPage({ program }: { program: (typeof programs)[0] }) {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111]">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] pt-24 pb-14 px-4">
        <div className="container-narrow">
          <Link href="/programs" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4E463D] hover:text-[#D9541E] transition-colors mb-7">
            ← Back to Programs
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-7">
            <ProviderLogo src={program.providerLogo} alt="IBM" fallback="IBM" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#D9541E] text-[#111111] border border-[#111111] uppercase">OPEN</span>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#EAE3D2] text-[#111111] border border-[#111111]/20">Beginner</span>
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">Ambassador</span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">IBM Z Student Ambassador Program</h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">by IBM • Hosted on YourBigYear</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href="https://www.yourbigyear.com/ibm-z-student-ambassador-program"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm min-h-[44px]"
            >
              Apply on YourBigYear <ExternalLink size={15} />
            </a>
            <BookmarkAndStatusControls programId={program.id} programName={program.name} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <GuideSection icon={<BookOpen size={18} />} title="About the IBM Z Student Ambassador Program" variant="editorial">
          <p className="text-sm text-[#4E463D] leading-relaxed">
            Delivered globally through YourBigYear, the IBM Z Student Ambassador Program empowers university students to learn enterprise computing fundamentals, host peer learning sessions on campus, build career-ready leadership skills, and represent next-generation mainframe and LinuxONE technologies.
          </p>
        </GuideSection>

        <GuideSection icon={<CheckCircle2 size={18} />} title="How to Apply Step-by-Step" variant="futuristic">
          <ol className="space-y-3 text-sm text-[#4E463D]">
            {[
              "Visit the official YourBigYear IBM Z Student Ambassador portal and create/sign in to your applicant profile.",
              "Complete the IBM Z Xplore learning introductory path if prompted to demonstrate curiosity in enterprise computing.",
              "Submit your campus leadership essay describing how you will host workshops or peer awareness events at your university.",
              "Check your email for cohort selection and onboarding webinars with global fellow Ambassadors.",
            ].map((step, i) => (
              <li key={step} className="flex items-start gap-3">
                <span className="style-pixel px-2 py-0.5 text-xs font-bold text-[#111111] shrink-0">{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6">
            <a
              href="https://www.yourbigyear.com/ibm-z-student-ambassador-program"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-burnt inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm min-h-[44px]"
            >
              Open Official Application Portal <ExternalLink size={14} />
            </a>
          </div>
        </GuideSection>

        <GuideSection icon={<Gift size={18} />} title="Key Ambassador Benefits" variant="victorian">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: "Official Digital Credentials", desc: "Earn verifiable IBM Z learning badges and ambassador recognition." },
              { title: "Global Mentorship Network", desc: "Connect with enterprise technologists, mentors, and students globally." },
              { title: "Event Hosting Support", desc: "Starter kits, learning resources, and speaker support for campus sessions." },
              { title: "Career Visibility", desc: "Priority awareness of enterprise technology fellowships and roles." },
            ].map((b) => (
              <div key={b.title} className="p-4 rounded-xl border border-[#111111]/20 bg-[#EAE3D2]">
                <p className="font-display font-bold text-sm text-[#111111]">{b.title}</p>
                <p className="text-xs text-[#4E463D] mt-1">{b.desc}</p>
              </div>
            ))}
          </div>
        </GuideSection>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 4. Adobe Campus Ambassador Program
// ─────────────────────────────────────────

function AdobeAmbassadorPage({ program }: { program: (typeof programs)[0] }) {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111]">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] pt-24 pb-14 px-4">
        <div className="container-narrow">
          <Link href="/programs" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4E463D] hover:text-[#D9541E] transition-colors mb-7">
            ← Back to Programs
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-7">
            <ProviderLogo src={program.providerLogo} alt="Adobe" fallback="Adobe" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#D9541E] text-[#111111] border border-[#111111] uppercase">OPEN</span>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#EAE3D2] text-[#111111] border border-[#111111]/20">Beginner</span>
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">Ambassador</span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">Adobe Campus Ambassador Program</h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">by Adobe • Direct Airtable Intake Form</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href="https://airtable.com/app2hrafmAxA4UqS1/pagf5MvQNrQPrPdCs/form"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm min-h-[44px]"
            >
              Apply via Official Form <ExternalLink size={15} />
            </a>
            <BookmarkAndStatusControls programId={program.id} programName={program.name} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <GuideSection icon={<BookOpen size={18} />} title="About Adobe Campus Ambassador" variant="editorial">
          <p className="text-sm text-[#4E463D] leading-relaxed">
            Adobe Campus Ambassadors champion creative fluency on university campuses using Adobe Express and Creative Cloud — running student workshops, design challenges, and creative peer storytelling across tech, business, and arts student clubs.
          </p>
        </GuideSection>

        <GuideSection icon={<CheckCircle2 size={18} />} title="How to Apply" variant="popart">
          <ol className="space-y-3 text-sm text-[#4E463D]">
            {[
              "Open the official Adobe Campus Ambassador intake form hosted on Airtable.",
              "Provide your college details, graduation year, active club affiliations, and social/portfolio links.",
              "Highlight any past campus events, design projects, or student community initiatives you have led.",
              "Submit the form and monitor your inbox for onboarding invitations from the Adobe campus team.",
            ].map((step, i) => (
              <li key={step} className="flex items-start gap-3">
                <span className="style-pixel px-2 py-0.5 text-xs font-bold text-[#111111] shrink-0">{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6">
            <a
              href="https://airtable.com/app2hrafmAxA4UqS1/pagf5MvQNrQPrPdCs/form"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-burnt inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm min-h-[44px]"
            >
              Open Airtable Application Form <ExternalLink size={14} />
            </a>
          </div>
        </GuideSection>

        <GuideSection icon={<Gift size={18} />} title="Rewards & Experience" variant="retro">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: "Official Merchandise & Rewards", desc: "Exclusive Adobe swag kits and campaign milestone perks." },
              { title: "Adobe Team Connections", desc: "Direct workshops and feedback sessions with Adobe community managers." },
              { title: "Workshop Toolkits", desc: "Ready-made Adobe Express templates and campus event assets." },
              { title: "Resume Credential", desc: "Recognized creative leadership milestone across all academic majors." },
            ].map((b) => (
              <div key={b.title} className="p-4 rounded-xl border border-[#111111]/20 bg-[#FAF6ED]">
                <p className="font-display font-bold text-sm text-[#111111]">{b.title}</p>
                <p className="text-xs text-[#4E463D] mt-1">{b.desc}</p>
              </div>
            ))}
          </div>
        </GuideSection>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 5. Naukri Campus Ambassador Program
// ─────────────────────────────────────────

function NaukriAmbassadorPage({ program }: { program: (typeof programs)[0] }) {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111]">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] pt-24 pb-14 px-4">
        <div className="container-narrow">
          <Link href="/programs" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4E463D] hover:text-[#D9541E] transition-colors mb-7">
            ← Back to Programs
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-8">
            <div className="shrink-0">
              <Image
                src="/naukri-logo.png"
                alt="Naukri Campus Logo"
                width={100}
                height={100}
                className="rounded-2xl border-2 border-[#111111] shadow-[4px_4px_0_#D9541E] bg-[#FAF6ED] p-2"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#D9541E] text-[#111111] border border-[#111111] uppercase tracking-wide">
                  OPEN
                </span>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#EAE3D2] text-[#111111] border border-[#111111]/20">
                  Beginner
                </span>
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">
                  Campus Ambassador
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111] leading-tight mb-1">
                Naukri Campus
                <span className="block text-[#D9541E] font-mono">Ambassador Program</span>
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">by Naukri Campus</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href="https://www.naukri.com/campus/ambassador-program"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm min-h-[44px]"
            >
              Official Program Website <ExternalLink size={15} />
            </a>
            <BookmarkAndStatusControls programId={program.id} programName={program.name} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-8">
        <GuideSection icon={<BookOpen size={18} />} title="About the Program" variant="editorial">
          <p className="text-sm text-[#4E463D] leading-relaxed">
            The Naukri Campus Ambassador Program is designed for students building leadership, communication, and community-organizing skills while earning official recognition, merchandise, and rewards.
          </p>
        </GuideSection>

        <GuideSection icon={<CheckCircle2 size={18} />} title="How to Join" variant="retro">
          <div className="space-y-6">
            <div className="p-5 rounded-xl border-2 border-[#111111] bg-[#FAF6ED]">
              <span className="style-graffiti text-xs font-mono px-2.5 py-1 uppercase inline-block mb-3">
                Step 1
              </span>
              <p className="text-sm text-[#111111] font-semibold mb-4">
                Sign up for the Naukri Campus AI Quiz Challenge using the referral link.
              </p>
              <a
                href="https://www.naukri.com/campus/contests/ai-quiz-challenge?action=enrol&referral=e2000132-rUAOZYY-pses&uapp=801&utm_source=share_desktop&utm_medium=referral"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gradient inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm min-h-[44px]"
              >
                Register Now <ExternalLink size={13} />
              </a>
            </div>

            <div className="p-5 rounded-xl border-2 border-[#111111] bg-[#FAF6ED]">
              <span className="style-graffiti text-xs font-mono px-2.5 py-1 uppercase inline-block mb-3">
                Step 2
              </span>
              <p className="text-sm text-[#111111] font-semibold mb-4">
                After registering, apply for the Naukri Campus Ambassador Program.
              </p>
              <a
                href="https://www.naukri.com/campus/ambassador-program"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-burnt inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm min-h-[44px]"
              >
                Apply Now <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </GuideSection>

        <GuideSection icon={<Gift size={18} />} title="Rewards & Benefits" variant="victorian">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              { name: "iPhone", icon: <Smartphone size={18} className="text-[#D9541E]" /> },
              { name: "iPad", icon: <Tablet size={18} className="text-[#111111]" /> },
              { name: "AirPods", icon: <Headphones size={18} className="text-[#D9541E]" /> },
              { name: "SAP Summer Squad Certificates", icon: <FileText size={18} className="text-[#111111]" /> },
              { name: "Ambassador Certificate", icon: <Star size={18} className="text-[#D9541E]" /> },
              { name: "Letter of Recommendation", icon: <FileText size={18} className="text-[#111111]" /> },
              { name: "Amazon Vouchers (Up to ₹25,000)", icon: <Gift size={18} className="text-[#D9541E]" /> },
              { name: "NC Merch Kit & Headphones", icon: <ShoppingBag size={18} className="text-[#111111]" /> },
            ].map((reward) => (
              <div
                key={reward.name}
                className="p-4 rounded-xl border border-[#111111]/20 bg-[#EAE3D2] flex flex-col items-center text-center gap-3 hover:border-[#D9541E] transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-[#FAF6ED] border border-[#111111]/20 flex items-center justify-center">
                  {reward.icon}
                </div>
                <span className="text-xs font-bold text-[#111111] leading-tight">{reward.name}</span>
              </div>
            ))}
          </div>
        </GuideSection>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 6. HackerRank Campus Crew Program
// ─────────────────────────────────────────

function HackerRankCrewPage({ program }: { program: (typeof programs)[0] }) {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111]">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] pt-24 pb-14 px-4">
        <div className="container-narrow">
          <Link href="/programs" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4E463D] hover:text-[#D9541E] transition-colors mb-7">
            ← Back to Programs
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-7">
            <ProviderLogo src={program.providerLogo} alt="HackerRank" fallback="HackerRank" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#D9541E] text-[#111111] border border-[#111111] uppercase">OPEN</span>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#EAE3D2] text-[#111111] border border-[#111111]/20">Beginner</span>
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">Ambassador</span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">HackerRank Campus Crew</h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">by HackerRank</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href="https://www.hackerrank.com/campuscrew"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm min-h-[44px]"
            >
              Apply on HackerRank <ExternalLink size={15} />
            </a>
            <BookmarkAndStatusControls programId={program.id} programName={program.name} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <GuideSection icon={<BookOpen size={18} />} title="About HackerRank Campus Crew" variant="editorial">
          <p className="text-sm text-[#4E463D] leading-relaxed">
            HackerRank Campus Crew empowers student developers to champion algorithmic thinking and competitive coding at their universities — organizing HackerRank contests, peer preparation jams, and campus developer events.
          </p>
        </GuideSection>

        <GuideSection icon={<CheckCircle2 size={18} />} title="How to Apply & Lead" variant="cyberpunk">
          <ol className="space-y-3 text-sm text-[#4E463D]">
            {[
              "Have an active HackerRank profile showing steady practice across problem solving, SQL, Python, or interview prep kits.",
              "Visit hackerrank.com/campuscrew and submit your university details and community leadership plan.",
              "Highlight campus coding clubs or peer workshops you lead or want to launch.",
              "Once selected, receive official HackerRank contest hosting tools, swag packs, and mentorship.",
            ].map((step, i) => (
              <li key={step} className="flex items-start gap-3">
                <span className="style-pixel px-2 py-0.5 text-xs font-bold text-[#111111] shrink-0">{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6">
            <a
              href="https://www.hackerrank.com/campuscrew"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-burnt inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm min-h-[44px]"
            >
              Open Campus Crew Portal <ExternalLink size={14} />
            </a>
          </div>
        </GuideSection>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 7. Unstop Campus Champions Program
// ─────────────────────────────────────────

function UnstopChampionsPage({ program }: { program: (typeof programs)[0] }) {
  const applyUrl =
    "https://unstop.com/internships/unstop-campus-champions-applications-reopened-unstop-1783927?lb=bGNUlU8x&utm_medium=Share&utm_source=internships&utm_campaign=Ayushsha2443";

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111]">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] pt-24 pb-14 px-4">
        <div className="container-narrow">
          <Link href="/programs" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4E463D] hover:text-[#D9541E] transition-colors mb-7">
            ← Back to Programs
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-7">
            <ProviderLogo src={program.providerLogo} alt="Unstop" fallback="Unstop" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#D9541E] text-[#111111] border border-[#111111] uppercase">
                  APPLICATIONS REOPENED
                </span>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#EAE3D2] text-[#111111] border border-[#111111]/20">
                  Beginner
                </span>
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">
                  Ambassador
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
                Unstop Campus Champions
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">by Unstop • Ready to be the face of Unstop on your campus?</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href={applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm min-h-[44px]"
            >
              Apply on Unstop <ExternalLink size={15} />
            </a>
            <BookmarkAndStatusControls programId={program.id} programName={program.name} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <GuideSection icon={<BookOpen size={18} />} title="About Unstop Campus Champions" variant="editorial">
          <div className="space-y-3 text-sm text-[#4E463D] leading-relaxed">
            <p>
              Unstop Campus Champions is looking for passionate, driven students who want to do more than just attend college — bringing peers together, organizing campus competitions, and connecting students to national opportunities on Unstop.
            </p>
            <p>
              Connect with fellow student leaders nationwide, build practical organizing and marketing experience, and unlock merit-based career rewards.
            </p>
          </div>
        </GuideSection>

        <GuideSection icon={<Gift size={18} />} title="Perks & Opportunities" variant="popart">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {[
              "Certificate of Excellence on Completion",
              "Recognition at Unstop Talent Awards",
              "Internship Opportunity at Unstop*",
              "Exclusive Unstop Merch*",
              "Online Session with Ankit Aggarwal, Unstop CEO & Founder",
              "Access to Unstop Pro",
              "Bonus Rewards for every Partner Event*",
              "Grand Prizes: Tablets, Speakers & Smart-Watch**",
            ].map((perk) => (
              <div key={perk} className="p-4 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] flex items-start gap-2.5">
                <CheckCircle2 size={15} className="text-[#D9541E] shrink-0 mt-0.5" />
                <span className="text-xs font-bold text-[#111111] leading-snug">{perk}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-[#4E463D] leading-relaxed">
            *Performance-based rewards. **Grand prizes are awarded to top Champions at the end of their tenure based on total points earned and verified referrals driven throughout the program.
          </p>
        </GuideSection>

        <GuideSection icon={<Compass size={18} />} title="Unstop Campus Champions Mission" variant="futuristic">
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#4E463D]">
            {[
              "Be the face of Unstop in your college.",
              "Organize competitions, hackathons, workshops, and campus activities.",
              "Build and engage your campus student community.",
              "Collaborate with college clubs and student leaders.",
              "Drive active participation in Unstop opportunities.",
              "Work alongside Team Unstop on campaigns and projects.",
              "Create meaningful leadership impact across your campus.",
            ].map((mission) => (
              <li key={mission} className="flex items-start gap-2.5">
                <CheckCircle2 size={15} className="text-[#D9541E] shrink-0 mt-0.5" />
                <span>{mission}</span>
              </li>
            ))}
          </ul>
        </GuideSection>

        <GuideSection icon={<Users size={18} />} title="Eligibility & Important Notes" variant="retro">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-display font-bold text-sm text-[#111111] mb-3">Eligible Academic Years</h3>
              <div className="flex flex-wrap gap-2">
                {[
                  "Engineering — 1st, 2nd & 3rd Year",
                  "MBA — 1st Year",
                  "Arts & Commerce — 1st, 2nd & 3rd Year",
                  "Undergraduate — 1st & 2nd Year",
                  "Postgraduate — 1st Year",
                ].map((el) => (
                  <span key={el} className="style-pixel px-3 py-1.5 text-xs font-bold text-[#111111]">
                    {el}
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-2 text-xs text-[#4E463D] leading-relaxed">
              <h3 className="font-display font-bold text-sm text-[#111111]">Important Notes</h3>
              <p>• Rewards, internships, and mentorships are strictly performance-based.</p>
              <p>• Campus activity timelines adapt to your academic calendar.</p>
              <p>• Team Unstop reserves the right to discontinue participation if minimum standards are not met.</p>
            </div>
          </div>
          <div className="mt-6">
            <a
              href={applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-burnt inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm min-h-[44px]"
            >
              Apply for Unstop Campus Champions <ExternalLink size={14} />
            </a>
          </div>
        </GuideSection>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 8. IEEE YESIST12 2027 Call for Pilots
// ─────────────────────────────────────────

function IEEEYesistPilotPage({ program }: { program: (typeof programs)[0] }) {
  const applyUrl = "http://yesist12.org/call-for-pilots-2027";

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111]">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] pt-24 pb-14 px-4">
        <div className="container-narrow">
          <Link href="/programs" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4E463D] hover:text-[#D9541E] transition-colors mb-7">
            ← Back to Programs
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-7">
            <ProviderLogo src={program.providerLogo} alt="IEEE YESIST12" fallback="IEEE" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="style-graffiti text-xs font-mono px-3 py-1 uppercase">
                  CALL FOR PILOTS 2027
                </span>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">
                  Deadline: January 15, 2027
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
                IEEE YESIST12 2027 – Call for Pilots
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">
                Don&apos;t just be part of the innovation. Lead the movement as a Pilot Host.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href={applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm min-h-[44px]"
            >
              Apply Now <ExternalLink size={15} />
            </a>
            <BookmarkAndStatusControls programId={program.id} programName={program.name} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <GuideSection icon={<BookOpen size={18} />} title="Why Become an IEEE YESIST12 Pilot?" variant="victorian">
          <ul className="space-y-3 text-sm text-[#111111]">
            {[
              "Lead and represent IEEE YESIST12 in your region.",
              "Connect with young innovators and aspiring entrepreneurs.",
              "Organize regional preliminary rounds at your institution or region.",
              "Build meaningful connections with the global IEEE community.",
              "Provide talented innovators with a platform to showcase their ideas internationally.",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#D9541E] shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </GuideSection>

        <GuideSection icon={<Zap size={18} />} title="Your Community, Your Leadership, Your Impact" variant="editorial">
          <p className="text-sm text-[#4E463D] leading-relaxed mb-5">
            Becoming an IEEE YESIST12 Pilot Host goes beyond organizing a single event — you build a regional innovation ecosystem, empower student builders, and unlock an international stage for high-impact engineering ideas.
          </p>
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#111111]/12">
            <span className="style-pixel px-3 py-1.5 text-xs font-bold text-[#111111]">
              Application Deadline: January 15, 2027
            </span>
            <a
              href={applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-burnt inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm min-h-[44px]"
            >
              Submit Pilot Host Application <ExternalLink size={14} />
            </a>
          </div>
        </GuideSection>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// 9. NVIDIA 6G Developer Program
// ─────────────────────────────────────────

function Nvidia6GProgramPage({ program }: { program: (typeof programs)[0] }) {
  const applyUrl = "https://developer.nvidia.com/6g-program";
  const accountUrl = "https://developer.nvidia.com/developer-program";

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111]">
      <div className="style-futuristic border-b-2 border-[#111111] pt-24 pb-14 px-4">
        <div className="container-narrow">
          <Link href="/programs" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4E463D] hover:text-[#D9541E] transition-colors mb-7">
            ← Back to Programs
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-7">
            <ProviderLogo src={program.providerLogo} alt="NVIDIA" fallback="NVIDIA" size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="style-graffiti text-xs font-mono px-3 py-1 uppercase">
                  DEVELOPER &amp; RESEARCH PROGRAM
                </span>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">
                  AI Aerial &amp; Omniverse
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
                NVIDIA 6G Developer Program
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">
                by NVIDIA • Accelerate 6G research &amp; development with NVIDIA AI Aerial
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href={applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm min-h-[44px]"
            >
              Apply for 6G Program <ExternalLink size={15} />
            </a>
            <a
              href={accountUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-burnt inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm min-h-[44px]"
            >
              Register NVIDIA Developer Account <ExternalLink size={15} />
            </a>
            <BookmarkAndStatusControls programId={program.id} programName={program.name} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-7">
        <GuideSection icon={<BookOpen size={18} />} title="About the Program" variant="editorial">
          <div className="space-y-3 text-sm text-[#4E463D] leading-relaxed">
            <p>
              The <strong className="text-[#111111]">NVIDIA 6G Developer Program</strong> equips developers and researchers with the learning resources and technical support needed to accelerate 6G wireless development using the <strong className="text-[#111111]">NVIDIA AI Aerial</strong> platform.
            </p>
            <p>
              Members receive updates on new software releases, invitations to NVIDIA 6G events, dedicated technical training for NVIDIA AI Aerial, and access to <strong className="text-[#D9541E]">NVIDIA Aerial Omniverse™ Digital Twin</strong> software.
            </p>
          </div>
        </GuideSection>

        <GuideSection icon={<CheckCircle2 size={18} />} title="How to Join (4 Steps)" variant="futuristic">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                step: "1. Register for an Account",
                desc: "Access requires an NVIDIA Developer account. Register first if you are not already a member.",
                ctaLabel: "Create NVIDIA Developer Account",
                ctaHref: accountUrl,
              },
              {
                step: "2. Apply for the 6G Program",
                desc: "Complete the 6G request form using your organization or institutional email address — applications with personal emails will not be accepted.",
                ctaLabel: "Open 6G Request Form",
                ctaHref: applyUrl,
              },
              {
                step: "3. Await Email Confirmation",
                desc: "When your membership is approved, you receive a welcome email. Add nvidia.com domains to your safe sender list so approval isn't flagged as spam.",
              },
              {
                step: "4. Access the Member Page",
                desc: "Follow the direct portal link inside your welcome email to access NVIDIA AI Aerial software, Aerial Omniverse Digital Twin, documentation, and technical training.",
              },
            ].map((item) => (
              <div key={item.step} className="p-5 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-base text-[#111111] mb-1.5">{item.step}</h3>
                  <p className="text-xs text-[#4E463D] leading-relaxed">{item.desc}</p>
                </div>
                {item.ctaHref && item.ctaLabel && (
                  <a
                    href={item.ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-burnt inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs w-fit"
                  >
                    {item.ctaLabel} <ExternalLink size={12} />
                  </a>
                )}
              </div>
            ))}
          </div>

          <div className="mt-5 p-4 rounded-xl border-2 border-[#D9541E] bg-[#D9541E]/12 text-xs text-[#111111] leading-relaxed">
            <strong>Important Eligibility Reminder:</strong> Apply exclusively with your <strong>university/organization email address</strong> (personal emails are rejected), and safelist <code className="font-mono font-bold text-[#D9541E]">nvidia.com</code> domains so your membership email arrives safely.
          </div>
        </GuideSection>
      </div>
    </div>
  );
}

function FireblazeCampusXPage({ program }: { program: (typeof programs)[0] }) {
  const { showToast } = useToast();
  const [copiedCode, setCopiedCode] = useState(false);
  const inviteCode = program.facilitatorCode || "SSR0M5YBB";

  const benefits = [
    "Free courses worth ₹10,000",
    "Campus Ambassador Certificate",
    "Leadership & Networking Opportunities",
    "AI & Tech Community Building Experience",
    `50 Bonus Points using invite code ${inviteCode}`,
  ];

  const eligibilityList = [
    "Open to all college students across India",
    "Any branch or academic year",
    "No technical experience required",
    "No application fee",
  ];

  const copyInviteCode = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      setCopiedCode(true);
      showToast(`Copied invite code ${inviteCode}`, "success");
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      showToast("Copy blocked. Copy manually.", "error");
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] py-14 px-4">
        <div className="container-narrow">
          <Link href="/programs" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4E463D] hover:text-[#D9541E] transition-colors mb-7">
            ← Back to Programs
          </Link>
          <div className="flex flex-col sm:flex-row items-start gap-5 mb-6">
            <ProviderLogo src={program.providerLogo} alt={program.provider} fallback={program.provider} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase">APPLICATIONS OPEN • INDIA</span>
                <span className={cn("text-xs font-mono font-bold px-2.5 py-1 rounded-full", getStatusColor(program.status))}>
                  {program.status.toUpperCase()}
                </span>
                <span className={cn("text-xs font-mono font-bold px-2.5 py-1 rounded-full", getDifficultyColor(program.difficulty))}>
                  {program.difficulty}
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
                {program.name}
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">
                by {program.provider} • 6 months (2–3 hours/week) • Unpaid
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href={program.website}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Apply Here <ExternalLink size={15} />
            </a>
            <button
              type="button"
              onClick={copyInviteCode}
              className="px-5 py-3 rounded-full text-sm font-mono font-bold border-2 border-[#111111] bg-[#FAF6ED] hover:border-[#D9541E] inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
            >
              <span>Invite Code: {inviteCode}</span>
              {copiedCode ? <Check size={14} className="text-[#D9541E]" /> : <Copy size={14} />}
            </button>
            <BookmarkAndStatusControls programId={program.id} programName={program.name} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-6">
        <GuideSection icon={<Gift size={18} />} title="Exclusive Benefits" variant="popart">
          <ul className="space-y-2.5 text-sm text-[#111111]">
            {benefits.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#D9541E] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </GuideSection>

        <GuideSection icon={<Users size={18} />} title="Eligibility & Commitment" variant="editorial">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div className="p-4 rounded-xl border-2 border-[#111111]/20 bg-[#FAF6ED]">
              <p className="text-[11px] font-mono uppercase text-[#4E463D]">Duration &amp; Commitment</p>
              <p className="font-display font-bold text-sm text-[#111111] mt-1">6 months (2–3 hours/week)</p>
            </div>
            <div className="p-4 rounded-xl border-2 border-[#111111]/20 bg-[#FAF6ED]">
              <p className="text-[11px] font-mono uppercase text-[#4E463D]">Stipend</p>
              <p className="font-display font-bold text-sm text-[#111111] mt-1">Unpaid (Free courses worth ₹10,000 + Certificate)</p>
            </div>
          </div>
          <ul className="space-y-2 text-sm text-[#4E463D]">
            {eligibilityList.map((el) => (
              <li key={el} className="flex items-start gap-2">
                <CheckCircle2 size={15} className="text-[#D9541E] shrink-0 mt-0.5" />
                <span>{el}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 p-4 rounded-xl border-2 border-[#D9541E] bg-[#D9541E]/12 text-xs text-[#111111] leading-relaxed">
            <strong>How to Apply:</strong> Register via the official link with invite code <code className="font-mono font-bold text-[#D9541E]">{inviteCode}</code> (for 50 Bonus Points), then select <strong>Become a Campus Ambassador</strong> and submit your application.
          </div>
        </GuideSection>
      </div>
    </div>
  );
}

function GrokCampusLeadPage({ program }: { program: (typeof programs)[0] }) {
  const perks = [
    "Run workshops & campus events representing Grok",
    "All-expenses-paid trip to San Francisco for kick-off",
    "1 year of X Ultra subscription",
    "Official swag, event funding & early access to new features",
    "Travel reimbursement for one hackathon",
  ];

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] py-14 px-4">
        <div className="container-narrow">
          <Link href="/programs" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4E463D] hover:text-[#D9541E] transition-colors mb-7">
            ← Back to Programs
          </Link>
          <div className="flex flex-col sm:flex-row items-start gap-5 mb-6">
            <ProviderLogo src={program.providerLogo} alt={program.provider} fallback={program.provider} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase">APPLICATIONS: 14 DEC 2026 – 5 JAN 2027</span>
                <span className={cn("text-xs font-mono font-bold px-2.5 py-1 rounded-full", getStatusColor(program.status))}>
                  {program.status.toUpperCase()}
                </span>
                <span className={cn("text-xs font-mono font-bold px-2.5 py-1 rounded-full", getDifficultyColor(program.difficulty))}>
                  {program.difficulty}
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
                {program.name}
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">
                by {program.provider} • For current university students • ~5 hours/week
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href={program.website}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Apply at grok.com/campus-leads <ExternalLink size={15} />
            </a>
            <BookmarkAndStatusControls programId={program.id} programName={program.name} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-6">
        <GuideSection icon={<Sparkles size={18} />} title="Selected Campus Lead Benefits" variant="popart">
          <ul className="space-y-2.5 text-sm text-[#111111]">
            {perks.map((perk) => (
              <li key={perk} className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#D9541E] shrink-0 mt-0.5" />
                <span>{perk}</span>
              </li>
            ))}
          </ul>
        </GuideSection>

        <GuideSection icon={<BookOpen size={18} />} title="Key Details & Eligibility" variant="editorial">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div className="p-4 rounded-xl border-2 border-[#111111]/20 bg-[#FAF6ED]">
              <p className="text-[11px] font-mono uppercase text-[#4E463D]">Applications Window</p>
              <p className="font-display font-bold text-sm text-[#111111] mt-1">14 Dec 2026 – 5 Jan 2027</p>
            </div>
            <div className="p-4 rounded-xl border-2 border-[#111111]/20 bg-[#FAF6ED]">
              <p className="text-[11px] font-mono uppercase text-[#4E463D]">Eligibility</p>
              <p className="font-display font-bold text-sm text-[#111111] mt-1">Current university students</p>
            </div>
            <div className="p-4 rounded-xl border-2 border-[#111111]/20 bg-[#FAF6ED]">
              <p className="text-[11px] font-mono uppercase text-[#4E463D]">Commitment</p>
              <p className="font-display font-bold text-sm text-[#111111] mt-1">~5 hours/week</p>
            </div>
          </div>
          <div className="p-4 rounded-xl border-2 border-[#D9541E] bg-[#D9541E]/12 text-xs text-[#111111] leading-relaxed">
            <strong>Eligibility Note:</strong> The official page does not list eligible countries, so check your eligibility on the official form before applying.
          </div>
        </GuideSection>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// Generic Program Fallback
// ─────────────────────────────────────────

function GenericProgramPage({
  program,
  related,
}: {
  program: (typeof programs)[0];
  related: typeof programs;
}) {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] py-14 px-4">
        <div className="container-narrow">
          <Link href="/programs" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4E463D] hover:text-[#D9541E] transition-colors mb-7">
            ← Back to Programs
          </Link>
          <div className="flex flex-col sm:flex-row items-start gap-5 mb-6">
            <ProviderLogo src={program.providerLogo} alt={program.provider} fallback={program.provider} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className={cn("text-xs font-mono font-bold px-2.5 py-1 rounded-full", getStatusColor(program.status))}>
                  {program.status.toUpperCase()}
                </span>
                <span className={cn("text-xs font-mono font-bold px-2.5 py-1 rounded-full", getDifficultyColor(program.difficulty))}>
                  {program.difficulty}
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">{program.name}</h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">by {program.provider}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <a href={program.website} target="_blank" rel="noopener noreferrer" className="btn-gradient px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]">
              Apply on Official Website <ExternalLink size={15} />
            </a>
            <BookmarkAndStatusControls programId={program.id} programName={program.name} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-6">
        <GuideSection icon={<BookOpen size={18} />} title="Overview" variant="editorial">
          <p className="text-[#4E463D] text-sm leading-relaxed">{program.description}</p>
          <p className="text-xs font-mono text-[#D9541E] mt-3">Deadline: {formatDate(program.deadline)}</p>
        </GuideSection>

        {related.length > 0 && (
          <div className="mt-10 pt-8 border-t border-[#111111]/15">
            <h2 className="font-display text-2xl font-bold text-[#111111] mb-6">Other Curated Programs</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {related.map((p) => (
                <ProgramCard key={p.id} program={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// Route Entry Point
// ─────────────────────────────────────────

export default function ProgramDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { getProgramBySlug, programs: livePrograms } = useOpportunities();
  const program = getProgramBySlug(slug) || programs.find((p) => p.slug === slug || p.id === slug);
  useAutoUnderReview(program?.id);
  if (!program) notFound();

  const related = (livePrograms.length > 0 ? livePrograms : programs)
    .filter((p) => p.id !== program.id)
    .slice(0, 3);

  const renderProgram = () => {
    if (slug === "fireblaze-campusx-ambassador") {
      return <FireblazeCampusXPage program={program} />;
    }

    if (slug === "grok-campus-lead") {
      return <GrokCampusLeadPage program={program} />;
    }

    if (slug === "google-cloud-arcade") {
      return (
        <ArcadeFacilitatorPage
          program={program as typeof program & { registrationForm?: string; facilitatorCode?: string }}
        />
      );
    }

    if (slug === "microsoft-learn-student-ambassadors") {
      return <MicrosoftAmbassadorsPage program={program} />;
    }

    if (slug === "ibm-z-student-ambassador-program") {
      return <IBMZAmbassadorPage program={program} />;
    }

    if (slug === "adobe-student-ambassador") {
      return <AdobeAmbassadorPage program={program} />;
    }

    if (slug === "naukri-campus-ambassador-program") {
      return <NaukriAmbassadorPage program={program} />;
    }

    if (slug === "hackerrank-campus-crew") {
      return <HackerRankCrewPage program={program} />;
    }

    if (slug === "unstop-campus-champions") {
      return <UnstopChampionsPage program={program} />;
    }

    if (slug === "ieee-yesist12-call-for-pilots-2027") {
      return <IEEEYesistPilotPage program={program} />;
    }

    if (slug === "nvidia-6g-developer-program") {
      return <Nvidia6GProgramPage program={program} />;
    }

    return <GenericProgramPage program={program} related={related} />;
  };

  return <RequireAuthGate resourceLabel="program">{renderProgram()}</RequireAuthGate>;
}
