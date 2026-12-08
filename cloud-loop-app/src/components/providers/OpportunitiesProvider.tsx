"use client";

import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import { jobs as initialJobs, Job } from "@/features/jobs";
import { internships as initialInternships, Internship } from "@/features/internships";
import { events as initialEvents, Event } from "@/features/events";
import { programs as initialPrograms, Program } from "@/features/programs";

export interface CatalogStats {
  totalJobs?: number;
  totalInternships?: number;
  totalEvents?: number;
  totalPrograms?: number;
}

interface OpportunitiesContextValue {
  jobs: Job[];
  internships: Internship[];
  events: Event[];
  programs: Program[];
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
  const [jobs] = useState<Job[]>(initialJobs);
  const [internships] = useState<Internship[]>(initialInternships);
  const [events] = useState<Event[]>(initialEvents);
  const [programs] = useState<Program[]>(initialPrograms);
  const [stats] = useState<CatalogStats | null>(null);
  const [isSyncing] = useState(false);
  const [lastSynced] = useState<Date | null>(null);

  const triggerSync = useCallback(async () => {
    // Static curated catalog; periodic scraping scheduler removed.
  }, []);

  const totalOpportunitiesCount = useMemo(() => {
    return jobs.length + internships.length + events.length + programs.length;
  }, [jobs.length, internships.length, events.length, programs.length]);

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
