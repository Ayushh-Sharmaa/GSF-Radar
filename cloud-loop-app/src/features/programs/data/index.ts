import programsSeed from "@/data/seed/programs.json";
import { getProviderLogoUrl } from "@/lib/logos";
import { Program } from "../types/Program";

interface SeedProgram {
  id?: string;
  slug?: string;
  domain?: string;
  title?: string;
  name?: string;
  org?: string;
  provider?: string;
  category?: string;
  status?: string;
  difficulty?: string;
  duration?: string;
  deadline?: string;
  eligibility?: string;
  keyBenefit?: string;
  description?: string;
  tags?: string[];
  skills?: string | string[];
  apply_url?: string;
  website?: string;
  featured?: boolean;
  applicants?: number;
  registrationForm?: string;
  facilitatorCode?: string;
}

export const programs: Program[] = (programsSeed as SeedProgram[]).map((p) => {
  const skills = Array.isArray(p.skills)
    ? p.skills
    : typeof p.skills === "string"
      ? p.skills.split(",").map((s: string) => s.trim())
      : [];

  const orgName = String(p.org || p.provider || "Tech Leader");

  return {
    id: String(p.id || p.slug),
    slug: String(p.slug || p.id),
    name: String(p.title || p.name || "Student Program"),
    provider: orgName,
    providerLogo: getProviderLogoUrl(orgName, p.domain),
    category: String(p.category || "Ambassador"),
    status: (p.status || "open") as "open" | "closed",
    difficulty: p.difficulty || "Beginner",
    duration: p.duration || "Self-Paced / Cohort",
    deadline: p.deadline || "Ongoing",
    eligibility: p.eligibility || "Open to enrolled university students",
    keyBenefit: p.keyBenefit || "Mentorship, Swag, Certification & Community Network",
    description: p.description || `${p.title} offered by ${p.org}`,
    tags: p.tags || skills || ["Campus", "Ambassador"],
    website: p.apply_url || p.website || "#",
    featured: Boolean(p.featured),
    applicants: p.applicants || 12000,
    registrationForm: p.apply_url || p.registrationForm,
    facilitatorCode: p.facilitatorCode,
  };
});
