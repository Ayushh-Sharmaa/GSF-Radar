import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to GSF RADAR to sync your saved bookmarks and application dashboard.",
};

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-[#F3EEE3] flex items-center justify-center px-4 py-24">
      <Suspense fallback={<div className="w-full max-w-md h-80 rounded-2xl border-2 border-[#111111] bg-[#FAF6ED] animate-pulse" />}>
        <AuthCard mode="sign-in" />
      </Suspense>
    </div>
  );
}
