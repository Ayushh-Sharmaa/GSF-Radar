import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms and Conditions governing the use of the GSF RADAR student opportunity discovery platform.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-28 pb-20">
      <div className="container-narrow max-w-3xl">
        <div className="mb-10 border-b-2 border-[#D9541E] pb-6">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-3 block">
            Legal Agreement
          </span>
          <h1 className="font-display text-4xl font-black text-[#111111] mb-2">
            Terms &amp; Conditions
          </h1>
          <p className="text-[#4E463D] text-sm font-mono">
            Effective Date: December 2026 • GSF RADAR
          </p>
        </div>

        <div className="space-y-6 text-[#4E463D] leading-relaxed text-sm sm:text-base">
          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing, browsing, or creating an account on GSF RADAR, you agree to be legally bound by these Terms &amp; Conditions and our{" "}
              <Link href="/privacy" className="text-[#D9541E] font-bold hover:underline">
                Privacy Policy
              </Link>
              . If you do not agree, please discontinue use of the Platform immediately.
            </p>
          </section>

          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              2. Platform Purpose &amp; No Employment Guarantee
            </h2>
            <p>
              GSF RADAR is a free informational and discovery platform curated for students and early-career builders. We are not a recruitment agency, employer, or official representative of third-party companies listed on the Platform, and we do not guarantee interview selection, internship offers, hackathon prizes, or program admission.
            </p>
          </section>

          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              3. Third-Party Listings &amp; External Websites
            </h2>
            <p>
              Listings for jobs, internships, programs, and events link directly to external official websites. Deadlines, stipends, eligibility rules, and availability may be modified or closed by external organizers without prior notice. You are solely responsible for verifying all details directly on the official organizer&apos;s website before applying.
            </p>
          </section>

          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              4. User Accounts, Upvotes &amp; Acceptable Use
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>You agree to provide accurate information when registering for events or creating an account.</li>
              <li>Community upvotes are limited to one vote per account per item; automated voting, multi-account manipulation, bots, or spam are strictly prohibited.</li>
              <li>You may not scrape, overload, reverse-engineer, or attempt to bypass access controls, rate limits, or timed event locks on the Platform.</li>
              <li>We reserve the right to suspend or restrict accounts that violate these rules or disrupt the community experience.</li>
            </ul>
          </section>

          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              5. Intellectual Property
            </h2>
            <p>
              All original GSF RADAR branding, editorial guides, GSF Insider compilations, interface design, and platform content are the intellectual property of GSF RADAR and Ayush Sharma. Third-party company names, trademarks, and logos remain the exclusive property of their respective owners and are used strictly for identification.
            </p>
          </section>

          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              6. Disclaimer of Warranties
            </h2>
            <p>
              GSF RADAR is provided on an &ldquo;AS-IS&rdquo; and &ldquo;AS-AVAILABLE&rdquo; basis without warranties of any kind, express or implied, including warranties of accuracy, uninterrupted availability, or fitness for a particular purpose.
            </p>
          </section>

          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              7. Limitation of Liability &amp; Indemnification
            </h2>
            <p>
              To the maximum extent permitted by applicable law, GSF RADAR and its creator shall not be liable for any direct, indirect, incidental, consequential, or special damages arising out of your use of the Platform, missed deadlines, third-party portal downtime, or external hiring decisions. You agree to indemnify and hold GSF RADAR harmless from any claims resulting from your misuse of the Platform or violation of these Terms.
            </p>
          </section>

          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              8. Governing Law, Changes &amp; Contact
            </h2>
            <p>
              These Terms are governed by the laws of India. We may revise these Terms at any time by updating this page. Questions regarding these Terms may be sent to{" "}
              <a href={siteConfig.contact.emailHref} className="text-[#D9541E] font-bold hover:underline">
                {siteConfig.contact.email}
              </a>{" "}
              or via WhatsApp at{" "}
              <a
                href={siteConfig.contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D9541E] font-bold hover:underline"
              >
                {siteConfig.contact.whatsappNumber}
              </a>.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-6 border-t border-[#111111]/15 flex items-center justify-between gap-4">
          <Link href="/" className="text-sm font-bold text-[#D9541E] hover:text-[#111111]">
            ← Back to GSF RADAR
          </Link>
          <Link href="/privacy" className="text-sm font-bold text-[#111111] hover:text-[#D9541E]">
            Read Privacy Policy →
          </Link>
        </div>
      </div>
    </div>
  );
}
