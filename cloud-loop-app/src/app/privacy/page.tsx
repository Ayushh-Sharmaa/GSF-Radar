import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Comprehensive Privacy Policy for GSF RADAR — how we collect, protect, and respect student and user data.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-28 pb-20">
      <div className="container-narrow max-w-3xl">
        <div className="mb-10 border-b-2 border-[#D9541E] pb-6">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-3 block">
            Legal &amp; Data Protection
          </span>
          <h1 className="font-display text-4xl font-black text-[#111111] mb-2">Privacy Policy</h1>
          <p className="text-[#4E463D] text-sm font-mono">
            Effective Date: December 2026 • GSF RADAR
          </p>
        </div>

        <div className="space-y-6 text-[#4E463D] leading-relaxed text-sm sm:text-base">
          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              1. Scope &amp; Commitment
            </h2>
            <p>
              GSF RADAR (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;the Platform&rdquo;) respects your privacy and is committed to protecting personal information you share while discovering programs, events, internships, jobs, and community threads. By accessing or using GSF RADAR, you agree to the practices described in this Privacy Policy.
            </p>
          </section>

          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              2. Information We Collect
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-[#111111]">Account &amp; Identity Details:</strong> When you create an account or sign in, we receive your name, email address, and profile identifier solely to authenticate your session and personalize your experience.
              </li>
              <li>
                <strong className="text-[#111111]">Platform Activity &amp; Preferences:</strong> Bookmarks, application tracking statuses (such as &ldquo;Applied&rdquo; or &ldquo;Under Review&rdquo;), and community upvotes you submit on Events, Programs, and GSF Insider threads.
              </li>
              <li>
                <strong className="text-[#111111]">Event Registrations &amp; Subscriptions:</strong> Information you voluntarily submit when registering for hosted events (such as your name, email, and contact number) or subscribing to opportunity alerts.
              </li>
              <li>
                <strong className="text-[#111111]">Technical &amp; Security Metadata:</strong> Standard request metadata (such as browser type, device viewport, and rate-limiting IP checks) used strictly to prevent spam, abuse, and unauthorized automated traffic.
              </li>
            </ul>
          </section>

          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              3. How We Use Your Information
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>To authenticate your account and synchronize your bookmarks, dashboard, and tracking statuses across devices.</li>
              <li>To operate fair community ranking (enforcing one vote per account per item) and display accurate upvote totals.</li>
              <li>To process event slot reservations, confirm eligibility, and deliver event or digest updates you opt into.</li>
              <li>To protect the security, integrity, and availability of the Platform against bots, scraping, and fraudulent activity.</li>
            </ul>
          </section>

          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              4. Zero Data Sale &amp; Third-Party Portals
            </h2>
            <p className="mb-3">
              <strong className="text-[#111111]">We do not sell, rent, lease, or trade your personal data</strong> to data brokers, advertisers, or marketing agencies.
            </p>
            <p>
              GSF RADAR links to external official career portals, hackathon pages, and third-party forms. Once you leave GSF RADAR to apply on an external site, that organization&apos;s own privacy policy and terms govern how your application data is handled.
            </p>
          </section>

          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              5. Data Security &amp; Retention
            </h2>
            <p>
              We apply industry-standard safeguards including encrypted HTTPS transit, server-side token verification, strict input validation, and rate limiting to protect your data from unauthorized access, alteration, or disclosure. We retain personal information only for as long as your account remains active or as reasonably required for event administration and legal compliance.
            </p>
          </section>

          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              6. Your Rights &amp; Choices
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-[#111111]">Access &amp; Correction:</strong> You may review and update your saved bookmarks and tracking statuses directly from your Dashboard at any time.
              </li>
              <li>
                <strong className="text-[#111111]">Opt-Out:</strong> You may unsubscribe from email digests or clear local browser preferences at any time.
              </li>
              <li>
                <strong className="text-[#111111]">Global Privacy Control (GPC):</strong> GSF RADAR automatically detects and honors browser Global Privacy Control signals (<code>Sec-GPC</code> / <code>navigator.globalPrivacyControl</code>) by disabling optional analytics collection.
              </li>
              <li>
                <strong className="text-[#111111]">Deletion Requests:</strong> You may request deletion of your account or event registration records by contacting us through the channels below.
              </li>
            </ul>
          </section>

          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              7. Eligibility &amp; Policy Updates
            </h2>
            <p>
              GSF RADAR is intended for university students and adult learners aged 16 and older. We may update this Privacy Policy periodically to reflect platform improvements or legal requirements; continued use of the Platform after updates constitutes acceptance of the revised policy.
            </p>
          </section>

          <section className="style-minimal p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">
              8. Privacy Contact
            </h2>
            <p>
              For privacy inquiries, data access, or deletion requests, email{" "}
              <a href={siteConfig.contact.emailHref} className="text-[#D9541E] font-bold hover:underline">
                {siteConfig.contact.email}
              </a>{" "}
              or message us on WhatsApp at{" "}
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
          <Link href="/terms" className="text-sm font-bold text-[#111111] hover:text-[#D9541E]">
            Read Terms &amp; Conditions →
          </Link>
        </div>
      </div>
    </div>
  );
}
