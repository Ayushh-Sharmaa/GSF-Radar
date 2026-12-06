import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  if (dateStr === "Always open" || dateStr === "Ongoing") return dateStr;
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function getDaysLeft(dateStr: string): number | null {
  if (dateStr === "Always open" || dateStr === "Ongoing") return null;
  const deadline = new Date(dateStr);
  const now = new Date();
  const diff = deadline.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function getDeadlineLabel(dateStr: string): string {
  const days = getDaysLeft(dateStr);
  if (days === null) return "Always open";
  if (days < 0) return "Open";
  if (days === 0) return "Closes today";
  if (days === 1) return "1 day left";
  if (days <= 7) return `${days} days left`;
  return `Due ${formatDate(dateStr)}`;
}

export function getStatusColor(status: string): string {
  switch (status) {
    case "open":
      return "bg-[#D9541E]/15 text-[#111111] border border-[#D9541E]";
    case "closed":
      return "bg-[#EAE3D2] text-[#4E463D] border border-[#111111]/25";
    default:
      return "bg-[#FAF6ED] text-[#111111] border border-[#111111]/20";
  }
}

export function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case "Beginner":
      return "bg-[#F3EEE3] text-[#111111] border border-[#111111]/25";
    case "Intermediate":
      return "bg-[#D9541E]/12 text-[#111111] border border-[#D9541E]/50";
    case "Advanced":
    case "Professional":
      return "bg-[#111111] text-[#F3EEE3] border border-[#111111]";
    case "Associate":
      return "bg-[#EAE3D2] text-[#111111] border border-[#111111]/30";
    default:
      return "bg-[#EAE3D2] text-[#111111] border border-[#111111]/20";
  }
}
