import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GSF Insider — Curated Threads & Student Perks — GSF RADAR",
  description:
    "Explore Reddit-style GSF Insider megathreads including 48 Student ID Benefits You Should Not Miss in 2027, cloud credits, developer packs, and campus guides.",
};

export default function GsfInsiderLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
