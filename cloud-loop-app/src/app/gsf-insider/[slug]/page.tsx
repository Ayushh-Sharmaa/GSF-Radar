"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import { getInsiderThreadBySlug } from "@/features/insider/data/threads";
import { StudentBenefitsThreadView } from "@/features/insider/components/StudentBenefitsThreadView";

export default function GsfInsiderThreadPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const thread = getInsiderThreadBySlug(slug);

  if (!thread) {
    notFound();
  }

  return <StudentBenefitsThreadView thread={thread} />;
}
