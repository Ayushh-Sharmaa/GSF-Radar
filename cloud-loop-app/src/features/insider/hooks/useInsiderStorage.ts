"use client";

import { useSyncExternalStore, useCallback } from "react";

const STORAGE_CHANGE_EVENT = "gsf-insider-storage";
const snapshotCache = new Map<string, { raw: string | null; parsed: unknown }>();

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_CHANGE_EVENT, callback);
  };
}

function readCachedJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    const cached = snapshotCache.get(key);
    if (cached && cached.raw === raw) {
      return cached.parsed as T;
    }
    const parsed = raw ? (JSON.parse(raw) as T) : fallback;
    snapshotCache.set(key, { raw, parsed });
    return parsed;
  } catch {
    return fallback;
  }
}

export function useInsiderStringArray(key: string, emptyFallback: string[]) {
  const value = useSyncExternalStore(
    subscribe,
    () => readCachedJson<string[]>(key, emptyFallback),
    () => emptyFallback
  );

  const toggleItem = useCallback(
    (item: string): boolean => {
      const current = Array.isArray(value) ? value : [];
      const exists = current.includes(item);
      const next = exists ? current.filter((x) => x !== item) : [...current, item];
      try {
        const serialized = JSON.stringify(next);
        window.localStorage.setItem(key, serialized);
        snapshotCache.set(key, { raw: serialized, parsed: next });
        window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
      } catch {
        // ignore storage quota errors
      }
      return !exists;
    },
    [key, value]
  );

  return [Array.isArray(value) ? value : emptyFallback, toggleItem] as const;
}

export function useInsiderNumberArray(key: string, emptyFallback: number[]) {
  const value = useSyncExternalStore(
    subscribe,
    () => readCachedJson<number[]>(key, emptyFallback),
    () => emptyFallback
  );

  const toggleItem = useCallback(
    (item: number): boolean => {
      const current = Array.isArray(value) ? value : [];
      const exists = current.includes(item);
      const next = exists ? current.filter((x) => x !== item) : [...current, item];
      try {
        const serialized = JSON.stringify(next);
        window.localStorage.setItem(key, serialized);
        snapshotCache.set(key, { raw: serialized, parsed: next });
        window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
      } catch {
        // ignore storage quota errors
      }
      return !exists;
    },
    [key, value]
  );

  return [Array.isArray(value) ? value : emptyFallback, toggleItem] as const;
}
