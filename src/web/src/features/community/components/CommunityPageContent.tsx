"use client";

import { useState } from "react";
import { MessageCircle, Send, Users, Trophy, ExternalLink, X } from "lucide-react";
import { RevealOnScroll, Tilt3DCard } from "@/components/ui/MotionPrimitives";

const platforms = [
  {
    name: "LinkedIn",
    description: "Professional updates, alumni network, and career referrals",
    icon: LinkedInIcon,
    members: "6,800+",
    href: "https://www.linkedin.com/in/ayushh-sharmaa/",
  },
  {
    name: "Telegram",
    description: "Instant alerts for newly opened opportunities and deadlines",
    icon: Send,
    members: "15,600+",
    href: "https://t.me/cloudloopupdates",
  },
  {
    name: "WhatsApp",
    description: "Quick updates, deadline reminders, and peer support",
    icon: MessageCircle,
    members: "8,200+",
    href: "https://chat.whatsapp.com/JlAx2MYkAfZLBoy4Jx9J7X",
  },
];

const leaderboard = [
  { rank: 1, name: "Arjun Sharma", points: 4820, badge: "🏆", university: "IIT Bombay" },
  { rank: 2, name: "Priya Nair", points: 4210, badge: "🥈", university: "NIT Trichy" },
  { rank: 3, name: "Karthik Menon", points: 3990, badge: "🥉", university: "BITS Pilani" },
  { rank: 4, name: "Divya Patel", points: 3440, badge: "⭐", university: "IIT Delhi" },
  { rank: 5, name: "Rahul Gupta", points: 3120, badge: "⭐", university: "VIT Vellore" },
];

export function CommunityPageContent() {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-24 pb-16">
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md p-6 bg-[#FAF6ED] rounded-2xl shadow-[8px_8px_0_#D9541E] text-center space-y-4 border-2 border-[#111111] relative">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-2 rounded-lg text-[#4E463D] hover:text-[#111111] hover:bg-[#EAE3D2] transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
            <div className="w-12 h-12 rounded-full bg-[#D9541E]/15 border-2 border-[#111111] text-[#D9541E] flex items-center justify-center mx-auto text-xl font-bold">
              !
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-xl font-bold text-[#111111]">
                Applications Currently Closed
              </h3>
              <p className="text-sm text-[#4E463D] leading-relaxed">
                Campus Ambassador cohort applications open next cycle. Follow our Telegram or WhatsApp channels for the announcement.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="w-full btn-burnt px-5 py-3 rounded-xl text-sm cursor-pointer min-h-[44px]"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      <div className="container-narrow">
        <div className="mb-12 text-center max-w-2xl mx-auto">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-3 block">
            Community • Student Network
          </span>
          <h1 className="font-display text-4xl md:text-5xl font-black text-[#111111] mb-4">
            Join 30,000+ Students
          </h1>
          <p className="text-[#4E463D] text-lg">
            Connect, collaborate, and never miss a deadline with India&apos;s student opportunity community.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
          {platforms.map((platform, idx) => {
            const Icon = platform.icon;
            return (
              <RevealOnScroll key={platform.name} delay={idx * 0.08}>
                <Tilt3DCard className="h-full">
                  <a
                    href={platform.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-base p-6 flex flex-col gap-4 group h-full"
                  >
                    <div className="flex items-start justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-[#D9541E]/15 border-2 border-[#111111] flex items-center justify-center text-[#111111] group-hover:bg-[#D9541E] transition-colors">
                        <Icon size={22} />
                      </div>
                      <ExternalLink size={15} className="text-[#4E463D] group-hover:text-[#D9541E] transition-colors mt-1" />
                    </div>
                    <div>
                      <p className="font-display font-bold text-lg text-[#111111] mb-1">{platform.name}</p>
                      <p className="text-sm text-[#4E463D]">{platform.description}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#D9541E]">
                      <Users size={13} />
                      {platform.members} members
                    </div>
                  </a>
                </Tilt3DCard>
              </RevealOnScroll>
            );
          })}
        </div>

        <div className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <Trophy size={22} className="text-[#D9541E]" />
            <h2 className="font-display text-2xl font-bold text-[#111111]">Top Contributors</h2>
          </div>
          <div className="card-base overflow-hidden">
            {leaderboard.map((user, i) => (
              <div
                key={user.rank}
                className={`flex items-center gap-4 px-5 sm:px-6 py-4 ${
                  i < leaderboard.length - 1 ? "border-b border-[#111111]/12" : ""
                }`}
              >
                <span className="text-2xl w-8 text-center shrink-0">{user.badge}</span>
                <div className="w-9 h-9 rounded-full bg-[#111111] text-[#F3EEE3] border border-[#D9541E] flex items-center justify-center font-bold text-sm shrink-0">
                  {user.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-[#111111] truncate">{user.name}</p>
                  <p className="text-xs text-[#4E463D] truncate">{user.university}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono font-bold text-sm text-[#D9541E]">{user.points.toLocaleString()}</p>
                  <p className="text-[11px] font-mono text-[#4E463D]">points</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="ds-victorian p-8 sm:p-10 rounded-2xl text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] mb-3">
            Be a Cloud Loop Campus Ambassador
          </h2>
          <p className="text-[#4E463D] mb-6 max-w-md mx-auto text-sm">
            Represent Cloud Loop at your university. Host sessions, share verified opportunities, and build your leadership profile.
          </p>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="btn-gradient px-6 py-3 rounded-full text-sm cursor-pointer min-h-[44px]"
          >
            Apply to be an Ambassador
          </button>
        </div>
      </div>
    </div>
  );
}

function LinkedInIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}
