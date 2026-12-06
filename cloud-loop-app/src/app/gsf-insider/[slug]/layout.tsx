import type { Metadata } from "next";
import { getInsiderThreadBySlug } from "@/features/insider/data/threads";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const thread = getInsiderThreadBySlug(slug);

  if (!thread) {
    return {
      title: "Thread Not Found — GSF Insider",
      description: "Explore curated student threads and perks on GSF Insider.",
    };
  }

  return {
    title: `${thread.title} — GSF Insider — GSF RADAR`,
    description: thread.summary.slice(0, 155),
  };
}

export default function GsfInsiderSlugLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
