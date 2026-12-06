import eventsSeed from "@/data/seed/events.json";
import { Event } from "../types/Event";

interface SeedEvent {
  id?: string;
  slug?: string;
  title?: string;
  org?: string;
  organizer?: string;
  domain?: string;
  type?: string;
  category?: string;
  date?: string;
  endDate?: string;
  location?: string;
  banner?: string;
  deadline?: string;
  registrationDeadline?: string;
  description?: string;
  prize?: string;
  tags?: string[];
  skills?: string | string[];
  registered?: number;
  apply_url?: string;
  applyUrl?: string;
}

export const events: Event[] = (eventsSeed as SeedEvent[]).map((e) => {
  const skills = Array.isArray(e.skills)
    ? e.skills
    : typeof e.skills === "string"
      ? e.skills.split(",").map((s: string) => s.trim())
      : [];

  const orgName = String(e.org || e.organizer || "Community Organizer");
  const domain =
    e.domain ||
    `${orgName.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`;

  return {
    id: String(e.id || e.slug),
    slug: String(e.slug || e.id),
    title: String(e.title || "Hackathon & Event"),
    organizer: orgName,
    organizerLogo: `https://www.google.com/s2/favicons?domain=${domain}&sz=64`,
    type: String(e.type || e.category || "Hackathon"),
    date: e.date || "2026-12-15",
    endDate: e.endDate,
    location: e.location || "Online / Pan-India",
    isOnline:
      !e.location ||
      e.location.toLowerCase().includes("online") ||
      e.location.toLowerCase().includes("remote"),
    banner: e.banner,
    registrationDeadline: e.deadline || e.registrationDeadline || "2026-12-31",
    description: e.description || `${e.title} organized by ${orgName}`,
    prize: e.prize || "Cash Prizes, Goodies & Certificates",
    tags: e.tags || skills || ["Hackathon", "Student"],
    registered: e.registered || 1000,
    applyUrl: e.apply_url || e.applyUrl || "#",
  };
});
