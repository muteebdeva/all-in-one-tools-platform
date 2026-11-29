import { useCallback, useEffect, useState } from "react";

/** Tiny localStorage hook. Used only for favourites / recently-used tool names — never file contents. */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) setValue(JSON.parse(raw) as T);
    } catch {
      // Corrupt or unavailable storage — fall back to the default.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          // Storage full or blocked (private mode) — the app still works.
        }
        return resolved;
      });
    },
    [key]
  );

  return [value, set] as const;
}

export const RECENT_KEY = "toolkit-recent";
export const FAVOURITES_KEY = "toolkit-favourites";

/** Record a tool visit in "Recently Used" (max 8, most recent first). */
export function recordRecentTool(slug: string) {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const next = [slug, ...list.filter((s) => s !== slug)].slice(0, 8);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}
