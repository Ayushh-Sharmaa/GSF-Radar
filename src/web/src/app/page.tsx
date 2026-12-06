"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight, Search, Sparkles, Zap, Globe, Briefcase, Award, Building2,
  BadgeCheck, Users, ChevronDown, Quote, Palette, CheckCircle2, AlertCircle
} from "lucide-react";
import { ProgramCard } from "@/features/programs";
import { EventCard } from "@/features/events";
import { InternshipCard } from "@/features/internships";
import { JobCard } from "@/features/jobs";
import { CertificationCard } from "@/features/certifications";
import { successStories, categories, faqs } from "@/features/community";
import { useOpportunities } from "@/components/providers/OpportunitiesProvider";
import { DESIGN_STYLES, useDesignStyle } from "@/components/providers/DesignStyleProvider";
import { RevealOnScroll, ParallaxLayer } from "@/components/ui/MotionPrimitives";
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
  const { programs, events, internships, jobs, certifications, totalOpportunitiesCount } = useOpportunities();
  const { style, setStyle, setStudioOpen } = useDesignStyle();
  const { showToast } = useToast();

  const [openFaq, setOpenFaq] = useState<number | null>(null);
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
    certifications: certifications.length,
    community: 3,
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      showToast("Enter a keyword such as Python, Cloud, or Intern to search.", "error");
      return;
    }
    window.location.href = `/jobs?search=${encodeURIComponent(q)}`;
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
      showToast("Subscribed to Cloud Loop Weekly Digest!", "success");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Subscription failed. Please try again.";
      setNewsletterState("error");
      setNewsletterMsg(msg);
      showToast(msg, "error");
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111]">
      {/* ── HERO (Editorial + Aurora + Parallax + Vector Art + Swiss Grid) ── */}
      <section className="relative min-h-[92dvh] flex flex-col items-center justify-center text-center px-4 pt-28 pb-16 overflow-hidden bg-[#F3EEE3] ds-swiss aurora-bg">
        {/* Parallax Burnt Orange Floating Vector Orbs */}
        <ParallaxLayer offset={50} className="pointer-events-none absolute top-20 -left-24 opacity-45">
          <div className="w-72 h-72 rounded-full bg-[#D9541E]/20 blur-3xl" />
        </ParallaxLayer>
        <ParallaxLayer offset={-45} className="pointer-events-none absolute bottom-12 -right-24 opacity-45">
          <div className="w-80 h-80 rounded-full bg-[#D9541E]/15 blur-3xl" />
        </ParallaxLayer>

        {/* Subtle Custom Vector Art Orbit Emblem */}
        <div className="pointer-events-none absolute top-28 right-8 hidden lg:block opacity-35">
          <svg width="110" height="110" viewBox="0 0 110 110" fill="none" aria-hidden="true">
            <circle cx="55" cy="55" r="46" stroke="#111111" strokeWidth="1.5" strokeDasharray="5 5" />
            <circle cx="55" cy="55" r="28" stroke="#D9541E" strokeWidth="2" />
            <circle cx="94" cy="30" r="6" fill="#D9541E" stroke="#111111" strokeWidth="2" />
          </svg>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto w-full">
          {/* Y2K Specular + Pixel Counter Badge */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 ds-y2k text-xs mb-7 shadow-[3px_3px_0_#111111]"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#111111] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#111111]" />
            </span>
            <span className="font-mono tracking-wider">
              {totalOpportunitiesCount}+ CURATED STUDENT OPPORTUNITIES
            </span>
          </motion.div>

          {/* Editorial Headline + Handwritten Accent */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.32, 0.72, 0, 1] }}
            className="font-display text-4xl sm:text-6xl md:text-7xl font-black tracking-tight leading-[1.06] mb-6 text-[#111111]"
          >
            Discover Every{" "}
            <span className="text-[#D9541E] handwritten-underline">Student Opportunity.</span>
            <br />
            <span className="font-script text-5xl sm:text-7xl md:text-8xl font-bold text-[#111111]">
              One Editorial Hub.
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: [0.32, 0.72, 0, 1] }}
            className="text-base sm:text-xl text-[#4E463D] max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Google Cloud Arcade, MLSA, campus hackathons, paid internships, fresher jobs, and free industry certifications — curated for clarity.
          </motion.p>

          {/* CTAs with Button-in-Button trailing icon */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: [0.32, 0.72, 0, 1] }}
            className="flex flex-col sm:flex-row gap-3.5 justify-center mb-12"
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

          {/* Double-Bezel Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32, ease: [0.32, 0.72, 0, 1] }}
            className="relative max-w-2xl mx-auto bezel-outer"
          >
            <form
              onSubmit={handleHeroSearch}
              className="bezel-inner flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 p-2.5 sm:px-4 sm:py-2.5"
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

          <p className="text-xs text-[#4E463D] mt-4 flex flex-wrap items-center gap-4 justify-center font-mono">
            <span className="flex items-center gap-1 font-semibold"><Zap size={13} className="text-[#D9541E]" /> {programs.length} Programs</span>
            <span className="flex items-center gap-1 font-semibold"><Globe size={13} className="text-[#D9541E]" /> {events.length} Events</span>
            <span className="flex items-center gap-1 font-semibold"><Briefcase size={13} className="text-[#D9541E]" /> {internships.length} Internships</span>
            <span className="flex items-center gap-1 font-semibold"><Building2 size={13} className="text-[#D9541E]" /> {jobs.length} Jobs</span>
          </p>
        </div>
      </section>

      {/* ── 20 DESIGN STYLES SHOWCASE STRIP ── */}
      <section className="py-12 border-y-2 border-[#111111] bg-[#EAE3D2]">
        <div className="container-narrow">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-1.5">
                <Palette size={13} /> Interactive Aesthetic Matrix
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
                20 Built-In Visual Styles
              </h2>
              <p className="text-sm text-[#4E463D] mt-1">
                Switch any design style live across the entire site — all anchored to Cream <code className="font-mono text-[#111111]">#F3EEE3</code>, Ink <code className="font-mono text-[#111111]">#111111</code>, and Burnt Orange <code className="font-mono text-[#D9541E]">#D9541E</code>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStudioOpen(true)}
              className="btn-burnt px-4 py-2 rounded-full text-xs shrink-0 self-start md:self-auto cursor-pointer"
            >
              Open Full Studio
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {DESIGN_STYLES.map((item) => {
              const active = style === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStyle(item.id)}
                  className={cn(
                    "px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer",
                    active
                      ? "bg-[#111111] text-[#F3EEE3] border-[#111111] shadow-[2px_2px_0_#D9541E]"
                      : "bg-[#FAF6ED] text-[#111111] border-[#111111]/20 hover:border-[#D9541E] hover:text-[#D9541E]"
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Featured Programs (Collage / Maximalism Edge) ── */}
      <section className="section-padding bg-[#F3EEE3]">
        <div className="container-narrow">
          <SectionHeader
            label="Spotlight • Collage & Clay"
            title="Featured Student Programs"
            subtitle="Hand-picked programs from top tech companies. Competitive cohorts — apply early."
            href="/programs"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featured.map((program, i) => (
              <RevealOnScroll key={program.id} delay={i * 0.08}>
                <ProgramCard program={program} featured />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── Popular Programs (Clay / Minimalism Rhythm) ── */}
      <section className="section-padding bg-[#EAE3D2] ds-editorial">
        <div className="container-narrow">
          <SectionHeader
            label="Trending • Editorial"
            title="Popular Right Now"
            subtitle="Programs students are actively tracking and bookmarking this week."
            href="/programs"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {trending.map((program, i) => (
              <RevealOnScroll key={program.id} delay={Math.min(i * 0.06, 0.25)}>
                <ProgramCard program={program} />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── Upcoming Events (Futuristic / Pixel Accents) ── */}
      <section className="section-padding bg-[#F3EEE3] ds-futuristic border-x-0">
        <div className="container-narrow">
          <SectionHeader
            label="Events • Futuristic & Pixel"
            title="Upcoming Hackathons & Events"
            subtitle="Hackathons, competitions, bootcamps, and summits worth entering."
            href="/events"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {events.slice(0, 3).map((event, i) => (
              <RevealOnScroll key={event.id} delay={i * 0.08}>
                <EventCard event={event} />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── Latest Internships (Retro / Pop Art Contrast) ── */}
      <section className="section-padding bg-[#EAE3D2]">
        <div className="container-narrow">
          <SectionHeader
            label="Internships • Retro & Swiss"
            title="Latest Internship Openings"
            subtitle="Verified remote, hybrid, and onsite student internships."
            href="/internships"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {internships.slice(0, 4).map((internship, i) => (
              <RevealOnScroll key={internship.id} delay={i * 0.07}>
                <InternshipCard internship={internship} />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── Latest Jobs (Cyberpunk / Graffiti Highlights) ── */}
      <section className="section-padding bg-[#F3EEE3]">
        <div className="container-narrow">
          <SectionHeader
            label="Jobs • Pop & Cyberpunk"
            title="Fresher & Entry-Level Jobs"
            subtitle="Full-time graduate and junior engineering positions."
            href="/jobs"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {jobs.slice(0, 4).map((job, i) => (
              <RevealOnScroll key={job.id} delay={i * 0.07}>
                <JobCard job={job} />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── Certifications (Victorian / Glassmorphism Showcase) ── */}
      <section className="section-padding bg-[#EAE3D2]">
        <div className="container-narrow">
          <SectionHeader
            label="Credentials • Victorian & Glass"
            title="Industry-Recognized Certificates"
            subtitle="Free verified credentials from Google, AWS, Microsoft, Meta, MongoDB, and more."
            href="/certifications"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {certifications.slice(0, 4).map((cert, i) => (
              <RevealOnScroll key={cert.id} delay={i * 0.06}>
                <CertificationCard cert={cert} />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── Browse by Category (Surreal & Bohemian Tiles) ── */}
      <section className="section-padding bg-[#F3EEE3]">
        <div className="container-narrow">
          <SectionHeader
            label="Browse • Surreal & Vector"
            title="Explore by Category"
            subtitle="Jump directly into any opportunity vertical."
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat, i) => {
              const Icon = iconMap[cat.icon] || Award;
              return (
                <RevealOnScroll key={cat.id} delay={i * 0.05}>
                  <Link
                    href={cat.href}
                    className="card-base p-5 flex flex-col gap-3 group h-full ds-surreal"
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#D9541E]/15 border border-[#111111]/25 group-hover:bg-[#D9541E] transition-colors">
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

      {/* ── Success Stories (Bohemian Stitched & Victorian Frames) ── */}
      <section className="section-padding bg-[#EAE3D2]" id="stories">
        <div className="container-narrow">
          <SectionHeader
            label="Stories • Bohemian & Handwritten"
            title="Students Who Made It"
            subtitle="Real journeys from campus programs to full-time engineering offers."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {successStories.map((story, i) => (
              <RevealOnScroll key={story.id} delay={i * 0.08}>
                <div className="ds-bohemian p-6 h-full flex flex-col gap-4 hover:shadow-[5px_5px_0_#111111] transition-all">
                  <Quote size={24} className="text-[#D9541E]" />
                  <p className="text-sm text-[#111111] leading-relaxed flex-1">
                    &quot;{story.quote}&quot;
                  </p>
                  <div className="flex items-center gap-3 pt-3 border-t border-[#111111]/15">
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

      {/* ── Newsletter CTA (Maximalism + Graffiti Badge + Pop Art Outline) ── */}
      <section className="section-padding bg-[#F3EEE3]">
        <div className="container-narrow">
          <RevealOnScroll>
            <div className="ds-maximal rounded-3xl p-8 sm:p-12 md:p-16 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono ds-graffiti mb-5">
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

      {/* ── FAQ (Minimalism Accordion) ── */}
      <section className="section-padding bg-[#EAE3D2]" id="faq">
        <div className="container-narrow max-w-2xl">
          <SectionHeader
            label="FAQ • Minimalism"
            title="Common Questions"
            subtitle="Everything you need to know about Cloud Loop."
          />
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="card-base overflow-hidden">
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
                {openFaq === i && (
                  <div className="px-5 pb-5 text-sm text-[#4E463D] leading-relaxed border-t border-[#111111]/12 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHeader({
  label,
  title,
  subtitle,
  href,
}: {
  label: string;
  title: string;
  subtitle: string;
  href?: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
      <div>
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-2 block">
          {label}
        </span>
        <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-[#111111] leading-tight">
          {title}
        </h2>
        <p className="text-sm text-[#4E463D] mt-1.5 max-w-lg">
          {subtitle}
        </p>
      </div>
      {href && (
        <Link
          href={href}
          className="shrink-0 text-sm font-bold text-[#D9541E] hover:text-[#111111] transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          View all <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}
