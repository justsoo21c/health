import type { Skip } from "@/lib/schedule";

export type Settings = {
  /** 업무 시작 시각(분). 8:30 = 510 */
  start: number;
  /** 업무 끝 시각(분) */
  end: number;
  /** 알림 표시 시간(초) */
  duration: number;
  /** 알림 간격(분) */
  interval: number;
};

export const DEFAULT_SETTINGS: Settings = { start: 8 * 60 + 30, end: 17 * 60 + 30, duration: 10, interval: 30 };
export const DURATION_OPTIONS = [5, 10, 15, 20, 30, 60] as const;
export const INTERVAL_OPTIONS = [10, 15, 20, 30, 45, 60, 90, 120] as const;
/** 6:00–22:00, 30분 단위 */
export const HOUR_OPTIONS: number[] = Array.from({ length: 33 }, (_, i) => 6 * 60 + i * 30);

export const HOURS_ERROR = "끝 시각은 시작 시각보다 늦어야 해요.";

const SETTINGS_KEY = "stretch-reminder:settings";
const SKIP_KEY = "stretch-reminder:skip";
const FIRED_KEY = "stretch-reminder:last-fired";
const MOVE_KEY = "stretch-reminder:last-move";

export function validateHours(start: number, end: number): string | null {
  return end > start ? null : HOURS_ERROR;
}

function parseJson(raw: string | null): unknown {
  if (raw == null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function parseSettings(raw: string | null): Settings {
  const v = parseJson(raw) as Partial<Settings> | null;
  if (
    v &&
    HOUR_OPTIONS.includes(v.start as number) &&
    HOUR_OPTIONS.includes(v.end as number) &&
    (v.end as number) > (v.start as number) &&
    (DURATION_OPTIONS as readonly number[]).includes(v.duration as number)
  ) {
    // 간격을 저장하기 전에 쓰던 설정에는 간격이 없으니 기본 간격으로 읽는다.
    const interval = (INTERVAL_OPTIONS as readonly number[]).includes(v.interval as number)
      ? (v.interval as number)
      : v.interval === undefined
        ? DEFAULT_SETTINGS.interval
        : null;
    if (interval != null) {
      return { start: v.start as number, end: v.end as number, duration: v.duration as number, interval };
    }
  }
  return DEFAULT_SETTINGS;
}

export function loadSettings(storage: Storage): Settings {
  return parseSettings(storage.getItem(SETTINGS_KEY));
}

export function saveSettings(storage: Storage, settings: Settings): void {
  storage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function parseSkip(raw: string | null): Skip | null {
  const v = parseJson(raw) as Partial<Skip> | null;
  return v && typeof v.from === "number" && typeof v.until === "number"
    ? { from: v.from, until: v.until }
    : null;
}

export function loadSkip(storage: Storage): Skip | null {
  return parseSkip(storage.getItem(SKIP_KEY));
}

export function saveSkip(storage: Storage, skip: Skip): void {
  storage.setItem(SKIP_KEY, JSON.stringify(skip));
}

/** 마지막으로 알린 알림 시각(epoch ms). 창이 둘 열려 있어도 한 번만 알리는 데 쓴다. */
export function loadLastFired(storage: Storage): number {
  return Number(storage.getItem(FIRED_KEY)) || 0;
}
export function saveLastFired(storage: Storage, slot: number): void {
  storage.setItem(FIRED_KEY, String(slot));
}

export function loadLastMove(storage: Storage): string | null {
  return storage.getItem(MOVE_KEY);
}
export function saveLastMove(storage: Storage, id: string): void {
  storage.setItem(MOVE_KEY, id);
}

export const STORAGE_KEYS = { settings: SETTINGS_KEY, skip: SKIP_KEY } as const;
