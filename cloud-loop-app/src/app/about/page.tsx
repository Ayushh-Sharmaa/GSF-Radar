import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About GSF RADAR",
  description: "Learn about GSF RADAR — built to help students discover every opportunity from one editorial platform.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-28 pb-20">
      <div className="container-narrow max-w-3xl">
        <div className="mb-12 border-b-2 border-[#D9541E] pb-6">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-3 block">
            About • Story & Craft
          </span>
          <h1 className="font-display text-4xl md:text-5xl font-black text-[#111111] leading-tight mb-4">
            Built for Students,
            <br />
            by a Student.
          </h1>
          <p className="text-lg text-[#4E463D] leading-relaxed">
            GSF RADAR was born from a simple frustration — too many scattered portals, too little time.
          </p>
        </div>

        <div className="space-y-8">
          <section className="style-minimal p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#111111] mb-3">The Problem</h2>
            <p className="text-[#4E463D] leading-relaxed">
              Finding genuine opportunities meant checking LinkedIn, Unstop, company career portals, community Discord servers, and dozens of messaging groups every day. Many talented students miss out simply because announcements are fragmented.
            </p>
          </section>

          <section className="style-editorial-card p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#111111] mb-3">The Solution</h2>
            <p className="text-[#4E463D] leading-relaxed">
              GSF RADAR curates <strong className="text-[#D9541E]">programs, hackathons, internships, fresher jobs, and GSF Insider student benefits</strong> into one unified platform with personal status tracking and deadline visibility.
            </p>
          </section>

          <section className="style-popart p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#111111] mb-4">Technology Stack</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "Supabase", "Firebase Auth", "Framer Motion", "Vercel"].map((tech) => (
                <div
                  key={tech}
                  className="style-pixel px-4 py-2.5 text-xs font-mono font-bold text-[#111111] text-center"
                >
                  {tech}
                </div>
              ))}
            </div>
          </section>

          <section className="style-victorian p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-[#111111] shadow-[3px_3px_0_#D9541E] bg-[#FAF6ED] shrink-0">
                <Image src="/ayush-sharma.png" alt="Ayush Sharma" fill className="object-cover object-top" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#111111] mb-1">Creator</h2>
                <p className="text-[#4E463D] leading-relaxed">
                  Website designed &amp; developed by{" "}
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
