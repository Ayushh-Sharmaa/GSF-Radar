import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for GSF RADAR — how student account and tracking preferences are handled.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-28 pb-20">
      <div className="container-narrow max-w-3xl">
        <div className="mb-10 border-b-2 border-[#D9541E] pb-6">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-3 block">
            Legal
          </span>
          <h1 className="font-display text-4xl font-black text-[#111111] mb-2">Privacy Policy</h1>
          <p className="text-[#4E463D] text-sm font-mono">Updated 2026</p>
        </div>

        <div className="space-y-5 text-[#4E463D] leading-relaxed">
          <section className="style-minimal p-6">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">1. Information We Collect</h2>
            <p>
              GSF RADAR collects only the minimal details needed to personalize your dashboard: your account identity via Firebase Authentication when you sign in, and the opportunity statuses or bookmarks you save. We never sell student data.
            </p>
          </section>
          <section className="style-minimal p-6">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">2. How We Use Your Data</h2>
            <p>
              Your saved items and application statuses are stored strictly to keep your dashboard synchronized across devices, plus optional Friday digest emails if you choose to subscribe.
            </p>
          </section>
          <section className="style-minimal p-6">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">3. Infrastructure Partners</h2>
            <p>
              We use <strong>Firebase Authentication</strong> for sign-in and <strong>Supabase</strong> for encrypted tracking persistence.
            </p>
          </section>
          <section className="style-minimal p-6">
            <h2 className="font-display text-xl font-bold text-[#111111] mb-2">4. Contact</h2>
            <p>
              Questions about privacy? Email{" "}
              <a href={siteConfig.contact.emailHref} className="text-[#D9541E] font-bold hover:underline">
                {siteConfig.contact.email}
              </a>{" "}
              or call{" "}
              <a href={siteConfig.contact.phoneHref} className="text-[#D9541E] font-bold hover:underline">
                {siteConfig.contact.phone}
              </a>.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-6 border-t border-[#111111]/15">
          <Link href="/" className="text-sm font-bold text-[#D9541E] hover:text-[#111111]">
            ← Back to GSF RADAR
          </Link>
        </div>
      </div>
    </div>
  );
}
