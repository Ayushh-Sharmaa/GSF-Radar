import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Phone, MessageSquare, Code2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ContactForm } from "@/components/ui/ContactForm";

export const metadata: Metadata = {
  title: "Contact Cloud Loop",
  description: "Reach the Cloud Loop team via email, phone, community channels, or GitHub.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#F3EEE3] style-swiss text-[#111111] pt-28 pb-20">
      <div className="container-narrow max-w-2xl">
        <div className="mb-10 style-editorial-card p-6 sm:p-8">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-3 block">
            Contact • Direct Channels
          </span>
          <h1 className="font-display text-4xl md:text-5xl font-black text-[#111111] mb-4">
            Get In Touch
          </h1>
          <p className="text-[#4E463D]">
            Have a question, partnership inquiry, or an opportunity to share? Reach us directly below.
          </p>
        </div>

        <div className="space-y-5">
          <ContactForm />
          <div className="card-base p-6 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#D9541E]/15 border border-[#111111]/20 flex items-center justify-center shrink-0">
              <Mail size={20} className="text-[#D9541E]" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-[#111111] mb-1">Email</h2>
              <a
                href={siteConfig.contact.emailHref}
                className="text-[#D9541E] font-bold hover:underline text-base sm:text-lg break-all"
              >
                {siteConfig.contact.email}
              </a>
              <p className="text-xs text-[#4E463D] mt-1">We typically respond within 24–48 hours.</p>
            </div>
          </div>

          <div className="card-base p-6 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#D9541E]/15 border border-[#111111]/20 flex items-center justify-center shrink-0">
              <Phone size={20} className="text-[#D9541E]" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-[#111111] mb-1">Phone Support</h2>
              <a
                href={siteConfig.contact.phoneHref}
                className="text-[#D9541E] font-bold hover:underline text-base sm:text-lg"
              >
                {siteConfig.contact.phone}
              </a>
              <p className="text-xs text-[#4E463D] mt-1">Available Mon–Fri, 10:00 AM – 6:00 PM IST</p>
            </div>
          </div>

          <div className="card-base p-6 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#D9541E]/15 border border-[#111111]/20 flex items-center justify-center shrink-0">
              <MessageSquare size={20} className="text-[#D9541E]" />
            </div>
            <div className="flex-1">
              <h2 className="font-display font-bold text-lg text-[#111111] mb-1">Community Channels</h2>
              <p className="text-[#4E463D] text-sm mb-3">Join instant alert channels for new openings:</p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={siteConfig.socials.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gradient px-4 py-2 rounded-full text-xs"
                >
                  Telegram Channel
                </a>
                <a
                  href={siteConfig.socials.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-burnt px-4 py-2 rounded-full text-xs"
                >
                  WhatsApp Channel
                </a>
              </div>
            </div>
          </div>

          <div className="card-base p-6 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#D9541E]/15 border border-[#111111]/20 flex items-center justify-center shrink-0">
              <Code2 size={20} className="text-[#D9541E]" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-[#111111] mb-1">GitHub Repository</h2>
              <p className="text-[#4E463D] text-sm mb-2">Report issues, contribute listings, or inspect source code:</p>
              <a
                href={siteConfig.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D9541E] hover:underline font-bold text-sm break-all"
              >
                github.com/Ayushh-Sharmaa/Cloud-Loop →
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#111111]/15">
          <Link href="/" className="text-sm font-bold text-[#D9541E] hover:text-[#111111] transition-colors">
            ← Back to Cloud Loop
          </Link>
        </div>
      </div>
    </div>
  );
}
