import type { Metadata } from "next";
import { events } from "@/features/events";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = events.find((e) => e.slug === slug || e.id === slug);
  if (!event) {
    return {
      title: "Event Not Found",
      description: "Explore student hackathons, competitions, and workshops on Cloud Loop.",
    };
  }
  return {
    title: event.title,
    description: event.description.slice(0, 155),
  };
}

export default function EventSlugLayout({ children }: { children: React.ReactNode }) {
  return children;
}
