import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageCircle, MessageSquare } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ContactForm } from "@/components/ui/ContactForm";

export const metadata: Metadata = {
  title: "Contact GSF RADAR",
  description: "Reach the GSF RADAR team via email, WhatsApp, or LinkedIn.",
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
              <MessageCircle size={20} className="text-[#D9541E]" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-[#111111] mb-1">WhatsApp</h2>
              <a
                href={siteConfig.contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D9541E] font-bold hover:underline text-base sm:text-lg"
              >
                {siteConfig.contact.whatsappNumber}
              </a>
              <p className="text-xs text-[#4E463D] mt-1">WhatsApp messages only • Mon–Fri, 10:00 AM – 6:00 PM IST</p>
            </div>
          </div>

          <div className="card-base p-6 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#D9541E]/15 border border-[#111111]/20 flex items-center justify-center shrink-0">
              <MessageSquare size={20} className="text-[#D9541E]" />
            </div>
            <div className="flex-1">
              <h2 className="font-display font-bold text-lg text-[#111111] mb-1">Connect with Us</h2>
              <p className="text-[#4E463D] text-sm mb-3">Join GSF RADAR for instant opportunity alerts:</p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={siteConfig.socials.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-burnt px-4 py-2 rounded-full text-xs"
                >
                  GSF RADAR WhatsApp
                </a>
                <a
                  href={siteConfig.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gradient px-4 py-2 rounded-full text-xs"
                >
                  LinkedIn Profile
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#111111]/15">
          <Link href="/" className="text-sm font-bold text-[#D9541E] hover:text-[#111111] transition-colors">
            ← Back to GSF RADAR
          </Link>
        </div>
      </div>
    </div>
  );
}
