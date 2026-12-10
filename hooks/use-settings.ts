"use client";

import { useCallback, useMemo } from "react";

import { notifyStoredChange, useStoredRaw } from "@/hooks/use-stored-value";
import type { Skip } from "@/lib/schedule";
import { parseSettings, parseSkip, saveSettings, STORAGE_KEYS, type Settings } from "@/lib/settings";

export function useSettings(): [Settings, (next: Settings) => void] {
  const raw = useStoredRaw(STORAGE_KEYS.settings);
  const settings = useMemo(() => parseSettings(raw), [raw]);
  const update = useCallback((next: Settings) => {
    saveSettings(localStorage, next);
    notifyStoredChange();
  }, []);
  return [settings, update];
}

export function useSkip(): Skip | null {
  const raw = useStoredRaw(STORAGE_KEYS.skip);
  return useMemo(() => parseSkip(raw), [raw]);
}
