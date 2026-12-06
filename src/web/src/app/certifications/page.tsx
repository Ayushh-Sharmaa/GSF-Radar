"use client";

import { useState, useMemo } from "react";
import { Search, ShieldCheck } from "lucide-react";
import { certifications, CertificationCard, Certification } from "@/features/certifications";
import { ProviderLogo } from "@/components/ui/ProviderLogo";
import { FilterGroup } from "@/components/ui/FilterGroup";
import { RevealOnScroll } from "@/components/ui/MotionPrimitives";

const providers = ["All", "MongoDB", "GeeksforGeeks", "Google", "Microsoft", "AWS", "IBM", "Meta"];
const difficulties = ["All", "Beginner", "Intermediate", "Advanced"];
const costs = ["All", "Free"];

export default function CertificationsPage() {
  const [search, setSearch] = useState("");
  const [provider, setProvider] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [cost, setCost] = useState("All");

  const filtered = useMemo(() => {
    return certifications.filter((c) => {
      const matchSearch =
        search === "" ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.provider.toLowerCase().includes(search.toLowerCase());
      const matchProv = provider === "All" || c.provider === provider;
      const matchDiff = difficulty === "All" || c.difficulty === difficulty;
      const matchCost = cost === "All" || c.cost === cost;
      return matchSearch && matchProv && matchDiff && matchCost;
    });
  }, [search, provider, difficulty, cost]);

  const groupedByProvider = useMemo(() => {
    const groups: Record<string, Certification[]> = {};
    filtered.forEach((c) => {
      if (!groups[c.provider]) groups[c.provider] = [];
      groups[c.provider].push(c);
    });
    return groups;
  }, [filtered]);

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-24 pb-16">
      <div className="container-narrow">
        <div className="mb-10 border-b-2 border-[#D9541E] pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9541E] mb-2 block">
              Certifications • Verified Credentials
            </span>
            <h1 className="font-display text-4xl md:text-5xl font-black text-[#111111] mb-3">
              Free Verified Certifications
            </h1>
            <p className="text-[#4E463D] max-w-xl">
              Google, Microsoft, AWS, Meta, MongoDB, and more. Learn for free and build credentials that strengthen your resume.
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#D9541E]/15 border-2 border-[#111111] text-[#111111] text-xs font-bold shadow-[2px_2px_0_#D9541E]">
            <ShieldCheck size={15} className="text-[#D9541E]" />
            <span>100% Free & Verified</span>
          </div>
        </div>

        <div className="mb-8 flex flex-col gap-4">
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D9541E]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search certifications or providers..."
              aria-label="Search certifications"
              className="w-full pl-11 pr-4 py-3 rounded-xl border-2 border-[#111111]/20 bg-[#FAF6ED] text-[#111111] placeholder:text-[#4E463D]/70 text-sm focus:outline-none focus:border-[#D9541E]"
            />
          </div>
          <div className="flex flex-col gap-3">
            <FilterGroup label="Provider" options={providers} value={provider} onChange={setProvider} />
            <div className="flex flex-wrap gap-4">
              <FilterGroup label="Level" options={difficulties} value={difficulty} onChange={setDifficulty} />
              <FilterGroup label="Cost" options={costs} value={cost} onChange={setCost} />
            </div>
          </div>
        </div>

        <div className="space-y-10">
          {Object.keys(groupedByProvider).length === 0 ? (
            <div className="card-base p-12 text-center">
              <p className="font-display text-lg font-bold text-[#111111] mb-2">No certifications match</p>
              <p className="text-sm text-[#4E463D]">Try adjusting your provider or difficulty filters.</p>
            </div>
          ) : (
            Object.entries(groupedByProvider).map(([providerName, certList], i) => (
              <RevealOnScroll key={providerName} delay={i * 0.05}>
                <div className="card-base p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-[#111111]/12">
                    <div className="flex items-center gap-3">
                      <ProviderLogo
                        src={certList[0]?.providerLogo}
                        alt={providerName}
                        fallback={providerName}
                        size="sm"
                      />
                      <div>
                        <h2 className="font-display text-xl font-bold text-[#111111]">
                          {providerName} Free Offerings
                        </h2>
                        <p className="text-[10px] font-mono text-[#4E463D] font-bold uppercase tracking-wider">
                          Verified Credentials
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#111111] text-[#F3EEE3]">
                      {certList.length} Certificate{certList.length !== 1 ? "s" : ""}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {certList.map((cert) => (
                      <CertificationCard key={cert.id} cert={cert} />
                    ))}
                  </div>
                </div>
              </RevealOnScroll>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
