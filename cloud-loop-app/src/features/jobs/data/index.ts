import jobsSeed from "@/data/seed/jobs.json";
import { Job } from "../types/Job";

interface SeedJob {
  id?: string;
  slug?: string;
  org?: string;
  organization?: string;
  domain?: string;
  title?: string;
  role?: string;
  location?: string;
  mode?: string;
  location_type?: string;
  salaryRange?: string;
  experience?: string;
  category?: string;
  skills?: string | string[];
  isEasyApply?: boolean;
  deadline?: string;
  posted?: string;
  description?: string;
  tags?: string[];
  apply_url?: string;
  applyUrl?: string;
  eligibleBatch?: string;
}

export const jobs: Job[] = (jobsSeed as SeedJob[]).map((j) => {
  const skills = Array.isArray(j.skills)
    ? j.skills
    : typeof j.skills === "string"
      ? j.skills.split(",").map((s: string) => s.trim())
      : [];

  const location = j.location || "India";
  let locationType: "remote" | "hybrid" | "onsite" = "onsite";
  const locLower = (j.mode || j.location_type || location || "").toLowerCase();
  if (locLower.includes("remote") || locLower.includes("wfh")) {
    locationType = "remote";
  } else if (locLower.includes("hybrid")) {
    locationType = "hybrid";
  }

  const orgName = String(j.org || j.organization || "Company");
  const domain =
    j.domain || `${orgName.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`;

  return {
    id: String(j.id || j.slug),
    slug: String(j.slug || j.id),
    company: orgName,
    companyLogo: `https://www.google.com/s2/favicons?domain=${domain}&sz=64`,
    role: String(j.title || j.role || "Software Engineer"),
    location,
    locationType,
    salaryRange: j.salaryRange || "Competitive",
    experience: j.experience || "Freshers / 0-2 yrs",
    category: j.category || "Software",
    skills,
    isEasyApply: Boolean(j.isEasyApply),
    deadline: j.deadline || "Ongoing",
    posted: j.posted || "2026-12-06",
    description: j.description || `${j.title} at ${orgName}`,
    tags: j.tags || skills.slice(0, 4),
    applyUrl: j.apply_url || j.applyUrl || "#",
    eligibleBatch: j.eligibleBatch || "2024-2026",
    isNew: true,
  };
});
