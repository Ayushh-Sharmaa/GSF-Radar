import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create a free student account on GSF RADAR to bookmark opportunities and track deadlines.",
};

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-[#F3EEE3] flex items-center justify-center px-4 py-24">
      <Suspense fallback={<div className="w-full max-w-md h-80 rounded-2xl border-2 border-[#111111] bg-[#FAF6ED] animate-pulse" />}>
        <AuthCard mode="sign-up" />
      </Suspense>
    </div>
  );
}
