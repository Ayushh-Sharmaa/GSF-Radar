import type { Metadata } from "next";
import { internships } from "@/features/internships";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = internships.find((i) => i.slug === slug || i.id === slug);
  if (!item) {
    return {
      title: "Internship Not Found",
      description: "Explore verified student internships on Cloud Loop.",
    };
  }
  return {
    title: `${item.role} at ${item.company}`,
    description: item.description.slice(0, 155),
  };
}

export default function InternshipSlugLayout({ children }: { children: React.ReactNode }) {
  return children;
}
