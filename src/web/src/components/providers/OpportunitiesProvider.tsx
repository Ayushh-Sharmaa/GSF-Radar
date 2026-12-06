"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { jobs as initialJobs, Job } from "@/features/jobs";
import { internships as initialInternships, Internship } from "@/features/internships";
import { events as initialEvents, Event } from "@/features/events";
import { programs as initialPrograms, Program } from "@/features/programs";
import { certifications as initialCertifications, Certification } from "@/features/certifications";

export interface CatalogStats {
  totalJobs?: number;
  totalInternships?: number;
  totalEvents?: number;
  totalPrograms?: number;
  totalCertifications?: number;
}

interface OpportunitiesContextValue {
  jobs: Job[];
  internships: Internship[];
  events: Event[];
  programs: Program[];
  certifications: Certification[];
  stats: CatalogStats | null;
  isSyncing: boolean;
  lastSynced: Date | null;
  totalOpportunitiesCount: number;
  triggerSync: () => Promise<void>;
  getJobBySlug: (slug: string) => Job | undefined;
  getInternshipBySlug: (slug: string) => Internship | undefined;
  getEventBySlug: (slug: string) => Event | undefined;
  getProgramBySlug: (slug: string) => Program | undefined;
}

const OpportunitiesContext = createContext<OpportunitiesContextValue | null>(null);

export function OpportunitiesProvider({ children }: { children: React.ReactNode }) {
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [internships, setInternships] = useState<Internship[]>(initialInternships);
  const [events, setEvents] = useState<Event[]>(initialEvents);
  const [programs, setPrograms] = useState<Program[]>(initialPrograms);
  const [certifications] = useState<Certification[]>(initialCertifications);
  const [stats, setStats] = useState<CatalogStats | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState<Date | null>(null);

  const mergeOpportunities = useCallback(<T extends { id: string; slug?: string }>(staticList: T[], dynamicList: T[]): T[] => {
    if (!dynamicList || dynamicList.length === 0) return staticList;
    const map = new Map<string, T>();
    for (const item of staticList) {
      map.set(item.id, item);
      if (item.slug) map.set(item.slug, item);
    }
    for (const item of dynamicList) {
      map.set(item.id, item);
      if (item.slug) map.set(item.slug, item);
    }
    return Array.from(new Set(map.values()));
  }, []);

  const fetchLiveFeed = useCallback(async (showLoading = false) => {
    if (showLoading) setIsSyncing(true);
    try {
      const res = await fetch("/api/opportunities?type=all", { cache: "no-store" });
      if (!res.ok) throw new Error(`Opportunities API returned ${res.status}`);
      const data = await res.json();

      if (Array.isArray(data.jobs) && data.jobs.length > 0) {
        setJobs((prev) => mergeOpportunities(prev, data.jobs));
      }
      if (Array.isArray(data.internships) && data.internships.length > 0) {
        setInternships((prev) => mergeOpportunities(prev, data.internships));
      }
      if (Array.isArray(data.events) && data.events.length > 0) {
        setEvents((prev) => mergeOpportunities(prev, data.events));
      }
      if (Array.isArray(data.programs) && data.programs.length > 0) {
        setPrograms((prev) => mergeOpportunities(prev, data.programs));
      }
      if (data.counts) {
        setStats({
          totalJobs: data.counts.jobs,
          totalInternships: data.counts.internships,
          totalEvents: data.counts.events,
          totalPrograms: data.counts.programs,
          totalCertifications: data.counts.certifications,
        });
      }
      setLastSynced(new Date());
    } catch (err) {
      console.warn("[OpportunitiesProvider] Sync fallback to static state:", err);
    } finally {
      if (showLoading) setIsSyncing(false);
    }
  }, [mergeOpportunities]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      void fetchLiveFeed(false);
    });

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchLiveFeed(false);
      }
    }, 3 * 60 * 1000);

    return () => {
      cancelAnimationFrame(id);
      clearInterval(interval);
    };
  }, [fetchLiveFeed]);

  const triggerSync = useCallback(async () => {
    await fetchLiveFeed(true);
  }, [fetchLiveFeed]);

  const totalOpportunitiesCount = useMemo(() => {
    return jobs.length + internships.length + events.length + programs.length + certifications.length;
  }, [jobs.length, internships.length, events.length, programs.length, certifications.length]);

  const getJobBySlug = useCallback((slug: string) => {
    return jobs.find((j) => j.slug === slug || j.id === slug);
  }, [jobs]);

  const getInternshipBySlug = useCallback((slug: string) => {
    return internships.find((i) => i.slug === slug || i.id === slug);
  }, [internships]);

  const getEventBySlug = useCallback((slug: string) => {
    return events.find((e) => e.slug === slug || e.id === slug);
  }, [events]);

  const getProgramBySlug = useCallback((slug: string) => {
    return programs.find((p) => p.slug === slug || p.id === slug);
  }, [programs]);

  const value = useMemo(() => ({
    jobs,
    internships,
    events,
    programs,
    certifications,
    stats,
    isSyncing,
    lastSynced,
    totalOpportunitiesCount,
    triggerSync,
    getJobBySlug,
    getInternshipBySlug,
    getEventBySlug,
    getProgramBySlug,
  }), [
    jobs,
    internships,
    events,
    programs,
    certifications,
    stats,
    isSyncing,
    lastSynced,
    totalOpportunitiesCount,
    triggerSync,
    getJobBySlug,
    getInternshipBySlug,
    getEventBySlug,
    getProgramBySlug,
  ]);

  return (
    <OpportunitiesContext.Provider value={value}>
      {children}
    </OpportunitiesContext.Provider>
  );
}

export function useOpportunities() {
  const context = useContext(OpportunitiesContext);
  if (!context) {
    throw new Error("useOpportunities must be used within an OpportunitiesProvider");
  }
  return context;
}
