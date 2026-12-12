import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About GSF RADAR",
  description:
    "Learn what GSF RADAR is, how opportunities and GSF Insider work, and how community upvotes surface the best resources for students.",
};

const PLATFORM_PILLARS = [
  {
    title: "Programs & Fellowships",
    desc: "Curated campus ambassador cohorts, cloud learning tracks, and global student developer programs with clear eligibility and deadlines.",
    href: "/programs",
    cta: "Browse Programs →",
  },
  {
    title: "Events & Hackathons",
    desc: "Competitions, workshops, and hackathons with step-by-step participation guides and timed live session access when events go live.",
    href: "/events",
    cta: "Explore Events →",
  },
  {
    title: "Internships & Fresher Jobs",
    desc: "Verified off-campus roles and internships with direct official career links — no spam or dead redirects.",
    href: "/internships",
    cta: "View Internships →",
  },
  {
    title: "GSF Insider Threads",
    desc: "Categorized megathreads, Student ID perks, career roadmaps, and AI prompt playbooks you can search, save, and revisit anytime.",
    href: "/gsf-insider",
    cta: "Open GSF Insider →",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Discover in One Place",
    desc: "Filter opportunities by category, format, or keyword instead of checking dozens of scattered groups and portals every day.",
  },
  {
    step: "02",
    title: "Bookmark & Track Progress",
    desc: "Save opportunities you care about and mark your personal status (such as Applied or Under Review) to keep your applications organized in your Dashboard.",
  },
  {
    step: "03",
    title: "Follow Guided Checklists",
    desc: "Featured events and programs include clear step-by-step checklists and official links so you never miss a required form or deadline.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-28 pb-20">
      <div className="container-narrow max-w-3xl">
        {/* Hero */}
        <div className="mb-12 border-b-2 border-[#D9541E] pb-6">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-3 block">
            About • What GSF RADAR Is
          </span>
          <h1 className="font-display text-4xl md:text-5xl font-black text-[#111111] leading-tight mb-4">
            Built for Students,
            <br />
            by a Student.
          </h1>
          <p className="text-lg text-[#4E463D] leading-relaxed">
            GSF RADAR is a single, clutter-free discovery hub that brings verified student opportunities, guides, and community-ranked resources together in one place.
          </p>
        </div>

        <div className="space-y-8">
          {/* Why We Exist */}
          <section className="style-minimal p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#111111] mb-3">
              Why GSF RADAR Exists
            </h2>
            <p className="text-[#4E463D] leading-relaxed">
              Finding genuine opportunities used to mean checking LinkedIn, career portals, Discord servers, and dozens of messaging groups every single day. Talented students often miss out not because they aren&apos;t capable, but because information is scattered. GSF RADAR puts everything in one structured place with clear deadlines and direct official links.
            </p>
          </section>

          {/* What You Can Find Here */}
          <section className="style-editorial-card p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#111111] mb-2">
              What You&apos;ll Find on the Platform
            </h2>
            <p className="text-sm text-[#4E463D] mb-5">
              Every section is designed to save you time and help you act on opportunities faster:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PLATFORM_PILLARS.map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-xl border-2 border-[#111111]/15 bg-[#FAF6ED] flex flex-col justify-between gap-3"
                >
                  <div>
                    <h3 className="font-display font-bold text-base text-[#111111] mb-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#4E463D] leading-relaxed">{item.desc}</p>
                  </div>
                  <Link
                    href={item.href}
                    className="text-xs font-mono font-bold text-[#D9541E] hover:underline w-fit"
                  >
                    {item.cta}
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* How Everything Works */}
          <section className="style-retro p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#111111] mb-4">
              How Everything Works
            </h2>
            <div className="space-y-4">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex items-start gap-4 p-4 rounded-xl border-2 border-[#111111]/15 bg-[#FAF6ED]"
                >
                  <span className="style-pixel px-2.5 py-1 text-xs font-mono font-bold text-[#111111] shrink-0">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-base text-[#111111]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#4E463D] mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* How the Upvote System Works */}
          <section className="style-popart p-6 sm:p-8">
            <span className="style-graffiti text-[11px] font-mono px-2.5 py-0.5 uppercase inline-block mb-3">
              Community Ranking
            </span>
            <h2 className="font-display text-2xl font-bold text-[#111111] mb-3">
              How the Upvote System Works
            </h2>
            <p className="text-[#4E463D] leading-relaxed mb-4">
              Instead of guessing which opportunity or guide is actually worth your time, GSF RADAR lets the student community surface the best ones across <strong className="text-[#111111]">Events, Programs, and GSF Insider Threads</strong>.
            </p>
            <ul className="space-y-2.5 text-sm text-[#4E463D]">
              <li>
                <strong className="text-[#111111]">▲ Upvote What Helps You:</strong> Sign in and click the upvote button on any event, program, or Insider thread you find valuable.
              </li>
              <li>
                <strong className="text-[#111111]">Top Picks Rise Automatically:</strong> Items with higher upvote counts automatically move up in the feed so the most trusted and popular opportunities stay right at the top.
              </li>
              <li>
                <strong className="text-[#111111]">One Vote Per Account:</strong> Every signed-in member gets one vote per item, and you can click again anytime to remove or change your vote.
              </li>
            </ul>
          </section>

          {/* Creator */}
          <section className="style-victorian p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-[#111111] shadow-[3px_3px_0_#D9541E] bg-[#FAF6ED] shrink-0">
                <Image src="/ayush-sharma.png" alt="Ayush Sharma" fill className="object-cover object-top" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#111111] mb-1">Creator</h2>
                <p className="text-[#4E463D] leading-relaxed">
                  Curated &amp; built by{" "}
                  <a
                    href={siteConfig.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#D9541E] font-bold hover:underline"
                  >
                    Ayush Sharma
                  </a>{" "}
                  — Associate Cloud Engineer • Founder, GSF • Organizer, GDG on Campus GL Bajaj Mathura.
                </p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={siteConfig.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gradient px-5 py-2.5 rounded-full text-sm inline-flex items-center gap-2"
              >
                LinkedIn →
              </a>
              <a
                href={siteConfig.socials.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-burnt px-5 py-2.5 rounded-full text-sm inline-flex items-center gap-2"
              >
                GSF RADAR WhatsApp →
              </a>
            </div>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-[#111111]/15">
          <Link href="/" className="text-sm font-bold text-[#D9541E] hover:text-[#111111] transition-colors">
            ← Back to GSF RADAR
          </Link>
        </div>
      </div>
    </div>
  );
}
