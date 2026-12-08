"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Loader2, ShieldCheck, ArrowRight } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { getSafeRedirectUrl } from "@/lib/auth/redirect";

interface AuthCardProps {
  mode: "sign-in" | "sign-up";
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.05 21.18 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.03 14.02c-.25-.73-.39-1.51-.39-2.32s.14-1.59.39-2.32V6.24H1.03C.37 7.55 0 9.03 0 11.7s.37 4.15 1.03 5.46l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.82 1.03 6.24l4 3.14c.98-2.94 3.73-4.63 6.97-4.63Z"
      />
    </svg>
  );
}

export function AuthCard({ mode }: AuthCardProps) {
  const searchParams = useSearchParams();
  const { isSignedIn, isLoaded, isActionLoading, authError, clearError, signInWithGoogle, getIdToken } = useAuth();

  const rawRedirect = searchParams.get("redirect") || searchParams.get("redirect_url");
  const redirectTarget = getSafeRedirectUrl(rawRedirect, "/dashboard");

  useEffect(() => {
    if (!isLoaded || !isSignedIn || isActionLoading) return;
    let cancelled = false;

    const redirectWithSession = async () => {
      try {
        const check = await fetch("/api/auth/session", { method: "GET" });
        const data = await check.json();
        if (!data?.authenticated) {
          const token = await getIdToken();
          if (token) {
            await fetch("/api/auth/session", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-requested-with": "GSF-RADAR-Auth",
              },
              body: JSON.stringify({ idToken: token }),
            });
          }
        }
      } catch {
        // Proceed to target even if background sync check fails
      }
      if (!cancelled) {
        window.location.assign(redirectTarget);
      }
    };

    void redirectWithSession();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, isActionLoading, redirectTarget, getIdToken]);

  const isSignUp = mode === "sign-up";
  const alternateHref = isSignUp
    ? `/sign-in${rawRedirect ? `?redirect=${encodeURIComponent(redirectTarget)}` : ""}`
    : `/sign-up${rawRedirect ? `?redirect=${encodeURIComponent(redirectTarget)}` : ""}`;

  return (
    <div className="w-full max-w-md rounded-2xl border-2 border-[#111111] bg-[#FAF6ED] shadow-[6px_6px_0_#D9541E] p-6 sm:p-8 text-[#111111]">
      {/* Brand Header */}
      <div className="flex items-center gap-3 mb-6">
        <span className="rounded-full border-2 border-[#111111] shadow-[2px_2px_0_#D9541E] bg-[#111111] overflow-hidden shrink-0">
          <Image
            src="/gsf-radar-logo.jpg"
            alt="GSF RADAR Logo"
            width={40}
            height={40}
            className="rounded-full object-cover"
          />
        </span>
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#D9541E] block">
            GSF RADAR • STUDENT ACCOUNT
          </span>
          <h1 className="font-display text-2xl font-black text-[#111111] leading-tight">
            {isSignUp ? "Create your account" : "Welcome back"}
          </h1>
        </div>
      </div>

      <p className="text-sm text-[#4E463D] leading-relaxed mb-6">
        {isSignUp
          ? "Join GSF RADAR with your Google account to bookmark programs, hackathons, internships, and sync your application tracker."
          : "Sign in with Google to access your saved opportunities, application statuses, and upcoming deadlines."}
      </p>

      {/* Auth Error Banner */}
      {authError && (
        <div
          role="alert"
          className="mb-5 p-3.5 rounded-xl border-2 border-[#D9541E] bg-[#D9541E]/15 text-xs font-semibold text-[#111111] flex items-start gap-2.5"
        >
          <AlertCircle size={16} className="text-[#D9541E] shrink-0 mt-0.5" />
          <div className="flex-1">
            <p>{authError}</p>
          </div>
          <button
            type="button"
            onClick={clearError}
            className="text-[11px] font-mono underline hover:text-[#D9541E] cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Continue with Google Button */}
      <button
        type="button"
        disabled={isActionLoading || !isLoaded}
        onClick={() => signInWithGoogle(redirectTarget)}
        className="w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl border-2 border-[#111111] bg-[#FFFFFF] hover:bg-[#EAE3D2] text-[#111111] font-display font-bold text-sm shadow-[4px_4px_0_#111111] hover:shadow-[2px_2px_0_#D9541E] active:translate-x-[2px] active:translate-y-[2px] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed min-h-[48px]"
      >
        {isActionLoading ? (
          <>
            <Loader2 size={18} className="animate-spin text-[#D9541E]" />
            <span>Connecting to Google...</span>
          </>
        ) : (
          <>
            <GoogleIcon />
            <span>Continue with Google</span>
          </>
        )}
      </button>

      {/* Switch Sign-in / Sign-up */}
      <div className="mt-6 pt-5 border-t border-[#111111]/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#4E463D]">
        <span>{isSignUp ? "Already have an account?" : "New to GSF RADAR?"}</span>
        <Link
          href={alternateHref}
          className="font-mono font-bold text-[#111111] hover:text-[#D9541E] inline-flex items-center gap-1 transition-colors"
        >
          <span>{isSignUp ? "Sign in" : "Create free account"}</span>
          <ArrowRight size={12} />
        </Link>
      </div>

      {/* Security Note */}
      <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-mono text-[#4E463D]">
        <ShieldCheck size={13} className="text-[#D9541E]" />
        <span>Secured by Firebase Authentication</span>
      </div>
    </div>
  );
}
