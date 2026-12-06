import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GSF Insider — 48 Student ID Benefits 2027 — GSF RADAR",
  description:
    "48 student ID benefits you should not miss in 2027: AI tools, GitHub Student Developer Pack, Azure $100 credit, Figma Education, JetBrains, Apple/Samsung discounts, and more.",
};

export default function GsfInsiderLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
