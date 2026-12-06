import type { Metadata } from "next";
import { programs } from "@/features/programs";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const program = programs.find((p) => p.slug === slug || p.id === slug);
  if (!program) {
    return {
      title: "Program Not Found",
      description: "Explore campus and technical student programs on Cloud Loop.",
    };
  }
  return {
    title: `${program.name} — ${program.provider}`,
    description: (program.description || program.keyBenefit).slice(0, 155),
  };
}

export default function ProgramSlugLayout({ children }: { children: React.ReactNode }) {
  return children;
}
