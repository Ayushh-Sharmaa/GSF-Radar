"use client";

import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { programs, ProgramCard } from "@/features/programs";
import { formatDate, getStatusColor, getDifficultyColor, cn } from "@/lib/utils";
import {
  ExternalLink, Clock, Users, Calendar, CheckCircle2,
  Gift, Globe, Copy, Check, X,
  BookOpen, Zap, AlertCircle, Bookmark,
  Smartphone, Tablet, Headphones, FileText, Star, ShoppingBag
} from "lucide-react";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { StatusSelector } from "@/components/ui/StatusSelector";
import { useOpportunities } from "@/components/providers/OpportunitiesProvider";
import { RevealOnScroll } from "@/components/ui/MotionPrimitives";
import { useToast } from "@/components/common/Toast";
import { useState, useEffect, use } from "react";

// ─────────────────────────────────────────
// Google Cloud Arcade Custom Page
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
      {/* ── HERO ── */}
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
          </div>

          <p className="text-[#4E463D] text-xs font-mono mt-3">
            Registrations closed on 20 July 2026. Progress Report updates daily at 6:00 PM IST.
          </p>
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className="container-narrow py-12 space-y-6">
        {/* ── FACILITATOR CODE (Retro + Pixel Stamp) ── */}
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

        {/* ── WELCOME TO CLOUD LOOP (Editorial Broadsheet) ── */}
        <ArcadeSection icon={<Zap size={18} />} title="Welcome to Cloud Loop" variant="editorial">
          <p className="text-sm text-[#4E463D] leading-relaxed mb-5">
            Cloud Loop is your central companion for Google Cloud Arcade — uniting announcements, lab guides, progress report checkers, and community doubt resolution.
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
        </ArcadeSection>

        {/* ── PROGRESS REPORT (Futuristic HUD Card) ── */}
        <ArcadeSection icon={<FileText size={18} />} title="Progress Report" variant="futuristic">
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
        </ArcadeSection>

        {/* ── IMPORTANT RESOURCES ── */}
        <ArcadeSection icon={<Globe size={18} />} title="Important Resources" variant="minimal">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[
              {
                name: "Subscription Form (Mandatory)",
                href: "https://forms.gle/2h6xCvY3sW29pw4p7",
                desc: "Fill this mandatory form to link your progress",
              },
              {
                name: "Arcade Website",
                href: "https://go.cloudskillsboost.google/arcade",
                desc: "Official Google Cloud Arcade portal",
              },
              {
                name: "Monthly Games",
                href: "https://tinyurl.com/Arcade-Monthly-Games",
                desc: "Access monthly games and trivia quests",
              },
              {
                name: "Skill Badges",
                href: "https://tinyurl.com/Arcade-Skill-Badges",
                desc: "Complete skill badges to earn points",
              },
              {
                name: "Credits Guide",
                href: "https://tinyurl.com/759-Credits",
                desc: "Step-by-step guide to claim free credits",
              },
              {
                name: "Master Sheet",
                href: "https://tinyurl.com/Arcade-Master-Sheet",
                desc: "All labs and badge solutions list",
              },
              {
                name: "Kick-off Deck Guide",
                href: "https://tinyurl.com/Arcade-Guide-2026-C1",
                desc: "Official kick-off deck and guidelines",
              },
              {
                name: "Ultimate Guide (A–Z)",
                href: "https://tinyurl.com/Ultimate-Guide-Arcade",
                desc: "Comprehensive A to Z guide for Arcade",
              },
              {
                name: "Monthly Roadmap",
                href: "https://tinyurl.com/Arcade-Roadmap",
                desc: "Monthly milestone tracker and updates",
              },
              {
                name: "Prize Counter Guide",
                href: "https://tinyurl.com/Arcade-Prize-Counter-Guide",
                desc: "Check rewards and swag redemption details",
              },
              {
                name: "Arcade Support",
                href: "mailto:arcade-facilitator@google.com",
                desc: "Contact official support team",
              },
              {
                name: "Cloud Loop Home",
                href: "/",
                desc: "Return to the main discovery directory",
              },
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
        </ArcadeSection>

        {/* ── ABOUT THE PROGRAM ── */}
        <ArcadeSection icon={<BookOpen size={18} />} title="About the Program" variant="editorial">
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
        </ArcadeSection>

        {/* ── AFTER REGISTRATION ── */}
        <ArcadeSection icon={<CheckCircle2 size={18} />} title="After Registration" variant="futuristic">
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
        </ArcadeSection>

        {/* ── DAILY LAB LIMIT (Pixel Stats) ── */}
        <ArcadeSection icon={<AlertCircle size={18} />} title="Daily Lab Limit" variant="retro">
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
          <p className="text-sm text-[#4E463D] mt-5 leading-relaxed">
            Maximum <span className="font-semibold text-[#111111]">15 labs</span> every <span className="font-semibold text-[#111111]">24 hours</span>. Once your daily lab quota is reached, continue finishing trivia or Skill Badges until labs unlock again.
          </p>
        </ArcadeSection>

        {/* ── SKILL BADGES & READY ── */}
        <ArcadeSection icon={<Gift size={18} />} title="Skill Badges & Portal" variant="popart">
          <p className="text-sm text-[#4E463D] mb-5">
            Complete approximately <span className="font-bold text-[#111111]">104 Skill Badges</span> worth around <span className="font-bold text-[#111111]">52 Arcade Points</span>.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://go.cloudskillsboost.google/arcade"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm min-h-[44px]"
            >
              Start Google Cloud Arcade <ExternalLink size={13} />
            </a>
            <a
              href="https://tinyurl.com/Arcade-Skill-Badges"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-burnt inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm min-h-[44px]"
            >
              Open Skill Badges Sheet <ExternalLink size={13} />
            </a>
          </div>
        </ArcadeSection>

        {/* ── COMMUNITY ── */}
        <ArcadeSection icon={<Users size={18} />} title="Need Help?" variant="bohemian">
          <p className="text-sm text-[#4E463D] mb-5">
            Join official student communities for announcements, guidance, and doubt resolution.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                name: "Cloud Loop WhatsApp Channel",
                href: "https://www.whatsapp.com/channel/0029VbAiEFzAe5VikdanX42e",
                desc: "Official Channel updates",
              },
              {
                name: "Cloud Loop Telegram Channel",
                href: "https://t.me/cloudloopupdates",
                desc: "Announcements & Alerts",
              },
              {
                name: "Telegram Discussion Group",
                href: "https://t.me/cloudloopp",
                desc: "Guidance & Doubt Solving",
              },
              {
                name: "WhatsApp Community",
                href: "https://chat.whatsapp.com/BvkoxWY8KZd1m3xTpdp2WX",
                desc: "Peer Support community",
              },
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
        </ArcadeSection>

        {/* ── FACILITATORS (Victorian Frame) ── */}
        <ArcadeSection icon={<Users size={18} />} title="Program Facilitators" variant="victorian">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              { name: "Ayush Sharma", linkedin: "https://www.linkedin.com/in/ayushh-sharmaa/", image: "/ayush-sharma.png" },
              { name: "Hitansh Sharma", linkedin: "https://www.linkedin.com/in/hitansh-sharma/", initial: "H" },
            ].map((facilitator) => (
              <div
                key={facilitator.name}
                className="flex flex-col items-center gap-4 p-6 rounded-2xl border-2 border-[#111111] bg-[#EAE3D2]"
              >
                <div className="w-20 h-20 rounded-full overflow-hidden bg-[#111111] border-2 border-[#D9541E] flex items-center justify-center text-[#F3EEE3] text-3xl font-black relative">
                  {facilitator.image ? (
                    <Image src={facilitator.image} alt={facilitator.name} fill className="object-cover" />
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
        </ArcadeSection>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// Shared Section Wrapper
// ─────────────────────────────────────────

function ArcadeSection({
  title,
  icon,
  children,
  variant = "editorial",
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  variant?: "editorial" | "futuristic" | "retro" | "popart" | "victorian" | "bohemian" | "minimal";
}) {
  const variantClass = {
    editorial: "style-editorial-card",
    futuristic: "style-futuristic-card",
    retro: "style-retro",
    popart: "style-popart",
    victorian: "style-victorian",
    bohemian: "style-bohemian",
    minimal: "style-minimal",
  }[variant];

  return (
    <RevealOnScroll>
      <div className={cn(variantClass, "overflow-hidden")}>
        <div className="flex items-center gap-3 px-6 py-4 border-b border-[#111111]/15 bg-[#EAE3D2]/60 text-[#111111]">
          <span className="p-1.5 rounded-lg border border-[#111111]/25 bg-[#FAF6ED] text-[#D9541E]">
            {icon}
          </span>
          <h2 className="font-display font-bold text-base text-[#111111]">{title}</h2>
        </div>
        <div className="px-6 py-5 bg-[#FAF6ED]/90">{children}</div>
      </div>
    </RevealOnScroll>
  );
}

// ─────────────────────────────────────────
// Generic Program Detail Page
// ─────────────────────────────────────────

function GenericProgramPage({
  program,
  related,
}: {
  program: (typeof programs)[0];
  related: typeof programs;
}) {
  const { showToast } = useToast();
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setIsBookmarked(localStorage.getItem(`bookmarked_${program.id}`) === "true");
    });
    return () => cancelAnimationFrame(id);
  }, [program.id]);

  const handleBookmark = () => {
    const next = !isBookmarked;
    localStorage.setItem(`bookmarked_${program.id}`, next ? "true" : "false");
    setIsBookmarked(next);
    window.dispatchEvent(new Event("status-changed"));
    showToast(next ? `Bookmarked ${program.name}` : "Removed from bookmarks", "success");
  };

  const benefits = [
    program.keyBenefit,
    "Access to exclusive workshops and webinars",
    "Certificate of completion and digital badge",
    "Networking with professionals from top tech companies",
    "Priority consideration for internships and full-time roles",
  ];

  const eligibilityPoints = [
    program.eligibility,
    "Basic understanding of the relevant technology domain",
    "Commitment to complete the program requirements",
    "Active student enrollment at an accredited institution",
  ];

  let timeline: { label: string; date: string; done: boolean; description?: string }[] = [
    { label: "Applications Open", date: "Ongoing", done: true },
    { label: "Application Deadline", date: formatDate(program.deadline), done: false },
    { label: "Selection Announcement", date: "4–6 weeks after deadline", done: false },
    { label: "Program Start", date: "Rolling basis", done: false },
    { label: "Completion & Certificate", date: `After ${program.duration}`, done: false },
  ];

  if (program.slug === "girlscript-summer-of-code") {
    timeline = [
      {
        label: "Launch Event + Applications Open",
        date: "24th March 2026",
        description: "GSSoC 2026 kicks off live with walkthroughs and bonus sessions.",
        done: true,
      },
      {
        label: "Selections",
        date: "Early April 2026",
        description: "Contributors, mentors, and ambassadors are confirmed for the cohort.",
        done: true,
      },
      {
        label: "Onboarding & Kick-off",
        date: "April 2026",
        description: "Projects go live and contributors select their open-source issues.",
        done: true,
      },
      {
        label: "Contribution Period",
        date: "May to June 2026",
        description: "Main coding window: submit PRs, learn reviews, and earn leaderboard points.",
        done: true,
      },
      {
        label: "Final Evaluations & Results",
        date: "June to July 2026",
        description: "Contributions are evaluated and top contributors are recognized.",
        done: false,
      },
    ];
  }

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-20">
      <div className="style-swiss style-aurora border-b-2 border-[#111111] py-14 px-4">
        <div className="container-narrow">
          <Link
            href="/programs"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4E463D] hover:text-[#D9541E] transition-colors mb-7"
          >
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
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-[#EAE3D2] text-[#111111] border border-[#111111]/20">
                  {program.category}
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">{program.name}</h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">by {program.provider}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-[#4E463D] mb-8">
            <span className="flex items-center gap-1.5"><Clock size={14} className="text-[#D9541E]" /> {program.duration}</span>
            <span className="flex items-center gap-1.5"><Calendar size={14} className="text-[#D9541E]" /> Deadline: {formatDate(program.deadline)}</span>
            {program.applicants && (
              <span className="flex items-center gap-1.5">
                <Users size={14} className="text-[#D9541E]" /> {program.applicants.toLocaleString()}+ applicants
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <a
              href={program.website}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gradient px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
            >
              Apply on Official Website <ExternalLink size={15} />
            </a>
            <button
              type="button"
              onClick={handleBookmark}
              aria-label={isBookmarked ? "Remove bookmark" : "Bookmark program"}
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
            <StatusSelector id={program.id} />
          </div>
        </div>
      </div>

      <div className="container-narrow py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            <GenericSection title="Overview">
              <p className="text-[#4E463D] leading-relaxed">{program.description}</p>
            </GenericSection>
            <GenericSection title="Eligibility">
              <ul className="space-y-3">
                {eligibilityPoints.map((point, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-[#4E463D]">
                    <CheckCircle2 size={16} className="text-[#D9541E] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </GenericSection>
            <GenericSection title="What You Get">
              <ul className="space-y-3">
                {benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-[#4E463D]">
                    <Gift size={15} className="text-[#D9541E] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </GenericSection>
            <GenericSection title="Timeline">
              <div className="space-y-6">
                {timeline.map((item, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div
                      className={cn(
                        "w-3.5 h-3.5 rounded-full mt-1 shrink-0 border-2",
                        item.done ? "bg-[#D9541E] border-[#111111]" : "bg-transparent border-[#111111]/25"
                      )}
                    />
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-[#111111]">{item.label}</p>
                      <p className="text-xs font-mono text-[#D9541E] font-semibold">{item.date}</p>
                      {item.description && (
                        <p className="text-xs text-[#4E463D] mt-1.5 leading-relaxed max-w-2xl">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </GenericSection>
          </div>

          <div className="space-y-5">
            <div className="style-retro p-5 space-y-4">
              <h3 className="font-display font-bold text-base text-[#111111]">Quick Info</h3>
              <div className="space-y-3 text-sm">
                <InfoRow label="Provider" value={program.provider} />
                <InfoRow label="Category" value={program.category} />
                <InfoRow label="Duration" value={program.duration} />
                <InfoRow label="Difficulty" value={program.difficulty} />
                <InfoRow label="Deadline" value={formatDate(program.deadline)} />
              </div>
            </div>
            <div className="style-editorial-card p-5">
              <h3 className="font-display font-bold text-sm text-[#111111] mb-3">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {program.tags.map((tag) => (
                  <span key={tag} className="text-xs font-mono px-2.5 py-1 rounded-full bg-[#EAE3D2] text-[#111111] border border-[#111111]/15">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="style-minimal p-5">
              <h3 className="font-display font-bold text-sm text-[#111111] mb-3">Official Resources</h3>
              <a
                href={program.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm font-bold text-[#D9541E] hover:underline"
              >
                <Globe size={14} /> Official Website <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-14 pt-10 border-t border-[#111111]/15">
            <h2 className="font-display text-2xl font-bold text-[#111111] mb-6">Related Programs</h2>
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

function GenericSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="style-editorial-card p-6">
      <h2 className="font-display text-lg font-bold text-[#111111] mb-4 pb-2 border-b border-[#111111]/15">
        {title}
      </h2>
      {children}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[#4E463D]">{label}</span>
      <span className="font-bold text-[#111111] text-right">{value}</span>
    </div>
  );
}

// ─────────────────────────────────────────
// Naukri Campus Ambassador Custom Page
// ─────────────────────────────────────────

function NaukriAmbassadorPage() {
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
          <div className="flex flex-wrap gap-6 text-sm text-[#4E463D]">
            <span className="flex items-center gap-2">
              <Globe size={14} className="text-[#D9541E]" />
              <a
                href="https://www.naukri.com/campus/ambassador-program"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#D9541E] underline underline-offset-2 font-semibold text-[#111111]"
              >
                Official Program Website
              </a>
            </span>
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-8">
        <div className="style-editorial-card p-6">
          <h2 className="font-display text-lg font-bold text-[#111111] mb-4">About the Program</h2>
          <p className="text-sm text-[#4E463D] leading-relaxed">
            The Naukri Campus Ambassador Program is designed for students building leadership, communication, and community-organizing skills while earning official recognition, merchandise, and rewards.
          </p>
        </div>

        <div className="style-retro p-6">
          <h2 className="font-display text-lg font-bold text-[#111111] mb-6">How to Join</h2>
          <div className="space-y-6">
            <div className="p-5 rounded-xl border-2 border-[#111111] bg-[#FAF6ED]">
              <span className="style-graffiti text-xs font-mono px-2.5 py-1 uppercase inline-block mb-3">
                Step 1
              </span>
              <p className="text-sm text-[#111111] font-semibold mb-4">
                Sign up for the Naukri Campus Contest using the referral link.
              </p>
              <a
                href="https://www.naukri.com/campus/contests/digiquezt-sharp-1-seo-and-sem-basics-contest-event-36479?action=enrol&referral=e36479-rUAOZYY-psap&uapp=801&utm_source=share_desktop&utm_medium=referral"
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
        </div>

        <div className="style-minimal p-6">
          <h2 className="font-display text-lg font-bold text-[#111111] mb-6">Why Join?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              "Build your professional network",
              "Gain leadership experience",
              "Improve communication and marketing skills",
              "Receive certificates and recognition",
              "Earn exclusive merchandise and vouchers",
              "Become part of the Naukri Campus student community",
            ].map((highlight) => (
              <div key={highlight} className="flex items-start gap-3 text-sm text-[#4E463D]">
                <CheckCircle2 size={16} className="text-[#D9541E] shrink-0 mt-0.5" />
                <span>{highlight}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="style-victorian p-6">
          <h2 className="font-display text-lg font-bold text-[#111111] mb-6">Rewards & Benefits</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              { name: "iPhone", icon: <Smartphone size={18} className="text-[#D9541E]" /> },
              { name: "iPad", icon: <Tablet size={18} className="text-[#111111]" /> },
              { name: "AirPods", icon: <Headphones size={18} className="text-[#D9541E]" /> },
              { name: "SAP Summer Squad Welcome Certificate", icon: <FileText size={18} className="text-[#111111]" /> },
              { name: "SAP Summer Squad 50 Points Certificate", icon: <FileText size={18} className="text-[#D9541E]" /> },
              { name: "SAP Summer Squad 250 Points Certificate", icon: <FileText size={18} className="text-[#111111]" /> },
              { name: "Ambassador Certificate", icon: <Star size={18} className="text-[#D9541E]" /> },
              { name: "Letter of Recommendation", icon: <FileText size={18} className="text-[#111111]" /> },
              { name: "Amazon Voucher – ₹1,000", icon: <Gift size={18} className="text-[#D9541E]" /> },
              { name: "Amazon Voucher – ₹1,500", icon: <Gift size={18} className="text-[#111111]" /> },
              { name: "Amazon Voucher – ₹4,000", icon: <Gift size={18} className="text-[#D9541E]" /> },
              { name: "Amazon Voucher – Up to ₹25,000", icon: <Gift size={18} className="text-[#111111]" /> },
              { name: "NC Branded T-Shirt", icon: <ShoppingBag size={18} className="text-[#D9541E]" /> },
              { name: "NC Branded Bag", icon: <ShoppingBag size={18} className="text-[#111111]" /> },
              { name: "NC Merch Kit", icon: <Gift size={18} className="text-[#D9541E]" /> },
              { name: "Wireless Headphones", icon: <Headphones size={18} className="text-[#111111]" /> },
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
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// AWS Student Builder Campus Leaders Custom Page
// ─────────────────────────────────────────

function AWSSBCLPage({ program }: { program: (typeof programs)[0] }) {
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
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-8">
            <div className="shrink-0 bg-[#FAF6ED] p-2 rounded-2xl border-2 border-[#111111] shadow-[4px_4px_0_#D9541E]">
              <Image
                src={program.providerLogo || ""}
                alt="AWS Logo"
                width={100}
                height={100}
                className="object-contain w-[100px] h-[100px]"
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
                  Ambassador
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111] leading-tight mb-1">
                AWS Student Builder
                <span className="block text-[#D9541E] font-mono">Campus Leaders (SBCL)</span>
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">by Amazon Web Services</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-[#4E463D]">
            <span className="flex items-center gap-2">
              <Clock size={14} className="text-[#D9541E]" />
              12 Weeks (8–10 hours per week)
            </span>
            <span className="flex items-center gap-2">
              <Globe size={14} className="text-[#D9541E]" />
              Active in: USA, India, Brazil
            </span>
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-8">
        <div className="style-editorial-card p-6 md:p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#111111]">Overview</h2>
          <p className="text-sm text-[#4E463D] leading-relaxed">
            AWS Student Builder Campus Leaders (SBCL) are paid, part-time student ambassadors who bring AWS Builder Center to life on their campuses — hosting events, sharing tutorials, and mentoring peer builders.
          </p>
        </div>

        <div className="style-minimal p-6 md:p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#111111]">What will you do as a Campus Leader?</h2>
          <ul className="space-y-3">
            {[
              "Share AWS Builder Center resources with peers and help them launch projects.",
              "Develop and publish demos, workshops, and cloud builder guides.",
              "Host on-campus sessions, study jams, and hands-on cloud meetups.",
            ].map((task) => (
              <li key={task} className="flex items-start gap-3 text-sm text-[#4E463D]">
                <CheckCircle2 size={16} className="text-[#D9541E] shrink-0 mt-0.5" />
                <span>{task}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="style-retro p-6 md:p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#111111]">Program Benefits</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: "Paid Part-Time Role", desc: "A competitive stipend for representing AWS on campus." },
              { title: "Hands-on Cloud Skills", desc: "Practical experience with AWS builder tools and architecture." },
              { title: "Career Progression", desc: "Pathways for future renewals and group leadership." },
              { title: "Ongoing Coaching", desc: "Direct mentorship and training sessions." },
            ].map((benefit) => (
              <div key={benefit.title} className="p-4 rounded-xl border border-[#111111]/20 bg-[#FAF6ED]">
                <h3 className="font-display font-bold text-sm text-[#111111] flex items-center gap-2">
                  <Gift size={15} className="text-[#D9541E]" />
                  {benefit.title}
                </h3>
                <p className="text-xs text-[#4E463D] mt-1 leading-relaxed">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="style-popart p-6 md:p-8 space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold text-[#111111]">How to Apply</h2>
            <p className="text-sm text-[#4E463D] mt-1">
              Applications are rolling across USA, India, and Brazil.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] space-y-3">
              <h3 className="font-display font-bold text-sm text-[#111111]">Path A: Referral Application</h3>
              <p className="text-xs text-[#4E463D] leading-relaxed">
                Apply via the Cloud Loop facilitator referral intake form.
              </p>
              <a
                href="https://forms.gle/2WbSMSpwX9nKUpoz6"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-burnt inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm min-h-[44px]"
              >
                Apply via Referral <ExternalLink size={13} />
              </a>
            </div>
            <div className="p-5 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] space-y-3">
              <h3 className="font-display font-bold text-sm text-[#111111]">Path B: Direct Application</h3>
              <p className="text-xs text-[#4E463D] leading-relaxed">
                Apply directly through the official AWS developer portal.
              </p>
              <a
                href="https://aws.amazon.com/developer/community/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gradient inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm min-h-[44px]"
              >
                AWS Student Groups Portal <ExternalLink size={13} />
              </a>
            </div>
          </div>
          <div className="pt-4 border-t border-[#111111]/15 text-xs text-[#4E463D]">
            Questions? Email{" "}
            <a href="mailto:StudentBuilders@amazon.com" className="font-bold text-[#D9541E] hover:underline">
              StudentBuilders@amazon.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// AWS Student Builder Group Leaders Custom Page
// ─────────────────────────────────────────

function AWSSBGLPage({ program }: { program: (typeof programs)[0] }) {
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
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-8">
            <div className="shrink-0 bg-[#FAF6ED] p-2 rounded-2xl border-2 border-[#111111] shadow-[4px_4px_0_#D9541E]">
              <Image
                src={program.providerLogo || ""}
                alt="AWS Logo"
                width={100}
                height={100}
                className="object-contain w-[100px] h-[100px]"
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
                  Ambassador
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111] leading-tight mb-1">
                AWS Student Builder
                <span className="block text-[#D9541E] font-mono">Group Leaders (SBGL)</span>
              </h1>
              <p className="text-[#4E463D] font-mono text-sm mt-1">by Amazon Web Services</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-[#4E463D]">
            <span className="flex items-center gap-2">
              <Clock size={14} className="text-[#D9541E]" />
              Flexible / Ongoing Commitment
            </span>
            <span className="flex items-center gap-2">
              <Globe size={14} className="text-[#D9541E]" />
              Active in: USA, India, Brazil, and worldwide
            </span>
          </div>
        </div>
      </div>

      <div className="container-narrow py-12 space-y-8">
        <div className="style-editorial-card p-6 md:p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#111111]">Overview</h2>
          <p className="text-sm text-[#4E463D] leading-relaxed">
            AWS Student Builder Group Leaders (SBGL) establish, run, and grow official AWS Student Builder Groups at university campuses worldwide with AWS credits, event kits, and developer advocate guidance.
          </p>
        </div>

        <div className="style-minimal p-6 md:p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#111111]">Responsibilities</h2>
          <ul className="space-y-3">
            {[
              "Launch and lead an official AWS Student Builder Group on campus.",
              "Coordinate study jams, certification prep, and hands-on lab workshops.",
              "Host speaker sessions, demos, and campus buildathons.",
            ].map((task) => (
              <li key={task} className="flex items-start gap-3 text-sm text-[#4E463D]">
                <CheckCircle2 size={16} className="text-[#D9541E] shrink-0 mt-0.5" />
                <span>{task}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="style-popart p-6 md:p-8 space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold text-[#111111]">Apply to Lead on Your Campus</h2>
            <p className="text-sm text-[#4E463D] mt-1">
              Applications are reviewed on a rolling basis.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] space-y-3">
              <h3 className="font-display font-bold text-sm text-[#111111]">Path A: Referral Application</h3>
              <p className="text-xs text-[#4E463D] leading-relaxed">
                Apply via the Cloud Loop facilitator referral intake form.
              </p>
              <a
                href="https://forms.gle/39m9vHB8LHLtceoR9"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-burnt inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm min-h-[44px]"
              >
                Apply via Referral <ExternalLink size={13} />
              </a>
            </div>
            <div className="p-5 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] space-y-3">
              <h3 className="font-display font-bold text-sm text-[#111111]">Path B: Direct Application</h3>
              <p className="text-xs text-[#4E463D] leading-relaxed">
                Apply directly through the official AWS Developer portal.
              </p>
              <a
                href="https://aws.amazon.com/developer/community/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gradient inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm min-h-[44px]"
              >
                AWS Student Groups Portal <ExternalLink size={13} />
              </a>
            </div>
          </div>
          <div className="pt-4 border-t border-[#111111]/15 text-xs text-[#4E463D]">
            Questions? Email{" "}
            <a href="mailto:StudentBuilders@amazon.com" className="font-bold text-[#D9541E] hover:underline">
              StudentBuilders@amazon.com
            </a>
          </div>
        </div>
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
  if (!program) notFound();

  const related = (livePrograms.length > 0 ? livePrograms : programs)
    .filter((p) => p.id !== program.id && (p.provider === program.provider || p.category === program.category))
    .slice(0, 3);

  if (slug === "google-cloud-arcade") {
    return (
      <ArcadeFacilitatorPage
        program={program as typeof program & { registrationForm?: string; facilitatorCode?: string }}
      />
    );
  }

  if (slug === "naukri-campus-ambassador-program") {
    return <NaukriAmbassadorPage />;
  }

  if (slug === "aws-student-builder-campus-leaders") {
    return <AWSSBCLPage program={program} />;
  }

  if (slug === "aws-student-builder-group-leaders") {
    return <AWSSBGLPage program={program} />;
  }

  return <GenericProgramPage program={program} related={related} />;
}
