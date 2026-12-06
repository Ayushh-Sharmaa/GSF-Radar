import type { Metadata } from "next";
import { CommunityPageContent } from "@/features/community";

export const metadata: Metadata = {
  title: "Community",
  description: "Join the GSF RADAR community on WhatsApp and LinkedIn.",
};

export default function CommunityPage() {
  return <CommunityPageContent />;
}
