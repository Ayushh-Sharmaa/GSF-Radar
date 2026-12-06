"use client";

import { useState, useEffect, useCallback } from "react";
import { Bookmark, Send, Clock, Award, Sparkles } from "lucide-react";
import { formatDate, cn } from "@/lib/utils";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { useOpportunities } from "@/components/providers/OpportunitiesProvider";

interface DashboardItem {
  id: string;
  title: string;
  type: string;
  deadline: string;
  daysLeft?: number;
  status: "None" | "Applied" | "Under Review" | "Not Interested";
  slug: string;
  link: string;
}

export default function DashboardPage() {
  const { isSignedIn, isLoaded, user } = useUser();
  const {
    programs: livePrograms,
    events: liveEvents,
    internships: liveInternships,
    jobs: liveJobs,
    certifications: liveCertifications,
    totalOpportunitiesCount,
  } = useOpportunities();

  const [savedOpps, setSavedOpps] = useState<DashboardItem[]>([]);
  const [trackedOpps, setTrackedOpps] = useState<DashboardItem[]>([]);
  const [deadlines, setDeadlines] = useState<DashboardItem[]>([]);
  const [stats, setStats] = useState({ saved: 0, applied: 0, review: 0, total: 0 });

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      window.location.href = "/sign-in";
    }
  }, [isLoaded, isSignedIn]);

  const loadData = useCallback(() => {
    if (typeof window === "undefined") return;

    const allItems: DashboardItem[] = [
      ...livePrograms.map((p) => ({
        id: p.id,
        title: p.name,
        type: "Program",
        deadline: p.deadline,
        slug: p.slug,
        link: `/programs/${p.slug}`,
        status: (localStorage.getItem(`status_${p.id}`) || "None") as DashboardItem["status"],
      })),
      ...liveEvents.map((e) => ({
        id: e.id,
        title: e.title,
        type: "Event",
        deadline: e.registrationDeadline,
        slug: e.slug,
        link: `/events/${e.slug}`,
        status: (localStorage.getItem(`status_${e.id}`) || "None") as DashboardItem["status"],
      })),
      ...liveInternships.map((i) => ({
        id: i.id,
        title: `${i.role} at ${i.company}`,
        type: "Internship",
        deadline: i.deadline,
        slug: i.slug,
        link: `/internships/${i.slug}`,
        status: (localStorage.getItem(`status_${i.id}`) || "None") as DashboardItem["status"],
      })),
      ...liveJobs.map((j) => ({
        id: j.id,
        title: `${j.role} at ${j.company}`,
        type: "Job",
        deadline: j.deadline,
        slug: j.slug,
        link: `/jobs/${j.slug}`,
        status: (localStorage.getItem(`status_${j.id}`) || "None") as DashboardItem["status"],
      })),
      ...liveCertifications.map((c) => ({
        id: c.id,
        title: c.name,
        type: "Certification",
        deadline: "Ongoing",
        slug: c.slug,
        link: `/certifications`,
        status: (localStorage.getItem(`status_${c.id}`) || "None") as DashboardItem["status"],
      })),
    ];

    const saved = allItems.filter(
      (item) => localStorage.getItem(`bookmarked_${item.id}`) === "true"
    );

    const tracked = allItems.filter((item) => item.status !== "None");

    const upcoming = allItems
      .filter((item) => item.deadline !== "Ongoing" && item.status !== "Not Interested")
      .map((item) => {
        const diffTime = new Date(item.deadline).getTime() - new Date().getTime();
        const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return { ...item, daysLeft };
      })
      .filter((item) => item.daysLeft !== undefined && item.daysLeft > 0)
      .sort((a, b) => (a.daysLeft || 0) - (b.daysLeft || 0))
      .slice(0, 5);

    setSavedOpps(saved);
    setTrackedOpps(tracked);
    setDeadlines(upcoming);

    const appliedCount = tracked.filter((i) => i.status === "Applied").length;
    const reviewCount = tracked.filter((i) => i.status === "Under Review").length;

    setStats({
      saved: saved.length,
      applied: appliedCount,
      review: reviewCount,
      total: totalOpportunitiesCount || allItems.length,
    });
  }, [livePrograms, liveEvents, liveInternships, liveJobs, liveCertifications, totalOpportunitiesCount]);

  useEffect(() => {
    const id = requestAnimationFrame(loadData);
    window.addEventListener("status-changed", loadData);
    window.addEventListener("storage", loadData);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("status-changed", loadData);
      window.removeEventListener("storage", loadData);
    };
  }, [loadData]);

  if (!isLoaded || !isSignedIn) {
    return (
      <div className="min-h-screen bg-[#F3EEE3] flex items-center justify-center pt-24">
        <div className="animate-pulse font-mono text-sm text-[#4E463D]">Verifying student session...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-24 pb-16">
      <div className="container-narrow">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b-2 border-[#D9541E] pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#D9541E]/15 text-[#111111] border border-[#D9541E] mb-3">
              <Sparkles size={13} className="text-[#D9541E]" />
              <span>Personal Application Tracker</span>
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-black text-[#111111]">
              Student Career Dashboard
            </h1>
            <p className="text-[#4E463D] mt-1 text-sm">
              Welcome back, {user?.firstName || "Student"}. Track your saved bookmarks, applications, and deadlines.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {[
            { label: "Saved Listings", value: stats.saved, icon: Bookmark },
            { label: "Submitted Applications", value: stats.applied, icon: Send },
            { label: "Under Review", value: stats.review, icon: Clock },
            { label: "Live Opportunities", value: stats.total, icon: Award },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="style-pixel p-5">
                <Icon size={20} className="text-[#D9541E]" />
                <p className="font-mono text-2xl font-black text-[#111111] mt-2">{stat.value}</p>
                <p className="text-xs font-mono text-[#4E463D] mt-0.5">{stat.label}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h2 className="font-display text-xl font-bold text-[#111111] mb-4 flex items-center gap-2">
                <Send size={18} className="text-[#D9541E]" /> Active Application Pipeline
              </h2>
              {trackedOpps.length === 0 ? (
                <div className="card-base p-6 text-center text-[#4E463D] text-sm">
                  No applications tracked yet. Select a status on any opportunity card to monitor it here.
                </div>
              ) : (
                <div className="space-y-3">
                  {trackedOpps.map((opp) => (
                    <Link key={opp.id} href={opp.link} className="block">
                      <div className="card-base p-4 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-[#111111] truncate">{opp.title}</p>
                          <p className="text-xs text-[#4E463D]">
                            {opp.type} · Due {opp.deadline !== "Ongoing" ? formatDate(opp.deadline) : "Ongoing"}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "text-[10px] font-mono font-bold px-2.5 py-1 rounded-full shrink-0 border",
                            opp.status === "Applied" && "bg-[#D9541E] text-[#111111] border-[#111111]",
                            opp.status === "Under Review" && "bg-[#111111] text-[#F3EEE3] border-[#111111]",
                            opp.status === "Not Interested" && "bg-[#EAE3D2] text-[#4E463D] border-[#111111]/20"
                          )}
                        >
                          {opp.status}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#111111] mb-4 flex items-center gap-2">
                <Bookmark size={18} className="text-[#D9541E]" /> Saved Bookmarks
              </h2>
              {savedOpps.length === 0 ? (
                <div className="card-base p-6 text-center text-[#4E463D] text-sm">
                  No bookmarked opportunities yet. Bookmark opportunities to review them later.
                </div>
              ) : (
                <div className="space-y-3">
                  {savedOpps.map((opp) => (
                    <Link key={opp.id} href={opp.link} className="block">
                      <div className="card-base p-4 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-[#111111] truncate">{opp.title}</p>
                          <p className="text-xs text-[#4E463D]">
                            {opp.type} · Due {opp.deadline !== "Ongoing" ? formatDate(opp.deadline) : "Ongoing"}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-[#D9541E] hover:underline shrink-0">
                          View →
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-[#111111] mb-4 flex items-center gap-2">
              <Clock size={18} className="text-[#D9541E]" /> Upcoming Deadlines
            </h2>
            {deadlines.length === 0 ? (
              <div className="card-base p-5 text-center text-[#4E463D] text-sm">
                No upcoming application deadlines approaching.
              </div>
            ) : (
              <div className="space-y-3">
                {deadlines.map((d, i) => (
                  <Link key={i} href={d.link} className="block">
                    <div className="style-futuristic-card p-4">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <p className="font-bold text-xs text-[#111111] truncate">{d.title}</p>
                        <span
                          className={cn(
                            "text-[10px] font-bold px-2 py-0.5 rounded-full font-mono shrink-0",
                            (d.daysLeft || 0) <= 7
                              ? "bg-[#D9541E] text-[#111111] border border-[#111111]"
                              : "bg-[#EAE3D2] text-[#111111] border border-[#111111]/20"
                          )}
                        >
                          {d.daysLeft}d left
                        </span>
                      </div>
                      <p className="text-[11px] text-[#4E463D]">
                        {d.type} · Due {formatDate(d.deadline)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
