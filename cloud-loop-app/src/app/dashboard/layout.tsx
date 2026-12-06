import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Student Career Dashboard — GSF RADAR",
  description: "Track your bookmarked opportunities, monitor application deadlines, and manage your student career pipeline.",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

