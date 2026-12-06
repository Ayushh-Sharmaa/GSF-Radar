import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Student Programs & Campus Ambassadorships — GSF RADAR",
  description:
    "Explore Google Cloud Arcade, Microsoft Student Ambassadors, IBM Z Student Ambassadors, Adobe Campus Ambassadors, Naukri Campus, and HackerRank Campus Crew on GSF RADAR.",
};

export default function ProgramsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

