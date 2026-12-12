"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ArrowBigUp } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/common/Toast";
import { useInsiderStringArray } from "@/features/insider/hooks/useInsiderStorage";
import { cn } from "@/lib/utils";

const EMPTY_STRING_ARRAY: string[] = [];

type UpvoteStoreState = {
  counts: Record<string, number>;
  userUpvotedSlugs: string[] | null;
  loadedForAuthKey: string | null;
};

let storeState: UpvoteStoreState = {
  counts: {},
  userUpvotedSlugs: null,
  loadedForAuthKey: null,
};

let inflightFetch: Promise<void> | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const fn of listeners) fn();
}

async function ensureUpvotesLoaded(
  authKey: string,
  isSignedIn: boolean,
  getIdToken: () => Promise<string | null>,
  force = false
) {
  if (!force && storeState.loadedForAuthKey === authKey) return;
  if (inflightFetch && !force) return inflightFetch;

  inflightFetch = (async () => {
    try {
      const headers: Record<string, string> = {};
      if (isSignedIn) {
        const token = await getIdToken();
        if (token) headers["Authorization"] = `Bearer ${token}`;
      }
      const res = await fetch("/api/insider/upvotes", { headers, cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      storeState = {
        counts:
          data?.counts && typeof data.counts === "object"
            ? (data.counts as Record<string, number>)
            : storeState.counts,
        userUpvotedSlugs: Array.isArray(data?.userUpvotedSlugs)
          ? (data.userUpvotedSlugs as string[])
          : isSignedIn
            ? storeState.userUpvotedSlugs
            : null,
        loadedForAuthKey: authKey,
      };
      notifyListeners();
    } catch {
      // Keep optimistic/local state if offline
    } finally {
      inflightFetch = null;
    }
  })();

  return inflightFetch;
}

export function useUpvoteCounts(): Record<string, number> {
  const { isSignedIn, isLoaded, user, getIdToken } = useAuth();
  const [, setTick] = useState(0);

  useEffect(() => {
    const onChange = () => setTick((t) => t + 1);
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    const authKey = isSignedIn ? `user:${user?.uid || "signed-in"}` : "anon";
    void ensureUpvotesLoaded(authKey, isSignedIn, getIdToken);
  }, [isLoaded, isSignedIn, user?.uid, getIdToken]);

  return storeState.counts;
}

export function UpvoteButton({
  slug,
  label,
  size = "sm",
  className,
}: {
  slug: string;
  label?: string;
  size?: "sm" | "md";
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { isSignedIn, isLoaded, user, getIdToken } = useAuth();
  const { showToast } = useToast();
  const [localUpvotedSlugs, toggleLocalUpvotedSlug] = useInsiderStringArray(
    "gsf_opportunity_upvotes",
    EMPTY_STRING_ARRAY
  );
  const [, setTick] = useState(0);

  useEffect(() => {
    const onChange = () => setTick((t) => t + 1);
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    const authKey = isSignedIn ? `user:${user?.uid || "signed-in"}` : "anon";
    void ensureUpvotesLoaded(authKey, isSignedIn, getIdToken);
  }, [isLoaded, isSignedIn, user?.uid, getIdToken]);

  const isUpvoted = storeState.userUpvotedSlugs
    ? storeState.userUpvotedSlugs.includes(slug)
    : localUpvotedSlugs.includes(slug);
  const count = storeState.counts[slug] ?? 0;

  const handleClick = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (!isSignedIn) {
        showToast("Please log in to upvote.", "info");
        const redirect = encodeURIComponent(pathname || "/");
        router.push(`/sign-in?redirect=${redirect}`);
        return;
      }

      const currentlyUpvoted = storeState.userUpvotedSlugs
        ? storeState.userUpvotedSlugs.includes(slug)
        : localUpvotedSlugs.includes(slug);
      const nextUpvoted = !currentlyUpvoted;
      const delta = nextUpvoted ? 1 : -1;

      if (localUpvotedSlugs.includes(slug) !== nextUpvoted) {
        toggleLocalUpvotedSlug(slug);
      }

      const nextUserSlugs = storeState.userUpvotedSlugs
        ? nextUpvoted
          ? Array.from(new Set([...storeState.userUpvotedSlugs, slug]))
          : storeState.userUpvotedSlugs.filter((s) => s !== slug)
        : null;

      storeState = {
        ...storeState,
        counts: {
          ...storeState.counts,
          [slug]: Math.max(0, (storeState.counts[slug] ?? 0) + delta),
        },
        userUpvotedSlugs: nextUserSlugs,
      };
      notifyListeners();
      showToast(nextUpvoted ? `Upvoted${label ? ` ${label}` : ""}!` : "Removed upvote", "success");

      try {
        const token = await getIdToken();
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;
        const res = await fetch("/api/insider/upvotes", {
          method: "POST",
          headers,
          body: JSON.stringify({ slug, delta }),
        });
        if (res.status === 401) {
          showToast("Please log in to upvote.", "info");
          const redirect = encodeURIComponent(pathname || "/");
          router.push(`/sign-in?redirect=${redirect}`);
          return;
        }
        if (res.ok) {
          const data = await res.json();
          storeState = {
            ...storeState,
            counts:
              data?.counts && typeof data.counts === "object"
                ? (data.counts as Record<string, number>)
                : storeState.counts,
            userUpvotedSlugs: Array.isArray(data?.userUpvotedSlugs)
              ? (data.userUpvotedSlugs as string[])
              : storeState.userUpvotedSlugs,
          };
          notifyListeners();
        }
      } catch {
        // Optimistic count kept if offline
      }
    },
    [
      isSignedIn,
      pathname,
      router,
      showToast,
      slug,
      label,
      localUpvotedSlugs,
      toggleLocalUpvotedSlug,
      getIdToken,
    ]
  );

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isUpvoted}
      aria-label={`Upvote ${label || slug} (${count})`}
      className={cn(
        "inline-flex items-center gap-1 rounded-lg border font-mono font-bold transition-all cursor-pointer shrink-0",
        size === "sm" ? "px-2 py-1 text-[11px]" : "px-3.5 py-2.5 text-xs rounded-xl min-h-[44px]",
        isUpvoted
          ? "bg-[#D9541E] text-[#111111] border-[#111111] shadow-[2px_2px_0_#111111]"
          : "bg-[#FAF6ED] text-[#111111] border-[#111111]/25 hover:border-[#D9541E]",
        className
      )}
    >
      <ArrowBigUp size={size === "sm" ? 14 : 16} className={cn(isUpvoted && "fill-[#111111]")} />
      <span>{count}</span>
    </button>
  );
}
