"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Re-renders the server page every few seconds (for a pending payment), up to a limit. */
export function AutoRefresh({ everyMs = 3000, max = 40 }: { everyMs?: number; max?: number }) {
  const router = useRouter();
  useEffect(() => {
    let n = 0;
    const t = setInterval(() => (++n > max ? clearInterval(t) : router.refresh()), everyMs);
    return () => clearInterval(t);
  }, [router, everyMs, max]);
  return null;
}
