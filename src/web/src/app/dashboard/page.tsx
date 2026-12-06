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
    loadData();
    window.addEventListener("status-changed", loadData);
    window.addEventListener("storage", loadData);
    return () => {
      window.removeEventListener("status-changed", loadData);
      window.removeEventListener("storage", loadData);
    };
  }, [loadData]);

  if (!isLoaded || !isSignedIn) {
    return (
      <div className="min-h-screen bg-background dark:bg-dark-background flex items-center justify-center pt-24">
        <div className="animate-pulse text-text-secondary">Verifying student credentials...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background dark:bg-dark-background pt-24 pb-16 overflow-x-hidden">
      <div className="container-narrow">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-brand-lime/10 text-brand-black dark:text-brand-lime border border-brand-lime/30 mb-2">
              <Sparkles size={13} />
              <span>Personal Application Tracker</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary dark:text-dark-text-primary">
              Student Career Dashboard
            </h1>
            <p className="text-text-secondary dark:text-dark-text-secondary mt-1 text-sm">
              Welcome back, {user?.firstName || "Student"}. Track your saved bookmarks, applications, and deadlines.
            </p>
          </div>
        </div>

        {/* ── Stats Overview ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Saved Listings", value: stats.saved, icon: Bookmark, color: "text-brand-lime" },
            { label: "Submitted Applications", value: stats.applied, icon: Send, color: "text-emerald-400" },
            { label: "Under Review", value: stats.review, icon: Clock, color: "text-blue-400" },
            { label: "Live Opportunities", value: stats.total, icon: Award, color: "text-brand-lime" },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="card-base p-5">
                <Icon size={20} className={stat.color} />
                <p className="text-2xl font-bold text-text-primary dark:text-dark-text-primary mt-2">{stat.value}</p>
                <p className="text-xs text-text-secondary dark:text-dark-text-secondary">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* ── Saved & Tracked Pipelines ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Tracked Opportunities */}
            <section>
              <h2 className="text-lg font-bold text-text-primary dark:text-dark-text-primary mb-4 flex items-center gap-2">
                <Send size={18} className="text-emerald-400" /> Active Application Pipeline
              </h2>
              {trackedOpps.length === 0 ? (
                <div className="card-base p-6 text-center text-text-secondary text-sm">
                  No applications tracked yet. Select a status on any opportunity card to monitor it here.
                </div>
              ) : (
                <div className="space-y-3">
                  {trackedOpps.map((opp) => (
                    <Link key={opp.id} href={opp.link} className="block">
                      <div className="card-base p-4 flex items-center justify-between gap-4 hover:border-brand-lime/30 transition-all">
                        <div>
                          <p className="font-semibold text-sm text-text-primary dark:text-dark-text-primary">{opp.title}</p>
                          <p className="text-xs text-text-secondary">{opp.type} · Due {opp.deadline !== "Ongoing" ? formatDate(opp.deadline) : "Ongoing"}</p>
                        </div>
                        <span className={cn(
                          "text-[10px] font-semibold px-2 py-0.5 rounded-full",
                          opp.status === "Applied" && "bg-emerald-950/40 text-emerald-400 border border-emerald-800",
                          opp.status === "Under Review" && "bg-blue-950/40 text-blue-400 border border-blue-800",
                          opp.status === "Not Interested" && "bg-zinc-800 text-zinc-400"
                        )}>
                          {opp.status}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Saved Opportunities */}
            <section>
              <h2 className="text-lg font-bold text-text-primary dark:text-dark-text-primary mb-4 flex items-center gap-2">
                <Bookmark size={18} className="text-brand-lime" /> Saved Bookmarks
              </h2>
              {savedOpps.length === 0 ? (
                <div className="card-base p-6 text-center text-text-secondary text-sm">
                  No bookmarked opportunities yet. Bookmark opportunities to review them later.
                </div>
              ) : (
                <div className="space-y-3">
                  {savedOpps.map((opp) => (
                    <Link key={opp.id} href={opp.link} className="block">
                      <div className="card-base p-4 flex items-center justify-between gap-4 hover:border-brand-lime/30 transition-all">
                        <div>
                          <p className="font-semibold text-sm text-text-primary dark:text-dark-text-primary">{opp.title}</p>
                          <p className="text-xs text-text-secondary">{opp.type} · Due {opp.deadline !== "Ongoing" ? formatDate(opp.deadline) : "Ongoing"}</p>
                        </div>
                        <span className="text-xs font-semibold text-brand-lime hover:underline">
                          View details →
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right: Deadlines Priority */}
          <div>
            <h2 className="text-lg font-bold text-text-primary dark:text-dark-text-primary mb-4 flex items-center gap-2">
              <Clock size={18} className="text-amber-400" /> Upcoming Deadlines
            </h2>
            {deadlines.length === 0 ? (
              <div className="card-base p-4 text-center text-text-secondary text-sm">
                No upcoming application deadlines approaching.
              </div>
            ) : (
              <div className="space-y-3">
                {deadlines.map((d, i) => (
                  <Link key={i} href={d.link} className="block">
                    <div className="card-base p-4 hover:border-brand-lime/30 transition-all">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium text-xs text-text-primary dark:text-dark-text-primary truncate max-w-[70%]">{d.title}</p>
                        <span className={cn(
                          "text-[10px] font-bold px-1.5 py-0.5 rounded-full font-mono",
                          (d.daysLeft || 0) <= 7 ? "bg-red-950/40 text-red-400 border border-red-800" : "bg-amber-950/40 text-amber-400 border border-amber-800"
                        )}>
                          {d.daysLeft}d left
                        </span>
                      </div>
                      <p className="text-[10px] text-text-secondary">{d.type} · Due {formatDate(d.deadline)}</p>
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
