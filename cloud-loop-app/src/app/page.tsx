"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight, Search, Sparkles, Zap, Globe, Briefcase, Award, Building2,
  BadgeCheck, Users, ChevronDown, Quote, CheckCircle2, AlertCircle, Terminal
} from "lucide-react";
import { ProgramCard } from "@/features/programs";
import { EventCard } from "@/features/events";
import { InternshipCard } from "@/features/internships";
import { JobCard } from "@/features/jobs";
import { benefitGroups } from "@/features/insider/data/benefits";
import { successStories, categories, faqs } from "@/features/community";
import { useOpportunities } from "@/components/providers/OpportunitiesProvider";
import { RevealOnScroll, ParallaxLayer, Tilt3DCard } from "@/components/ui/MotionPrimitives";
import { useToast } from "@/components/common/Toast";
import { cn } from "@/lib/utils";

const iconMap: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Award,
  Calendar: Users,
  Briefcase,
  Building2,
  BadgeCheck,
  Users,
};

export default function HomePage() {
  const router = useRouter();
  const { programs, events, internships, jobs, totalOpportunitiesCount } = useOpportunities();
  const { showToast } = useToast();

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterState, setNewsletterState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [newsletterMsg, setNewsletterMsg] = useState("");

  const featured = programs.filter((p) => p.featured).slice(0, 3);
  const trending = programs.slice(0, 6);

  const countByCat: Record<string, number> = {
    programs: programs.length,
    events: events.length,
    internships: internships.length,
    jobs: jobs.length,
    "gsf-insider": 48,
    community: 3,
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      showToast("Enter a keyword such as Python, Cloud, or Intern to search.", "error");
      return;
    }
    router.push(`/jobs?search=${encodeURIComponent(q)}`);
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterState("error");
      setNewsletterMsg("Please enter a valid university or personal email.");
      showToast("Please enter a valid email address.", "error");
      return;
    }

    setNewsletterState("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not subscribe.");

      setNewsletterState("success");
      setNewsletterMsg("Subscribed! Expect our Friday opportunity digest in your inbox.");
      setNewsletterEmail("");
      showToast("Subscribed to GSF RADAR Weekly Digest!", "success");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Subscription failed. Please try again.";
      setNewsletterState("error");
      setNewsletterMsg(msg);
      showToast(msg, "error");
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111]">
      {/* ── HERO: Swiss Grid + Aurora Warm Wash + Vector Orbit Art + Y2K Pill + Clay Search + Pixel Telemetry + Handwritten Script ── */}
      <section className="relative min-h-[92dvh] flex flex-col items-center justify-center text-center px-4 pt-28 pb-20 overflow-hidden bg-[#F3EEE3] style-swiss style-aurora">
        {/* Parallax Ambient Aurora Orbs */}
        <ParallaxLayer offset={55} className="pointer-events-none absolute top-16 -left-24 opacity-50">
          <div className="w-80 h-80 rounded-full bg-[#D9541E]/22 blur-3xl animate-aurora" />
        </ParallaxLayer>
        <ParallaxLayer offset={-50} className="pointer-events-none absolute bottom-12 -right-24 opacity-45">
          <div className="w-96 h-96 rounded-full bg-[#D9541E]/16 blur-3xl animate-aurora" />
        </ParallaxLayer>

        {/* Custom Vector Art Orbiting Geometry (top right) */}
        <ParallaxLayer offset={-25} className="pointer-events-none absolute top-24 right-8 lg:right-16 hidden md:block">
          <div className="relative animate-spin-slow opacity-70" aria-hidden="true">
            <svg width="132" height="132" viewBox="0 0 132 132" fill="none">
              <circle cx="66" cy="66" r="58" stroke="#111111" strokeWidth="1.5" strokeDasharray="6 6" />
              <circle cx="66" cy="66" r="36" stroke="#D9541E" strokeWidth="2" />
              <rect x="61" y="4" width="10" height="10" fill="#111111" />
              <circle cx="116" cy="40" r="7" fill="#D9541E" stroke="#111111" strokeWidth="2" />
              <path d="M66 48 L70 62 L84 66 L70 70 L66 84 L62 70 L48 66 L62 62 Z" fill="#111111" />
            </svg>
          </div>
        </ParallaxLayer>

        {/* Surreal Organic Floating Vector Arch (bottom left) */}
        <ParallaxLayer offset={30} className="pointer-events-none absolute bottom-20 left-8 lg:left-14 hidden md:block">
          <div className="animate-float-soft opacity-65" aria-hidden="true">
            <svg width="96" height="96" viewBox="0 0 96 96" fill="none">
              <path
                d="M16 74 C16 32, 42 16, 76 22 C82 54, 60 82, 16 74 Z"
                fill="#D9541E"
                fillOpacity="0.16"
                stroke="#111111"
                strokeWidth="2"
              />
              <circle cx="48" cy="48" r="10" fill="#D9541E" stroke="#111111" strokeWidth="2" />
            </svg>
          </div>
        </ParallaxLayer>

        <div className="relative z-10 max-w-4xl mx-auto w-full">
          {/* Y2K Specular Chrome-Cream Pill Capsule */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 style-y2k text-xs mb-7"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" fill="#111111" />
            </svg>
            <span className="font-mono tracking-wider uppercase">
              {totalOpportunitiesCount}+ Curated Student Opportunities
            </span>
          </motion.div>

          {/* Editorial Headline + Handwritten Script Accent */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.32, 0.72, 0, 1] }}
            className="font-display text-4xl sm:text-6xl md:text-7xl font-black tracking-tight leading-[1.05] mb-6 text-[#111111]"
          >
            Discover Every{" "}
            <span className="text-[#D9541E] handwritten-underline">Student Opportunity.</span>
            <br />
            <span className="font-script text-5xl sm:text-7xl md:text-8xl font-bold text-[#111111]">
              Built for Momentum.
            </span>
          </motion.h1>

          {/* Clean Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: [0.32, 0.72, 0, 1] }}
            className="text-base sm:text-xl text-[#4E463D] max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Google Cloud Arcade, Microsoft Student Ambassadors, IBM Z, Adobe, Naukri Campus, and HackerRank — plus hackathons, internships, jobs, and 48 GSF Insider perks.
          </motion.p>

          {/* CTAs with tactile spring hover & trailing circular glyph */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: [0.32, 0.72, 0, 1] }}
            className="flex flex-col sm:flex-row gap-3.5 justify-center mb-12 relative"
          >
            <Link
              href="/programs"
              className="group btn-gradient pl-7 pr-3 py-2.5 rounded-full text-sm sm:text-base inline-flex items-center gap-3 justify-center min-h-[48px]"
            >
              <span>Explore Programs</span>
              <span className="w-8 h-8 rounded-full bg-[#D9541E] text-[#111111] flex items-center justify-center group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
                <ArrowRight size={16} />
              </span>
            </Link>
            <Link
              href="/internships"
              className="btn-burnt px-7 py-3 rounded-full text-sm sm:text-base inline-flex items-center gap-2 justify-center min-h-[48px]"
            >
              Browse Openings
            </Link>
          </motion.div>

          {/* Clay Style Double-Shell Tactile Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32, ease: [0.32, 0.72, 0, 1] }}
            className="relative max-w-2xl mx-auto style-clay p-2"
          >
            <form
              onSubmit={handleHeroSearch}
              className="bg-[#FAF6ED] border border-[#111111]/12 rounded-[20px] flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 sm:px-3.5 sm:py-2"
            >
              <div className="flex items-center gap-2.5 flex-1 min-w-0 px-2">
                <Search size={19} className="text-[#D9541E] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search roles, skills, or companies (e.g. Python, Cloud)..."
                  className="flex-1 min-w-0 bg-transparent text-[#111111] placeholder:text-[#4E463D]/70 text-sm focus:outline-none py-2"
                  aria-label="Search opportunities"
                />
              </div>
              <button
                type="submit"
                className="btn-gradient px-6 py-2.5 rounded-xl text-sm shrink-0 cursor-pointer min-h-[44px]"
              >
                Search
              </button>
            </form>
          </motion.div>

          {/* Pixel Art Stepped Telemetry Blocks */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.4, ease: [0.32, 0.72, 0, 1] }}
            className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto"
          >
            {[
              { label: "Programs", count: programs.length, icon: Zap, href: "/programs" },
              { label: "Events", count: events.length, icon: Globe, href: "/events" },
              { label: "Internships", count: internships.length, icon: Briefcase, href: "/internships" },
              { label: "Jobs", count: jobs.length, icon: Building2, href: "/jobs" },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <Link
                  key={stat.label}
                  href={stat.href}
                  className="style-pixel px-3 py-2.5 flex items-center justify-between gap-2 text-left group"
                >
                  <div>
                    <p className="font-mono text-base sm:text-lg font-black text-[#111111] leading-none">
                      {stat.count}+
                    </p>
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[#4E463D] mt-1 group-hover:text-[#D9541E] transition-colors">
                      {stat.label}
                    </p>
                  </div>
                  <Icon size={15} className="text-[#D9541E] shrink-0" />
                </Link>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── SECTION 1: FEATURED PROGRAMS (Collage Art + Graffiti Tag Stickers + Vector Frame) ── */}
      <section className="section-padding bg-[#EAE3D2] border-t-2 border-[#111111] relative">
        <div className="container-narrow">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-block px-3 py-1 text-[11px] font-mono uppercase tracking-widest style-graffiti mb-3">
                Featured Picks
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-[#111111] leading-tight">
                Spotlight Programs
              </h2>
              <p className="text-sm text-[#4E463D] mt-1.5 max-w-lg">
                High-impact technical cohorts, global fellowships, and ambassador tracks curated for ambitious students.
              </p>
            </div>
            <Link
              href="/programs"
              className="shrink-0 text-sm font-bold text-[#111111] hover:text-[#D9541E] transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              View all programs <ArrowRight size={15} className="text-[#D9541E]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {featured.map((program, i) => (
              <RevealOnScroll key={program.id} delay={i * 0.08}>
                <div
                  className={cn(
                    "collage-tape h-full rounded-lg",
                    i % 2 === 0 ? "collage-tilt-left" : "collage-tilt-right"
                  )}
                >
                  <ProgramCard program={program} featured variant="collage" />
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 2: POPULAR RIGHT NOW (Editorial Magazine Broadsheet Rules) ── */}
      <section className="section-padding bg-[#F3EEE3] style-editorial">
        <div className="container-narrow">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 mb-8 border-b-2 border-[#111111]">
            <div>
              <div className="flex items-center gap-3 text-[11px] font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-2">
                <span>VOL. 26 // EDITION</span>
                <span className="h-1 w-8 bg-[#111111]" />
                <span className="text-[#111111]">TRENDING THIS WEEK</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-[#111111]">
                Popular Right Now
              </h2>
            </div>
            <Link
              href="/programs"
              className="shrink-0 text-sm font-bold text-[#D9541E] hover:text-[#111111] transition-colors inline-flex items-center gap-1.5"
            >
              Browse full catalog <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {trending.map((program, i) => (
              <RevealOnScroll key={program.id} delay={Math.min(i * 0.06, 0.25)}>
                <ProgramCard program={program} variant="editorial" />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 3: UPCOMING HACKATHONS & EVENTS (Futuristic Blueprint Grid & HUD Reticles) ── */}
      <section className="section-padding style-futuristic">
        <div className="container-narrow">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-2">
                <span className="inline-block w-2 h-2 bg-[#D9541E] animate-pulse" />
                LIVE SCHEDULE MATRIX
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-[#111111]">
                Upcoming Hackathons & Events
              </h2>
              <p className="text-sm text-[#4E463D] mt-1.5 max-w-lg">
                Global competitions, buildathons, and developer summits where ideas turn into shipped products.
              </p>
            </div>
            <Link
              href="/events"
              className="btn-burnt px-4 py-2 rounded-lg text-xs inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              Explore Events <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {events.slice(0, 3).map((event, i) => (
              <RevealOnScroll key={event.id} delay={i * 0.08}>
                <EventCard event={event} variant="futuristic" />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 4: LATEST INTERNSHIPS (Retro Warm Analog Cards & Serial Indexing) ── */}
      <section className="section-padding bg-[#EAE3D2] border-b-2 border-[#111111]">
        <div className="container-narrow">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <span className="inline-block px-2.5 py-0.5 border border-[#111111] bg-[#EDE4D0] text-[11px] font-mono font-bold uppercase tracking-widest text-[#111111] shadow-[2px_2px_0_#D9541E] mb-3">
                ARCHIVED VERIFIED // NO. 01–04
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-[#111111]">
                Latest Internship Openings
              </h2>
              <p className="text-sm text-[#4E463D] mt-1.5 max-w-lg">
                Paid remote, hybrid, and onsite student internships across top engineering teams.
              </p>
            </div>
            <Link
              href="/internships"
              className="shrink-0 text-sm font-bold text-[#D9541E] hover:text-[#111111] transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              All internships <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {internships.slice(0, 4).map((internship, i) => (
              <RevealOnScroll key={internship.id} delay={i * 0.07}>
                <InternshipCard internship={internship} variant="retro" />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 5: FRESHER & ENTRY-LEVEL JOBS (Pop Art Halftone Banner + Cyberpunk Scanline Cards) ── */}
      <section className="section-padding bg-[#F3EEE3]">
        <div className="container-narrow">
          <div className="style-popart p-6 sm:p-8 mb-9 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#111111] text-[#F3EEE3] font-mono text-[10px] font-bold uppercase tracking-widest mb-2.5">
                <Terminal size={12} className="text-[#D9541E]" />
                SYS // GRADUATE CAREERS
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-[#111111]">
                Fresher & Entry-Level Jobs
              </h2>
              <p className="text-sm text-[#4E463D] mt-1 max-w-lg">
                Full-time software, cloud, AI/ML, and security roles welcoming recent graduates.
              </p>
            </div>
            <Link
              href="/jobs"
              className="btn-gradient px-5 py-2.5 rounded-xl text-sm inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
            >
              View All Jobs <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {jobs.slice(0, 4).map((job, i) => (
              <RevealOnScroll key={job.id} delay={i * 0.07}>
                <JobCard job={job} variant="cyberpunk" />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 6: GSF INSIDER (Victorian Engraved Filigree Honor Frames) ── */}
      <section className="section-padding bg-[#EAE3D2] border-y-2 border-[#111111]">
        <div className="container-narrow">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#D9541E] mb-2 block">
                ◆ GSF Insider • 2027 Student Vault ◆
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-[#111111]">
                48 Student ID Benefits You Should Not Miss
              </h2>
              <p className="text-sm text-[#4E463D] mt-1.5 max-w-lg">
                Your student ID unlocks premium AI tools, cloud credits, developer packs, hardware pricing, and learning hubs.
              </p>
            </div>
            <Link
              href="/gsf-insider/48-student-id-benefits-2027"
              className="btn-burnt px-5 py-2.5 rounded-full text-xs inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              View All 48 Benefits <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {benefitGroups.slice(0, 4).map((group, i) => (
              <RevealOnScroll key={group.category} delay={i * 0.06}>
                <Tilt3DCard className="h-full">
                  <Link href="/gsf-insider/48-student-id-benefits-2027" className="block h-full group">
                    <div className="style-victorian p-5 h-full flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <span className="text-2xl">{group.emoji}</span>
                        <span className="style-pixel px-2 py-0.5 text-[10px] font-bold text-[#111111]">
                          {group.items.length} Perks
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-[#111111] group-hover:text-[#D9541E] transition-colors">
                        {group.category}
                      </h3>
                      <p className="text-xs text-[#4E463D] flex-1 leading-relaxed">{group.tagline}</p>
                      <ul className="space-y-1 text-xs font-mono text-[#111111] pt-2 border-t border-[#111111]/12">
                        {group.items.slice(0, 3).map((b) => (
                          <li key={b.id} className="truncate">
                            • {b.title}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Link>
                </Tilt3DCard>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 7: BROWSE BY CATEGORY (Surreal Organic Asymmetric Tiles + Vector Art Icons) ── */}
      <section className="section-padding bg-[#F3EEE3] overflow-hidden">
        <div className="container-narrow">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-2 block">
                Discovery Verticals
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-[#111111]">
                Explore by Category
              </h2>
              <p className="text-sm text-[#4E463D] mt-1.5 max-w-lg">
                Jump straight into any opportunity track tailored for students.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat, i) => {
              const Icon = iconMap[cat.icon] || Award;
              return (
                <RevealOnScroll key={cat.id} delay={i * 0.05}>
                  <Link
                    href={cat.href}
                    className="style-surreal p-5 flex flex-col gap-3 group h-full block"
                  >
                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-[#D9541E]/15 border-2 border-[#111111] group-hover:bg-[#D9541E] group-hover:rotate-6 transition-all">
                      <Icon size={18} className="text-[#111111]" />
                    </div>
                    <div>
                      <p className="font-display font-bold text-base text-[#111111] group-hover:text-[#D9541E] transition-colors">
                        {cat.name}
                      </p>
                      <p className="text-xs font-mono text-[#4E463D] mt-0.5">
                        {countByCat[cat.id] ?? 0}+ listed
                      </p>
                    </div>
                  </Link>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── SECTION 8: STUDENT SUCCESS STORIES (Bohemian Stitched Craft Frames + Handwritten Accents) ── */}
      <section className="section-padding bg-[#EAE3D2] border-t-2 border-[#111111]" id="stories">
        <div className="container-narrow">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <span className="font-script text-2xl font-bold text-[#D9541E] block leading-none mb-1">
                From campus to production
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-[#111111]">
                Students Who Made It
              </h2>
              <p className="text-sm text-[#4E463D] mt-1.5 max-w-lg">
                Real journeys from first open-source PRs and campus programs to engineering offers.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {successStories.map((story, i) => (
              <RevealOnScroll key={story.id} delay={i * 0.08}>
                <div className="style-bohemian p-6 h-full flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <Quote size={24} className="text-[#D9541E]" />
                    <span className="font-script text-lg text-[#D9541E] font-bold">
                      Verified Alumni
                    </span>
                  </div>
                  <p className="text-sm text-[#111111] leading-relaxed flex-1">
                    &quot;{story.quote}&quot;
                  </p>
                  <div className="flex items-center gap-3 pt-3 border-t border-dashed border-[#D9541E]/50">
                    <div className="w-10 h-10 rounded-full bg-[#111111] text-[#F3EEE3] border-2 border-[#D9541E] flex items-center justify-center font-bold text-sm shrink-0">
                      {story.name[0]}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-[#111111]">{story.name}</p>
                      <p className="text-xs text-[#4E463D]">{story.role}</p>
                      <p className="text-xs font-mono text-[#D9541E]">{story.university}</p>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 9: NEWSLETTER CTA (Maximalism Stacked Frames + Graffiti Sticker Badge + Aurora Glow) ── */}
      <section className="section-padding bg-[#F3EEE3] style-aurora">
        <div className="container-narrow">
          <RevealOnScroll>
            <div className="style-maximal p-8 sm:p-12 md:p-16 text-center relative overflow-hidden">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono style-graffiti mb-6">
                <Sparkles size={13} />
                <span>FREE FRIDAY DIGEST</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black text-[#111111] mb-4">
                Never Miss a High-Impact Deadline
              </h2>
              <p className="text-[#4E463D] max-w-lg mx-auto mb-8 text-base">
                Every Friday morning — verified student programs, internships, and hackathons delivered straight to your inbox.
              </p>

              <form
                onSubmit={handleNewsletterSubmit}
                noValidate
                className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto"
              >
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterState !== "idle") setNewsletterState("idle");
                  }}
                  placeholder="student@university.edu"
                  className="flex-1 px-4 py-3 rounded-xl bg-[#F3EEE3] border-2 border-[#111111] text-[#111111] placeholder:text-[#4E463D]/70 text-sm focus:outline-none focus:border-[#D9541E] min-h-[48px]"
                  aria-label="Email for newsletter"
                  required
                />
                <button
                  type="submit"
                  disabled={newsletterState === "loading"}
                  className="btn-burnt px-6 py-3 rounded-xl text-sm whitespace-nowrap cursor-pointer min-h-[48px] disabled:opacity-50"
                >
                  {newsletterState === "loading" ? "Subscribing..." : "Subscribe Free"}
                </button>
              </form>

              {newsletterState === "success" && (
                <p className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EAE3D2] border border-[#111111] text-xs font-bold text-[#111111]" role="status">
                  <CheckCircle2 size={15} className="text-[#D9541E]" />
                  <span>{newsletterMsg}</span>
                </p>
              )}
              {newsletterState === "error" && (
                <p className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D9541E]/20 border border-[#D9541E] text-xs font-bold text-[#111111]" role="alert">
                  <AlertCircle size={15} className="text-[#D9541E]" />
                  <span>{newsletterMsg}</span>
                </p>
              )}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ── SECTION 10: FAQ (Ultra-Clean Minimalism Accordion) ── */}
      <section className="section-padding bg-[#EAE3D2] border-t border-[#111111]/15" id="faq">
        <div className="container-narrow max-w-2xl">
          <div className="mb-8 text-center">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-2 block">
              Questions & Answers
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#111111]">
              Common Questions
            </h2>
            <p className="text-sm text-[#4E463D] mt-1.5">
              Clear answers about how GSF RADAR curates and tracks opportunities.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="style-minimal overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left cursor-pointer min-h-[56px]"
                  aria-expanded={openFaq === i}
                >
                  <span className="font-semibold text-sm text-[#111111]">{faq.q}</span>
                  <ChevronDown
                    size={16}
                    className={cn(
                      "shrink-0 text-[#D9541E] transition-transform duration-300",
                      openFaq === i && "rotate-180"
                    )}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 text-sm text-[#4E463D] leading-relaxed border-t border-[#111111]/10 pt-4">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
