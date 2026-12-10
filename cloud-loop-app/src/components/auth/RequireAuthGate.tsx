"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock, ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

export function RequireAuthGate({
  children,
  resourceLabel = "opportunity",
}: {
  children: React.ReactNode;
  resourceLabel?: string;
}) {
  const { isSignedIn, isLoaded } = useAuth();
  const pathname = usePathname() || "/";

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#F3EEE3] pt-28 pb-16 px-4">
        <div className="container-narrow max-w-2xl">
          <div className="h-64 rounded-2xl border-2 border-[#111111]/15 bg-[#FAF6ED] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    const redirectParam = encodeURIComponent(pathname);
    return (
      <div className="min-h-screen bg-[#F3EEE3] text-[#111111] pt-28 pb-16 px-4 flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border-2 border-[#111111] bg-[#FAF6ED] shadow-[8px_8px_0_#D9541E] p-7 sm:p-8 text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl border-2 border-[#111111] bg-[#EAE3D2] flex items-center justify-center text-[#D9541E]">
            <Lock size={26} />
          </div>
          <div className="space-y-2">
            <span className="style-pixel px-2.5 py-1 text-[10px] font-bold uppercase text-[#111111]">
              Sign In Required
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-[#111111]">
              Log in to view this {resourceLabel}
            </h1>
            <p className="text-sm text-[#4E463D] leading-relaxed">
              Please log in to access full details, eligibility criteria, preparation guides, and direct application links. You will be redirected right back here after signing in.
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            <Link
              href={`/sign-in?redirect=${redirectParam}`}
              className="btn-gradient w-full py-3.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2"
            >
              <span>Log in to View Details</span>
              <ArrowRight size={15} />
            </Link>
            <p className="text-[11px] font-mono text-[#4E463D] inline-flex items-center justify-center gap-1.5 pt-1">
              <ShieldCheck size={13} className="text-[#D9541E]" />
              Automatic redirect back to this page after sign-in
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
