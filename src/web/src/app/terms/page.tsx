import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of service for using the Cloud Loop student opportunity platform.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-28 pb-20">
      <div className="container-narrow max-w-3xl">
        <div className="mb-10 border-b-2 border-[#D9541E] pb-6">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-3 block">
            Legal
          </span>
          <h1 className="font-display text-4xl font-black text-[#111111] mb-2">Terms of Service</h1>
          <p className="text-[#4E463D] text-sm font-mono">Updated 2026</p>
        </div>

        <div className="space-y-5 text-[#4E463D] leading-relaxed">
          <section className="style-minimal p-6">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">1. Acceptance</h2>
            <p>
              By accessing Cloud Loop, you agree to these terms. Cloud Loop is provided free of charge to students for personal, educational, and career discovery use.
            </p>
          </section>
          <section className="style-minimal p-6">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">2. Opportunity Listings</h2>
            <p>
              Cloud Loop links to official hiring portals, hackathons, and student programs. Always verify eligibility criteria and deadlines directly on the organizer&apos;s official site before applying.
            </p>
          </section>
          <section className="style-minimal p-6">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">3. Intellectual Property</h2>
            <p>
              The Cloud Loop web platform is built by Ayush Sharma. Third-party company names, logos, and opportunity descriptions belong to their respective organizations.
            </p>
          </section>
          <section className="style-minimal p-6">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">4. Limitation of Liability</h2>
            <p>
              Cloud Loop is offered on an &quot;as-is&quot; basis without warranty regarding external hiring decisions or third-party portal availability.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-6 border-t border-[#111111]/15">
          <Link href="/" className="text-sm font-bold text-[#D9541E] hover:text-[#111111]">
            ← Back to Cloud Loop
          </Link>
        </div>
      </div>
    </div>
  );
}
