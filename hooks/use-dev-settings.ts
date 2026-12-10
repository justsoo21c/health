"use client";

import { useCallback, useMemo } from "react";

import { notifyStoredChange, useStoredRaw } from "@/hooks/use-stored-value";
import { DEV_KEY, parseDevSettings, saveDevSettings, type DevSettings } from "@/lib/dev-settings";

export function useDevSettings(): [DevSettings, (next: DevSettings) => void] {
  const raw = useStoredRaw(DEV_KEY);
  const dev = useMemo(() => parseDevSettings(raw), [raw]);
  const update = useCallback((next: DevSettings) => {
    saveDevSettings(localStorage, next);
    notifyStoredChange();
  }, []);
  return [dev, update];
}
