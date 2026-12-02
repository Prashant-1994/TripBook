import { useEffect, useState } from 'react';

// Visitors' own edits (hotels, ticks) live in this browser only.
// Storage can be missing or full (private mode, embedded views), so every call is guarded.
export function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeLocal<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore: edits just won't survive a reload */
  }
}

export function useLocalState<T>(key: string, fallback: () => T) {
  const [value, setValue] = useState<T>(() => readLocal(key, fallback()));
  useEffect(() => {
    setValue(readLocal(key, fallback()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => writeLocal(key, value), [key, value]);
  return [value, setValue] as const;
}
