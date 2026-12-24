"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  PREFERENCES,
  type PreferenceKey,
  type PreferenceValue,
} from "./preferences";

// Choices made on this page view; they work even when the browser blocks storage.
const chosen = new Map<PreferenceKey, string>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function read<K extends PreferenceKey>(key: K): PreferenceValue<K> {
  const options: readonly string[] = PREFERENCES[key];
  let value = chosen.get(key) ?? null;
  if (value === null) {
    try {
      value = localStorage.getItem(key);
    } catch {
      // Storage is blocked: use the default.
    }
  }
  return (
    value !== null && options.includes(value) ? value : options[0]
  ) as PreferenceValue<K>;
}

function write(key: PreferenceKey, value: string) {
  chosen.set(key, value);
  try {
    localStorage.setItem(key, value);
  } catch {
    // The choice still applies to this page view.
  }
  listeners.forEach((listener) => listener());
}

/** Current value of a preference and a function that moves on to the next option. */
export function usePreference<K extends PreferenceKey>(key: K) {
  const value = useSyncExternalStore<PreferenceValue<K>>(
    subscribe,
    () => read(key),
    () => PREFERENCES[key][0],
  );

  // Reads the store rather than `value`, which is the default while hydrating.
  useLayoutEffect(() => {
    document.documentElement.dataset[key] = read(key);
  }, [key, value]);

  function next() {
    const options: readonly string[] = PREFERENCES[key];
    write(key, options[(options.indexOf(read(key)) + 1) % options.length]);
  }

  return [value, next] as const;
}
