import type { Metadata } from "next";
import { jobs } from "@/features/jobs";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = jobs.find((j) => j.slug === slug || j.id === slug);
  if (!job) {
    return {
      title: "Job Not Found",
      description: "Explore fresher and entry-level engineering jobs on Cloud Loop.",
    };
  }
  return {
    title: `${job.role} at ${job.company}`,
    description: job.description.slice(0, 155),
  };
}

export default function JobSlugLayout({ children }: { children: React.ReactNode }) {
  return children;
}
