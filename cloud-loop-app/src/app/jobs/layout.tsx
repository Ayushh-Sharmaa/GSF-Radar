import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fresher & Entry-Level Tech Jobs — GSF RADAR",
  description: "Browse curated fresher jobs, junior software engineer openings, AI/ML roles, and cloud careers on GSF RADAR.",
};

export default function JobsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

