"use client";

import { useState, useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/common/Toast";

interface StatusSelectorProps {
  id: string;
  className?: string;
}

type StatusType = "None" | "Applied" | "Under Review" | "Not Interested";

const statusConfig = {
  None: {
    label: "Track Status",
    badgeClass: "bg-[#EAE3D2] hover:bg-[#D8CEBC] text-[#111111] border-[#111111]/25",
    dotClass: "bg-[#4E463D]",
    pulse: false,
  },
  Applied: {
    label: "Applied",
    badgeClass: "bg-[#D9541E] text-[#111111] border-[#111111] shadow-[2px_2px_0_#111111]",
    dotClass: "bg-[#111111]",
    pulse: true,
  },
  "Under Review": {
    label: "Under Review",
    badgeClass: "bg-[#111111] text-[#F3EEE3] border-[#111111] shadow-[2px_2px_0_#D9541E]",
    dotClass: "bg-[#D9541E]",
    pulse: true,
  },
  "Not Interested": {
    label: "Not Interested",
    badgeClass: "bg-[#FAF6ED] text-[#4E463D] border-[#111111]/25",
    dotClass: "bg-[#4E463D]",
    pulse: false,
  },
};

const statusStore = new Map<string, { status: StatusType; bookmarked: boolean }>();
let statusesLoaded = false;
let statusesFetchPromise: Promise<void> | null = null;
const globalListeners = new Set<() => void>();

function notifyListeners() {
  globalListeners.forEach((l) => l());
}

function setCachedStatus(id: string, status: StatusType) {
  const existing = statusStore.get(id);
  statusStore.set(id, { status, bookmarked: existing?.bookmarked ?? false });
  notifyListeners();
}

function ensureStatusesLoaded(token?: string | null): Promise<void> {
  if (statusesLoaded) return Promise.resolve();
  if (statusesFetchPromise) return statusesFetchPromise;
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  statusesFetchPromise = fetch("/api/opportunities/status", { headers })
    .then((r) => r.json())
    .then((json) => {
      const items = json.data as Array<{ opportunity_id: string; status: StatusType; bookmarked: boolean }> | undefined;
      items?.forEach((item) => {
        statusStore.set(item.opportunity_id, {
          status: item.status,
          bookmarked: item.bookmarked,
        });
        localStorage.setItem(`status_${item.opportunity_id}`, item.status);
        localStorage.setItem(`applied_${item.opportunity_id}`, item.status === "Applied" ? "true" : "false");
        localStorage.setItem(`bookmarked_${item.opportunity_id}`, item.bookmarked ? "true" : "false");
        if (item.opportunity_id === "my-2027-make-it-happen-night" && item.status === "Applied") {
          localStorage.setItem("gsf_my2027_applied", "true");
        }
      });
      statusesLoaded = true;
      notifyListeners();
    })
    .catch(() => {
      statusesFetchPromise = null;
    });
  return statusesFetchPromise;
}

/**
 * Automatically switches an opportunity's status from untracked ("None") to
 * "Under Review" when its detail page is opened, without overwriting any
 * explicit user-selected status such as "Applied" or "Not Interested".
 */
export function useAutoUnderReview(id?: string) {
  const { isSignedIn, getIdToken } = useAuth();

  useEffect(() => {
    if (!id || typeof window === "undefined") return;
    let cancelled = false;

    const applyIfUntracked = async () => {
      const token = isSignedIn ? await getIdToken() : null;
      if (isSignedIn && !statusesLoaded) {
        await ensureStatusesLoaded(token);
      }
      if (cancelled) return;

      const remoteStatus = isSignedIn && statusesLoaded ? statusStore.get(id)?.status : undefined;
      const localStatus = localStorage.getItem(`status_${id}`) as StatusType | null;
      const effectiveStatus = remoteStatus || localStatus || "None";

      if (effectiveStatus !== "None" && statusConfig[effectiveStatus]) {
        return;
      }

      localStorage.setItem(`status_${id}`, "Under Review");
      localStorage.setItem(`applied_${id}`, "false");
      setCachedStatus(id, "Under Review");
      window.dispatchEvent(new Event("status-changed"));

      if (isSignedIn) {
        try {
          const headers: Record<string, string> = { "Content-Type": "application/json" };
          if (token) headers["Authorization"] = `Bearer ${token}`;
          await fetch("/api/opportunities/status", {
            method: "POST",
            headers,
            body: JSON.stringify({ opportunityId: id, status: "Under Review" }),
          });
        } catch {
          // local state already updated
        }
      }
    };

    applyIfUntracked();
    return () => {
      cancelled = true;
    };
  }, [id, isSignedIn, getIdToken]);
}

export function StatusSelector({ id, className }: StatusSelectorProps) {
  const { isSignedIn, getIdToken } = useAuth();
  const { showToast } = useToast();
  const [status, setStatus] = useState<StatusType>("None");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncState = () => {
      if (isSignedIn && statusesLoaded) {
        const cached = statusStore.get(id);
        if (cached) {
          setStatus(cached.status);
          return;
        }
      }
      const saved = localStorage.getItem(`status_${id}`) as StatusType;
      if (saved && statusConfig[saved]) {
        setStatus(saved);
      } else {
        setStatus("None");
      }
    };

    const timer = setTimeout(syncState, 0);
    globalListeners.add(syncState);
    return () => {
      clearTimeout(timer);
      globalListeners.delete(syncState);
    };
  }, [id, isSignedIn]);

  useEffect(() => {
    if (isSignedIn) {
      getIdToken().then((token) => ensureStatusesLoaded(token));
    }
  }, [isSignedIn, getIdToken]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const selectStatus = async (newStatus: StatusType, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setStatus(newStatus);
    setIsOpen(false);

    localStorage.setItem(`status_${id}`, newStatus);
    localStorage.setItem(`applied_${id}`, newStatus === "Applied" ? "true" : "false");
    if (id === "my-2027-make-it-happen-night") {
      if (newStatus === "Applied") {
        localStorage.setItem("gsf_my2027_applied", "true");
      } else if (newStatus === "None") {
        localStorage.removeItem("gsf_my2027_applied");
      }
    }

    if (isSignedIn) {
      setCachedStatus(id, newStatus);
      try {
        const token = await getIdToken();
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;
        await fetch("/api/opportunities/status", {
          method: "POST",
          headers,
          body: JSON.stringify({ opportunityId: id, status: newStatus }),
        });
      } catch {
        showToast("Saved locally; server sync will retry later.", "error");
      }
    }

    showToast(
      newStatus === "None" ? "Tracking cleared." : `Marked as "${newStatus}".`,
      "success"
    );
    window.dispatchEvent(new Event("status-changed"));
  };

  const toggleDropdown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen((prev) => !prev);
  };

  const current = statusConfig[status];

  return (
    <div className={cn("relative inline-block text-left", className)} ref={containerRef}>
      <button
        type="button"
        onClick={toggleDropdown}
        aria-expanded={isOpen}
        aria-label="Set application status"
        className={cn(
          "inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-full border transition-all cursor-pointer select-none",
          current.badgeClass
        )}
      >
        <span className="relative flex h-2 w-2">
          {current.pulse && (
            <span className={cn("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", current.dotClass)} />
          )}
          <span className={cn("relative inline-flex rounded-full h-2 w-2", current.dotClass)} />
        </span>
        {current.label}
        <ChevronDown size={11} className={cn("opacity-80 transition-transform duration-200", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 bottom-full mb-2 w-40 rounded-xl border-2 border-[#111111] bg-[#FAF6ED] shadow-[4px_4px_0_#D9541E] z-40 py-1 overflow-hidden"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {(Object.keys(statusConfig) as StatusType[]).map((key) => {
            const config = statusConfig[key];
            return (
              <button
                key={key}
                type="button"
                onClick={(e) => selectStatus(key, e)}
                className={cn(
                  "w-full text-left px-3 py-2 text-xs font-semibold hover:bg-[#D9541E]/15 transition-colors flex items-center gap-2 cursor-pointer",
                  status === key ? "text-[#D9541E] bg-[#D9541E]/10" : "text-[#111111]"
                )}
              >
                <span className={cn("w-2 h-2 rounded-full", config.dotClass)} />
                {key === "None" ? "Untrack" : key}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
