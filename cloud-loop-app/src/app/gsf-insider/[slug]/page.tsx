"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import { getInsiderThreadBySlug } from "@/features/insider/data/threads";
import { StudentBenefitsThreadView } from "@/features/insider/components/StudentBenefitsThreadView";
import { ArticleThreadView } from "@/features/insider/components/ArticleThreadView";
import { RequireAuthGate } from "@/components/auth/RequireAuthGate";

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

  return (
    <RequireAuthGate resourceLabel="thread">
      {thread.slug === "48-student-id-benefits-2027" ? (
        <StudentBenefitsThreadView thread={thread} />
      ) : (
        <ArticleThreadView thread={thread} />
      )}
    </RequireAuthGate>
  );
}
