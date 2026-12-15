"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useCms } from "./data/store";

/** Read and write one URL query value (e.g. ?id=patek) so selections survive reloads and links. */
export function useParam(name: string): [string | null, (v: string | null) => void] {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const value = params.get(name);
  const set = useCallback(
    (v: string | null) => {
      const next = new URLSearchParams(params.toString());
      if (v === null) next.delete(name); else next.set(name, v);
      const q = next.toString();
      router.replace(q ? `${path}?${q}` : path, { scroll: false });
    },
    [params, router, path, name],
  );
  return [value, set];
}

/** Restore the saved store once on the client (the store skips hydration during prerender). */
export function useHydrated() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const p = useCms.persist.rehydrate();
    Promise.resolve(p).finally(() => setDone(true));
  }, []);
  return done;
}

/** Re-render every `ms` so relative times ("4m") stay fresh. */
export function useTick(ms = 30_000) {
  const [, set] = useState(0);
  useEffect(() => { const t = setInterval(() => set((n) => n + 1), ms); return () => clearInterval(t); }, [ms]);
}

export function useHotkey(key: string, fn: (e: KeyboardEvent) => void, meta = true) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === key && (!meta || e.metaKey || e.ctrlKey)) { e.preventDefault(); fn(e); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [key, fn, meta]);
}
