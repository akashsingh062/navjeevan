"use client";

import { useState, useEffect } from "react";

const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;
const DEDUPE_MS = 60 * 1000;

let sharedHasNew: boolean | null = null;
let sharedFetchedAt = 0;
let inflightPromise: Promise<boolean> | null = null;

function checkRecentNotices(): Promise<boolean> {
  if (sharedHasNew !== null && Date.now() - sharedFetchedAt < DEDUPE_MS) {
    return Promise.resolve(sharedHasNew);
  }
  if (inflightPromise) return inflightPromise;

  inflightPromise = fetch("/api/notices")
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data) return false;
      const notices = Array.isArray(data) ? data : (data.notices ?? []);
      const now = Date.now();
      const recent = notices.some((n: { date?: string; createdAt?: string }) => {
        const dateStr = n.date || n.createdAt;
        if (!dateStr) return false;
        const diff = now - new Date(dateStr).getTime();
        return diff >= 0 && diff <= TWO_DAYS_MS;
      });
      sharedHasNew = recent;
      sharedFetchedAt = Date.now();
      return recent;
    })
    .catch(() => false)
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

/**
 * Shared hook checking whether any notice was posted within the last 2 days.
 * Deduplicates simultaneous calls from Navbar and BottomNav into one request.
 */
export function useHasNewNotices() {
  const [hasNew, setHasNew] = useState<boolean>(sharedHasNew ?? false);
  const [loading, setLoading] = useState<boolean>(sharedHasNew === null);

  useEffect(() => {
    let cancelled = false;
    checkRecentNotices().then((recent) => {
      if (cancelled) return;
      setHasNew(recent);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { hasNew, loading };
}
